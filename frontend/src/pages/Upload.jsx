import React from 'react';
import { useNavigate } from 'react-router-dom';
import UploadPortal from '../components/UploadPortal';

const Upload = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    navigate('/dashboard');
  };

  return <UploadPortal onSuccess={handleSuccess} />;
};

export default Upload;
