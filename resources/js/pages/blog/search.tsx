import { Link, router } from '@inertiajs/react';
import { ArrowLeft, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import SearchResultItem from '@/components/blog/search-result';
import type { SearchResult } from '@/components/blog/search-result';
import TagFilter from '@/components/blog/tag-filter';
import type { TagSummary } from '@/components/blog/tag-filter';
import BlogLayout from '@/layouts/blog-layout';
import type { BlogSeo } from '@/layouts/blog-layout';
import { toPath } from '@/lib/utils';
import { index as blogIndex, search as searchRoute } from '@/routes/blog';

interface Props {
    query: string;
    minLength: number;
    results: SearchResult[];
    tags: TagSummary[];
    seo: BlogSeo;
}

const DEBOUNCE_MS = 300;

export default function BlogSearch({
    query,
    minLength,
    results,
    tags,
    seo,
}: Props) {
    const [term, setTerm] = useState(query);
    const lastSearched = useRef(query);

    function runSearch(value: string): void {
        const trimmed = value.trim();

        if (trimmed === lastSearched.current) {
            return;
        }

        lastSearched.current = trimmed;
        router.get(
            toPath(
                searchRoute.url(
                    trimmed === '' ? undefined : { query: { q: trimmed } },
                ),
            ),
            {},
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    useEffect(() => {
        const timeout = window.setTimeout(() => runSearch(term), DEBOUNCE_MS);

        return () => window.clearTimeout(timeout);
    }, [term]);

    function submit(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        runSearch(term);
    }

    const hasTerm = query.length >= minLength;

    return (
        <BlogLayout seo={seo}>
            <section className="border-b border-[#2b4680]/20 py-20">
                <Link
                    href={toPath(blogIndex.url())}
                    className="mb-6 inline-flex items-center gap-2 text-sm text-[#91aaeb] transition-colors hover:text-[#06b77f]"
                >
                    <ArrowLeft size={15} />
                    All posts
                </Link>
                <h1 className="font-['Manrope'] text-5xl font-extrabold tracking-tight text-[#dee5ff]">
                    Search<span className="text-[#06b77f]">.</span>
                </h1>

                <form
                    onSubmit={submit}
                    role="search"
                    className="mt-8 max-w-2xl"
                >
                    <label htmlFor="blog-search" className="sr-only">
                        Search posts
                    </label>
                    <div className="flex items-center gap-3 rounded-xl border border-[#2b4680]/40 bg-[#05183c] px-4 py-3 transition-colors focus-within:border-[#06b77f]/60">
                        <Search size={20} className="shrink-0 text-[#91aaeb]" />
                        <input
                            id="blog-search"
                            type="search"
                            name="q"
                            value={term}
                            onChange={(event) => setTerm(event.target.value)}
                            placeholder="Laravel, Nginx, PHP-FPM, interview…"
                            className="w-full bg-transparent text-lg text-[#dee5ff] placeholder:text-[#91aaeb]/60 focus:outline-none"
                            autoFocus
                        />
                    </div>
                </form>

                {hasTerm && (
                    <p className="mt-4 text-[#91aaeb]" aria-live="polite">
                        {results.length === 0
                            ? `No posts match “${query}”.`
                            : `${results.length} ${results.length === 1 ? 'post matches' : 'posts match'} “${query}”.`}
                    </p>
                )}
            </section>

            {hasTerm && results.length > 0 ? (
                <section className="space-y-4 py-16">
                    {results.map((result) => (
                        <SearchResultItem key={result.slug} result={result} />
                    ))}
                </section>
            ) : (
                <section className="py-16">
                    <h2 className="font-['Manrope'] text-sm font-bold tracking-widest text-[#06b77f] uppercase">
                        {hasTerm ? 'Try a topic instead' : 'Browse by topic'}
                    </h2>
                    <div className="mt-6">
                        <TagFilter tags={tags} />
                    </div>
                </section>
            )}
        </BlogLayout>
    );
}
