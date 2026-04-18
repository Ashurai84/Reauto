import os
import json
import base64
from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
from PIL import Image
import io
from dotenv import load_dotenv

# Load environment variables (such as GEMINI_API_KEY)
load_dotenv()

app = Flask(__name__)
# Enable CORS so the React frontend can call this API
CORS(app)

# Initialize Gemini API configuration
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

# We utilize gemini-1.5-flash as it is heavily optimized for fast visual processing (<3s response) 
model = genai.GenerativeModel('gemini-1.5-flash')

PROMPT = """Analyze this vehicle image and detect:
- Visible damages
- Severity (low, medium, high)
- Affected parts
- Suggested repair or scrap recommendation

Return strictly structured JSON.
{
  "damage_detected": true,
  "severity": "high",
  "parts": ["rear bumper", "door"],
  "summary": "...",
  "recommendation": "scrap or repair"
}"""

@app.route('/analyze-car', methods=['POST'])
def analyze_car():
    try:
        if not api_key:
            return jsonify({"error": "GEMINI_API_KEY is not configured on the server."}), 500

        image_data = None
        
        # Check if an actual file was uploaded
        if 'image' in request.files:
            file = request.files['image']
            image_bytes = file.read()
            image_data = Image.open(io.BytesIO(image_bytes))
            
        # Check if Base64 string was submitted in JSON payload
        elif request.is_json and 'image_base64' in request.json:
            b64_string = request.json['image_base64']
            
            # Strip standard web headers for base64 if present
            if "," in b64_string:
                b64_string = b64_string.split(",")[1]
            
            image_bytes = base64.b64decode(b64_string)
            image_data = Image.open(io.BytesIO(image_bytes))
            
        else:
            return jsonify({
                "error": "No image provided. Please form-data 'image' file or send 'image_base64' in JSON."
            }), 400
        
        # Ensure image is kept strictly in-memory
        if image_data.mode != 'RGB':
            image_data = image_data.convert('RGB')

        # Use response_mime_type to force strictly pure JSON without markdown tags
        generation_config = genai.types.GenerationConfig(
            response_mime_type="application/json",
        )

        response = model.generate_content(
            [PROMPT, image_data],
            generation_config=generation_config
        )
        
        # Safely parse the text as JSON and send it
        result_json = json.loads(response.text)
        return jsonify(result_json)

    except json.JSONDecodeError as exc:
        return jsonify({
            "error": "Failed to map AI response to JSON structure.", 
            "raw_response": response.text
        }), 500
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Internal Server Error: {str(e)}"}), 500

if __name__ == '__main__':
    # Launch API
    app.run(port=5001, debug=True)
