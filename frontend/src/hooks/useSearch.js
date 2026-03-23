// frontend/src/hooks/useSearch.js
import { useState, useMemo } from 'react';
import useDebounce from './useDebounce';

export const useSearch = (items, searchFields, delay = 300) => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, delay);

  const filteredItems = useMemo(() => {
    if (!debouncedSearchTerm) return items;

    return items.filter(item => {
      return searchFields.some(field => {
        const value = field.split('.').reduce((obj, key) => obj?.[key], item);
        return value?.toString().toLowerCase().includes(debouncedSearchTerm.toLowerCase());
      });
    });
  }, [items, debouncedSearchTerm, searchFields]);

  return {
    searchTerm,
    setSearchTerm,
    filteredItems,
    searchResults: filteredItems,
  };
};

export default useSearch;