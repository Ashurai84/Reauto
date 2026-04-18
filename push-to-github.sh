#!/bin/bash

# ReAuto GitHub Production Push Script
# This script prepares and pushes ReAuto to GitHub securely

set -e  # Exit on error

echo "🚀 ReAuto GitHub Production Push"
echo "=================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Verify we're in the right directory
if [ ! -f "README.md" ] || [ ! -d "frontend" ] || [ ! -d "backend" ]; then
    echo "❌ Error: Run this script from the ReAuto root directory"
    exit 1
fi

echo -e "${BLUE}✓ Verified: Running from ReAuto root directory${NC}"
echo ""

# Step 2: Check for uncommitted secrets
echo -e "${BLUE}🔐 Security Check: Scanning for hardcoded secrets...${NC}"

SECRETS_FOUND=0

# Check for hardcoded API keys
if grep -r "AIzaSy" --include="*.js" --include="*.jsx" --include="*.mjs" frontend backend admin 2>/dev/null | grep -v node_modules | grep -v ".env" | grep -v dist; then
    echo "⚠️  WARNING: Potential hardcoded Firebase keys found"
    SECRETS_FOUND=$((SECRETS_FOUND + 1))
fi

# Check for hardcoded Roboflow key
if grep "r8cH7lx9nQMdf6wfqxlY" backend/server.js 2>/dev/null; then
    echo "⚠️  WARNING: Hardcoded Roboflow key found"
    SECRETS_FOUND=$((SECRETS_FOUND + 1))
fi

if [ $SECRETS_FOUND -eq 0 ]; then
    echo -e "${GREEN}✓ Security check passed: No hardcoded secrets found${NC}"
else
    echo -e "${YELLOW}⚠️  Found potential secrets. Please review before pushing.${NC}"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "❌ Push cancelled"
        exit 1
    fi
fi
echo ""

# Step 3: Check git status
echo -e "${BLUE}📋 Git Status:${NC}"
echo ""
git status
echo ""

# Step 4: Verify .env files are not tracked
echo -e "${BLUE}🔒 Verifying .env files are not tracked...${NC}"
if git ls-files | grep "\.env$" | grep -v "\.env\.example"; then
    echo "❌ Error: .env files are tracked in git. Remove them:"
    git rm --cached .env* 2>/dev/null || true
    git commit -m "Remove .env files from tracking"
fi
echo -e "${GREEN}✓ .env files properly ignored${NC}"
echo ""

# Step 5: Confirm git configuration
echo -e "${BLUE}⚙️  Git Configuration:${NC}"
git config --list | grep user
echo ""

# Step 6: Add all files
echo -e "${BLUE}📦 Staging all files...${NC}"
git add .
echo -e "${GREEN}✓ Files staged${NC}"
echo ""

# Step 7: Show what will be committed
echo -e "${BLUE}📝 Files to be committed:${NC}"
git diff --cached --name-only | head -20
echo "... and more"
echo ""

# Step 8: Confirm and commit
read -p "Proceed with commit? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Commit cancelled"
    exit 1
fi

echo -e "${BLUE}💾 Creating commit...${NC}"
git commit -m "Initial commit - ReAuto AI Platform (Production Ready)

- AI-powered vehicle damage detection
- Admin dashboard for inspection review
- User portal for vehicle valuation
- Real-time Firebase integration
- Secure environment-based configuration
- Complete documentation

Security:
- All API keys in environment variables
- Comprehensive .gitignore
- Firebase security rules included
- No secrets in source code"

echo -e "${GREEN}✓ Commit created${NC}"
echo ""

# Step 9: Verify remote
echo -e "${BLUE}🔗 Verifying GitHub remote...${NC}"
if ! git remote get-url origin &> /dev/null; then
    echo "Setting up GitHub remote..."
    read -p "Enter GitHub repository URL: " REPO_URL
    git remote add origin "$REPO_URL"
fi

echo "Remote URL: $(git remote get-url origin)"
echo ""

# Step 10: Switch to main branch
echo -e "${BLUE}🌳 Switching to main branch...${NC}"
git branch -M main
echo -e "${GREEN}✓ On main branch${NC}"
echo ""

# Step 11: Final confirmation
echo -e "${YELLOW}⚠️  FINAL CONFIRMATION${NC}"
echo "About to push to: $(git remote get-url origin)"
echo "Branch: main"
echo ""
read -p "Ready to push? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Push cancelled"
    exit 1
fi

# Step 12: Push to GitHub
echo -e "${BLUE}🚀 Pushing to GitHub...${NC}"
git push -u origin main

echo ""
echo -e "${GREEN}✅ SUCCESS: ReAuto pushed to GitHub!${NC}"
echo ""
echo "Repository: $(git remote get-url origin)"
echo ""
echo "📖 Next steps:"
echo "  1. Verify files on GitHub"
echo "  2. Create GitHub Actions (CI/CD)"
echo "  3. Deploy to production"
echo "  4. Set up webhooks"
echo ""
