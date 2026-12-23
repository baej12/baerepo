import { useEffect, useRef } from 'react';

// Keep in sync with the media query that hides the native cursor in Mainpage.css.
const CUSTOM_CURSOR_QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export const CustomCursor = () => {
    const cursorRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const cursor = cursorRef.current;
        if (!cursor || !window.matchMedia(CUSTOM_CURSOR_QUERY).matches) return;

        const handlePointerMove = (e: PointerEvent) => {
            // Follow the pointer exactly: any easing here reads as input lag.
            cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;

            const target = e.target instanceof Element ? e.target : null;
            // The map uses the native grab cursor.
            cursor.classList.toggle('cursor-hidden', !!target?.closest('.us-history-map'));
            cursor.classList.toggle('hover', !!target?.closest('a, button, summary'));
        };

        const handlePointerDown = () => cursor.classList.add('click');
        const handlePointerUp = () => cursor.classList.remove('click');
        const handleLeave = () => cursor.classList.add('cursor-hidden');
        const handleDragStart = (e: DragEvent) => e.preventDefault();

        document.addEventListener('pointermove', handlePointerMove);
        document.addEventListener('pointerdown', handlePointerDown);
        document.addEventListener('pointerup', handlePointerUp);
        document.documentElement.addEventListener('pointerleave', handleLeave);
        document.addEventListener('dragstart', handleDragStart);

        return () => {
            document.removeEventListener('pointermove', handlePointerMove);
            document.removeEventListener('pointerdown', handlePointerDown);
            document.removeEventListener('pointerup', handlePointerUp);
            document.documentElement.removeEventListener('pointerleave', handleLeave);
            document.removeEventListener('dragstart', handleDragStart);
        };
    }, []);

    return <div ref={cursorRef} className="custom-cursor cursor-hidden" />;
};
