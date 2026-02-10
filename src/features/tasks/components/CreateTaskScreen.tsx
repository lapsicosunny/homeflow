/**
 * CreateTaskScreen
 * Wrapper screen for CreateCustomTaskModal that handles navigation
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CreateCustomTaskModal } from './CreateCustomTaskModal';

export const CreateTaskScreen: React.FC = () => {
  const navigate = useNavigate();

  const handleClose = () => {
    navigate('/dashboard');
  };

  const handleSuccess = (taskId: string) => {
    console.log('Task created:', taskId);
    navigate('/my-tasks');
  };

  return (
    <CreateCustomTaskModal
      isOpen={true}
      onClose={handleClose}
      onSuccess={handleSuccess}
    />
  );
};

export default CreateTaskScreen;
