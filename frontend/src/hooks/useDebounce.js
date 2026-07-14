import { useState, useEffect } from 'react';

/**
 * useDebounce — delays value update by `delay` ms
 * Usage: const debouncedSearch = useDebounce(searchQuery, 400);
 */
const useDebounce = (value, delay = 400) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};

export { useDebounce };
export default useDebounce;
