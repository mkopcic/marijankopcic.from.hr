import { useEffect, useState } from 'react';

/**
 * A section counts as the current one once its top passes a line about a
 * third down the viewport (never above the fixed header).
 */
const MIN_ACTIVE_OFFSET_PX = 120;

const ACTIVE_OFFSET_RATIO = 0.35;

/**
 * The id of the section the visitor is reading: the last of the given
 * sections whose top has scrolled above the active line, or null while
 * none has (e.g. on the hero, above every listed section).
 */
export function useActiveSection(sectionIds: string[]): string | null {
    const [activeId, setActiveId] = useState<string | null>(null);
    const idsKey = sectionIds.join(',');

    useEffect(() => {
        const ids = idsKey.split(',').filter(Boolean);
        let frame = 0;

        function update(): void {
            frame = 0;

            const activeLine = Math.max(MIN_ACTIVE_OFFSET_PX, window.innerHeight * ACTIVE_OFFSET_RATIO);
            let current: string | null = null;

            for (const id of ids) {
                const section = document.getElementById(id);

                if (section && section.getBoundingClientRect().top <= activeLine) {
                    current = id;
                }
            }

            setActiveId(current);
        }

        function onScroll(): void {
            if (frame === 0) {
                frame = window.requestAnimationFrame(update);
            }
        }

        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);

        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            window.cancelAnimationFrame(frame);
        };
    }, [idsKey]);

    return activeId;
}
