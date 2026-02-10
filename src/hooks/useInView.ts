import { useEffect, useRef, useState } from 'react';

/** Only render children when the ref element is in view (with rootMargin). */
export function useInView(options?: { rootMargin?: string; threshold?: number }) {
    const ref = useRef<HTMLDivElement>(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            ([entry]) => setInView(entry.isIntersecting),
            {
                rootMargin: options?.rootMargin ?? '200px',
                threshold: options?.threshold ?? 0,
            }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [options?.rootMargin, options?.threshold]);

    return { ref, inView };
}
