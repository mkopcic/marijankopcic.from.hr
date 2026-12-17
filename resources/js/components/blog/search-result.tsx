import { Link } from '@inertiajs/react';

import { cn, toPath } from '@/lib/utils';
import { post as postRoute } from '@/routes/blog';

export interface SearchResult {
    title: string;
    slug: string;
    excerpt: string | null;
    coverUrl: string | null;
    publishedAt: string | null;
    tags: { name: string; slug: string }[];
    snippet: { text: string; highlight: boolean }[];
}

function formatDate(iso: string | null): string {
    if (!iso) {
        return '';
    }

    return new Date(iso).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

/**
 * The matched passage of a post, with the search words highlighted. The
 * server sends it as plain text parts, so nothing is rendered as HTML.
 */
export function SearchSnippet({
    parts,
    className,
}: {
    parts: SearchResult['snippet'];
    className?: string;
}) {
    if (parts.length === 0) {
        return null;
    }

    return (
        <p className={cn('text-sm leading-relaxed text-[#91aaeb]', className)}>
            {parts.map((part, index) =>
                part.highlight ? (
                    <mark
                        key={index}
                        className="rounded bg-[#06b77f]/15 px-0.5 text-[#06b77f]"
                    >
                        {part.text}
                    </mark>
                ) : (
                    <span key={index}>{part.text}</span>
                ),
            )}
        </p>
    );
}

/**
 * One result on the search page.
 */
export default function SearchResultItem({ result }: { result: SearchResult }) {
    return (
        <article className="group flex gap-6 rounded-2xl border border-[#2b4680]/20 bg-[#05183c] p-5 transition-colors hover:border-[#06b77f]/40">
            {result.coverUrl && (
                <Link
                    href={toPath(postRoute.url({ post: result.slug }))}
                    className="hidden shrink-0 sm:block"
                    tabIndex={-1}
                >
                    <img
                        src={result.coverUrl}
                        alt=""
                        loading="lazy"
                        className="aspect-video w-44 rounded-lg border border-[#2b4680]/20 object-cover"
                    />
                </Link>
            )}

            <div className="min-w-0 flex-1 space-y-2">
                <time
                    dateTime={result.publishedAt ?? undefined}
                    className="text-xs text-[#91aaeb]"
                >
                    {formatDate(result.publishedAt)}
                </time>
                <h2 className="font-['Manrope'] text-lg leading-snug font-bold text-[#dee5ff]">
                    <Link
                        href={toPath(postRoute.url({ post: result.slug }))}
                        className="transition-colors group-hover:text-[#06b77f]"
                    >
                        {result.title}
                    </Link>
                </h2>
                <SearchSnippet
                    parts={result.snippet}
                    className="line-clamp-3"
                />
                {result.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                        {result.tags.map((tag) => (
                            <span
                                key={tag.slug}
                                className="rounded-full border border-[#2b4680]/30 px-2.5 py-0.5 text-xs text-[#bdc2ff]"
                            >
                                {tag.name}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </article>
    );
}
