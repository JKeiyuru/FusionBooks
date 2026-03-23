/* eslint-disable no-unused-vars */
// frontend/src/hooks/useInfiniteScroll.js
import { useState, useEffect, useCallback, useRef } from 'react';

export const useInfiniteScroll = (fetchMore, hasMore, options = {}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const observerRef = useRef();
  const loadingRef = useRef(false);

  const { threshold = 100, initialPage = 1 } = options;

  const lastElementRef = useCallback(
    (node) => {
      if (isLoading) return;
      if (observerRef.current) observerRef.current.disconnect();
      
      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingRef.current) {
          loadingRef.current = true;
          setIsLoading(true);
          fetchMore(page + 1).then(() => {
            setPage(prev => prev + 1);
            loadingRef.current = false;
            setIsLoading(false);
          }).catch(() => {
            loadingRef.current = false;
            setIsLoading(false);
          });
        }
      }, { threshold: 0.5, rootMargin: `0px 0px ${threshold}px 0px` });
      
      if (node) observerRef.current.observe(node);
    },
    [isLoading, hasMore, fetchMore, page, threshold]
  );

  const reset = useCallback(() => {
    setPage(initialPage);
    setIsLoading(false);
    loadingRef.current = false;
  }, [initialPage]);

  return { lastElementRef, isLoading, page, reset };
};

export default useInfiniteScroll;