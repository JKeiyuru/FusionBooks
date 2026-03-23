// frontend/src/hooks/useNotification.js
import toast from 'react-hot-toast';

export const useNotification = () => {
  const success = (message, options = {}) => {
    toast.success(message, {
      duration: 3000,
      position: 'top-right',
      ...options,
    });
  };

  const error = (message, options = {}) => {
    toast.error(message, {
      duration: 4000,
      position: 'top-right',
      ...options,
    });
  };

  const info = (message, options = {}) => {
    toast(message, {
      duration: 3000,
      position: 'top-right',
      icon: 'ℹ️',
      ...options,
    });
  };

  const warning = (message, options = {}) => {
    toast(message, {
      duration: 3000,
      position: 'top-right',
      icon: '⚠️',
      ...options,
    });
  };

  const promise = (promise, messages, options = {}) => {
    return toast.promise(promise, messages, {
      duration: 3000,
      position: 'top-right',
      ...options,
    });
  };

  return {
    success,
    error,
    info,
    warning,
    promise,
  };
};

export default useNotification;