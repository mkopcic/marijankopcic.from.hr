import { ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';

import { cn } from '@/lib/utils';

export interface TocItem {
    id: string;
    text: string;
    level: number;
}

/**
 * A heading counts as the current section once its top passes a line
 * about a third down the viewport (never above the sticky header), so the
 * short last sections of a post can still become active.
 */
const MIN_ACTIVE_OFFSET_PX = 120;

const ACTIVE_OFFSET_RATIO = 0.35;

/**
 * Track which heading the reader is in: the last one whose top has
 * scrolled above the offset line, or the first while none has.
 */
function useActiveHeading(items: TocItem[]): string | null {
    const [activeId, setActiveId] = useState<string | null>(null);

    useEffect(() => {
        if (items.length === 0) {
            return;
        }

        let frame = 0;

        function update(): void {
            frame = 0;
            let current = items[0].id;
            const activeLine = Math.max(
                MIN_ACTIVE_OFFSET_PX,
                window.innerHeight * ACTIVE_OFFSET_RATIO,
            );

            for (const item of items) {
                const heading = document.getElementById(item.id);

                if (
                    heading &&
                    heading.getBoundingClientRect().top <= activeLine
                ) {
                    current = item.id;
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

        return () => {
            window.removeEventListener('scroll', onScroll);
            window.cancelAnimationFrame(frame);
        };
    }, [items]);

    return activeId;
}

function scrollToHeading(
    event: MouseEvent<HTMLAnchorElement>,
    id: string,
): void {
    const heading = document.getElementById(id);

    if (!heading) {
        return;
    }

    event.preventDefault();
    heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.history.replaceState(window.history.state, '', `#${id}`);
}

function TocList({
    items,
    activeId,
    onNavigate,
}: {
    items: TocItem[];
    activeId: string | null;
    onNavigate?: () => void;
}) {
    // Indent relative to the top level used, so a post written only with
    // h3 headings is not indented as a whole.
    const topLevel = Math.min(...items.map((item) => item.level));

    return (
        <ol className="space-y-1 border-l border-[#2b4680]/30 text-sm">
            {items.map((item) => (
                <li key={item.id}>
                    <a
                        href={`#${item.id}`}
                        onClick={(event) => {
                            scrollToHeading(event, item.id);
                            onNavigate?.();
                        }}
                        aria-current={
                            item.id === activeId ? 'location' : undefined
                        }
                        className={cn(
                            '-ml-px block border-l py-1 leading-snug transition-colors focus:outline-none focus-visible:text-[#dee5ff] focus-visible:underline',
                            item.level > topLevel ? 'pl-7' : 'pl-4',
                            item.id === activeId
                                ? 'border-[#06b77f] text-[#06b77f]'
                                : 'border-transparent text-[#91aaeb] hover:border-[#91aaeb]/50 hover:text-[#dee5ff]',
                        )}
                    >
                        {item.text}
                    </a>
                </li>
            ))}
        </ol>
    );
}

/**
 * The post's sections: a sticky sidebar on wide screens and a collapsible
 * list above the text on narrow ones. Both highlight the current section.
 */
export default function TableOfContents({
    items,
    variant,
}: {
    items: TocItem[];
    variant: 'sidebar' | 'collapsible';
}) {
    const activeId = useActiveHeading(items);
    const [open, setOpen] = useState(false);

    if (variant === 'sidebar') {
        return (
            <nav
                aria-label="On this page"
                className="max-h-[calc(100vh-8rem)] overflow-y-auto pr-2"
            >
                <p className="mb-4 font-['Manrope'] text-xs font-bold tracking-widest text-[#06b77f] uppercase">
                    On this page
                </p>
                <TocList items={items} activeId={activeId} />
            </nav>
        );
    }

    return (
        <nav
            aria-label="On this page"
            className="mb-10 rounded-xl border border-[#2b4680]/30 bg-[#05183c]"
        >
            <button
                type="button"
                onClick={() => setOpen((isOpen) => !isOpen)}
                aria-expanded={open}
                className="flex w-full items-center justify-between px-5 py-3 font-['Manrope'] text-xs font-bold tracking-widest text-[#06b77f] uppercase"
            >
                On this page
                <ChevronDown
                    size={16}
                    className={cn('transition-transform', open && 'rotate-180')}
                />
            </button>
            {open && (
                <div className="px-5 pb-4">
                    <TocList
                        items={items}
                        activeId={activeId}
                        onNavigate={() => setOpen(false)}
                    />
                </div>
            )}
        </nav>
    );
}
