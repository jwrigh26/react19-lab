import { useEffect, useState } from 'react';

/**
 * Tells you whether an element is on screen.
 *
 * @example
 * const [ref, isVisible] = useIntersect({ rootMargin: '200px' });
 * return <div ref={ref} />;
 */
export function useIntersect({ rootMargin = '0px' }: { rootMargin?: string } = {}) {
  const [node, setNode] = useState<Element | null>(null);
  const [isIntersecting, setIsIntersecting] = useState(false);

  // External system: the browser's IntersectionObserver.
  useEffect(() => {
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => setIsIntersecting(entries.at(-1)?.isIntersecting ?? false),
      { rootMargin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, rootMargin]);

  return [setNode, isIntersecting] as const;
}
