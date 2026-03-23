// frontend/src/hooks/useFetch.js
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export const useFetch = (fetchFunction, dependencies = [], options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { showToast = true, successMessage, errorMessage } = options;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await fetchFunction();
        setData(result);
        if (showToast && successMessage) {
          toast.success(successMessage);
        }
      } catch (err) {
        setError(err);
        if (showToast) {
          toast.error(errorMessage || err.response?.data?.message || 'An error occurred');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, dependencies);

  return { data, loading, error, refetch: () => fetchFunction() };
};

export default useFetch;