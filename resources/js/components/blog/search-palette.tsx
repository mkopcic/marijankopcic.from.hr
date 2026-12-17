import { router, useHttp } from '@inertiajs/react';
import { ArrowRight, CornerDownLeft, LoaderCircle, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

import { SearchSnippet } from '@/components/blog/search-result';
import type { SearchResult } from '@/components/blog/search-result';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { cn, toPath } from '@/lib/utils';
import { post as postRoute, search as searchRoute } from '@/routes/blog';
import { suggest as suggestRoute } from '@/routes/blog/search';

const MIN_LENGTH = 2;

const DEBOUNCE_MS = 200;

/**
 * Whether a key press happened while the visitor was typing somewhere, so
 * the "/" shortcut never steals a character from a field.
 */
function isTypingTarget(target: EventTarget | null): boolean {
    return (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
            ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
    );
}

/**
 * The blog's quick search: a button in the header that opens a palette,
 * also opened with Cmd/Ctrl+K or "/". Results come from the suggest
 * endpoint while typing; Enter opens the selected post, or the full search
 * page when nothing is selected.
 */
export default function SearchPalette() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [shortcutLabel, setShortcutLabel] = useState('⌘K');
    const listRef = useRef<HTMLUListElement>(null);

    const { get, cancel, processing } = useHttp<
        Record<string, never>,
        { results: SearchResult[] }
    >({});

    const term = query.trim();

    useEffect(() => {
        if (!/Mac|iPhone|iPad/.test(navigator.platform)) {
            setShortcutLabel('Ctrl K');
        }

        function onKeyDown(event: globalThis.KeyboardEvent): void {
            if (
                (event.metaKey || event.ctrlKey) &&
                event.key.toLowerCase() === 'k'
            ) {
                event.preventDefault();
                setOpen((isOpen) => !isOpen);
            } else if (event.key === '/' && !isTypingTarget(event.target)) {
                event.preventDefault();
                setOpen(true);
            }
        }

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    useEffect(() => {
        if (term.length < MIN_LENGTH) {
            cancel();
            setResults([]);

            return;
        }

        const timeout = window.setTimeout(() => {
            cancel();
            get(toPath(suggestRoute.url({ query: { q: term } })), {
                onSuccess: (response) => {
                    setResults(response.results);
                    setActiveIndex(0);
                },
            });
        }, DEBOUNCE_MS);

        return () => window.clearTimeout(timeout);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- get and cancel are not stable across renders.
    }, [term]);

    useEffect(() => {
        listRef.current
            ?.querySelector('[data-active="true"]')
            ?.scrollIntoView({ block: 'nearest' });
    }, [activeIndex]);

    function changeOpen(isOpen: boolean): void {
        setOpen(isOpen);

        if (!isOpen) {
            setQuery('');
            setResults([]);
            setActiveIndex(0);
        }
    }

    function visit(url: string): void {
        changeOpen(false);
        router.visit(url);
    }

    function searchPageUrl(): string {
        return toPath(searchRoute.url({ query: { q: term } }));
    }

    function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
        if (event.key === 'ArrowDown' && results.length > 0) {
            event.preventDefault();
            setActiveIndex((index) => (index + 1) % results.length);
        } else if (event.key === 'ArrowUp' && results.length > 0) {
            event.preventDefault();
            setActiveIndex(
                (index) => (index - 1 + results.length) % results.length,
            );
        } else if (event.key === 'Enter' && term.length >= MIN_LENGTH) {
            event.preventDefault();
            const selected = results[activeIndex];
            visit(
                selected
                    ? toPath(postRoute.url({ post: selected.slug }))
                    : searchPageUrl(),
            );
        }
    }

    const showNoResults =
        term.length >= MIN_LENGTH && !processing && results.length === 0;

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex items-center gap-2 rounded-md text-[#91aaeb] transition-colors hover:text-[#dee5ff] lg:border lg:border-[#2b4680]/40 lg:bg-[#05183c]/60 lg:py-1.5 lg:pr-2 lg:pl-3 lg:hover:border-[#06b77f]/50"
                aria-label="Search posts"
            >
                <Search size={18} className="lg:size-4" />
                <span className="hidden text-sm lg:inline">Search</span>
                <kbd className="hidden rounded border border-[#2b4680]/50 px-1.5 py-0.5 font-['Inter'] text-[10px] text-[#91aaeb] lg:inline">
                    {shortcutLabel}
                </kbd>
            </button>

            <Dialog open={open} onOpenChange={changeOpen}>
                <DialogContent className="top-[12%] translate-y-0 gap-0 overflow-hidden border-[#2b4680]/40 bg-[#05183c] p-0 font-['Inter'] text-[#dee5ff] sm:max-w-2xl [&>button]:top-5 [&>button]:text-[#91aaeb]">
                    <DialogTitle className="sr-only">
                        Search the blog
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        Type to search posts. Use the arrow keys to choose a
                        result and Enter to open it.
                    </DialogDescription>

                    <div className="flex items-center gap-3 border-b border-[#2b4680]/30 py-4 pr-12 pl-5">
                        {processing ? (
                            <LoaderCircle
                                size={18}
                                className="shrink-0 animate-spin text-[#06b77f]"
                            />
                        ) : (
                            <Search
                                size={18}
                                className="shrink-0 text-[#91aaeb]"
                            />
                        )}
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            onKeyDown={onInputKeyDown}
                            placeholder="Search posts — Laravel, Nginx, PHP-FPM…"
                            className="w-full bg-transparent text-base [&::-webkit-search-cancel-button]:hidden text-[#dee5ff] placeholder:text-[#91aaeb]/60 focus:outline-none"
                            autoFocus
                            role="combobox"
                            aria-expanded={results.length > 0}
                            aria-controls="blog-search-results"
                            aria-activedescendant={
                                results[activeIndex]
                                    ? `blog-search-result-${activeIndex}`
                                    : undefined
                            }
                        />
                    </div>

                    {results.length > 0 && (
                        <ul
                            ref={listRef}
                            id="blog-search-results"
                            role="listbox"
                            className="max-h-[60vh] overflow-y-auto p-2"
                        >
                            {results.map((result, index) => (
                                <li
                                    key={result.slug}
                                    id={`blog-search-result-${index}`}
                                    role="option"
                                    aria-selected={index === activeIndex}
                                    data-active={index === activeIndex}
                                    onMouseMove={() => setActiveIndex(index)}
                                    onClick={() =>
                                        visit(
                                            toPath(
                                                postRoute.url({
                                                    post: result.slug,
                                                }),
                                            ),
                                        )
                                    }
                                    className={cn(
                                        'cursor-pointer rounded-xl px-4 py-3 transition-colors',
                                        index === activeIndex && 'bg-[#00225a]',
                                    )}
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <span
                                            className={cn(
                                                "font-['Manrope'] leading-snug font-bold",
                                                index === activeIndex
                                                    ? 'text-[#06b77f]'
                                                    : 'text-[#dee5ff]',
                                            )}
                                        >
                                            {result.title}
                                        </span>
                                        {index === activeIndex && (
                                            <CornerDownLeft
                                                size={14}
                                                className="shrink-0 text-[#91aaeb]"
                                            />
                                        )}
                                    </div>
                                    <SearchSnippet
                                        parts={result.snippet}
                                        className="mt-1 line-clamp-2 text-xs"
                                    />
                                </li>
                            ))}
                        </ul>
                    )}

                    {showNoResults && (
                        <p className="px-5 py-10 text-center text-sm text-[#91aaeb]">
                            No posts match “{term}”.
                        </p>
                    )}

                    {term.length < MIN_LENGTH && (
                        <p className="px-5 py-8 text-center text-sm text-[#91aaeb]">
                            Search titles, content and tags of every post.
                        </p>
                    )}

                    <div className="flex items-center justify-between gap-4 border-t border-[#2b4680]/30 px-5 py-3 text-xs text-[#91aaeb]">
                        <span className="hidden gap-3 sm:flex">
                            <span>
                                <kbd className="rounded border border-[#2b4680]/50 px-1">
                                    ↑
                                </kbd>{' '}
                                <kbd className="rounded border border-[#2b4680]/50 px-1">
                                    ↓
                                </kbd>{' '}
                                to navigate
                            </span>
                            <span>
                                <kbd className="rounded border border-[#2b4680]/50 px-1">
                                    ↵
                                </kbd>{' '}
                                to open
                            </span>
                            <span>
                                <kbd className="rounded border border-[#2b4680]/50 px-1">
                                    esc
                                </kbd>{' '}
                                to close
                            </span>
                        </span>
                        {term.length >= MIN_LENGTH && (
                            <button
                                type="button"
                                onClick={() => visit(searchPageUrl())}
                                className="ml-auto flex items-center gap-1.5 text-[#06b77f] transition-colors hover:text-[#dee5ff]"
                            >
                                All results
                                <ArrowRight size={14} />
                            </button>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
