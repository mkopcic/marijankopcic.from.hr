import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import { useRef } from 'react';

import TableOfContents from '@/components/blog/table-of-contents';
import type { TocItem } from '@/components/blog/table-of-contents';
import SocialLinks from '@/components/social-links';
import { useCodeBlockToolbars } from '@/hooks/use-code-block-toolbars';
import BlogLayout from '@/layouts/blog-layout';
import type { BlogSeo } from '@/layouts/blog-layout';
import { toPath } from '@/lib/utils';
import {
    index as blogIndex,
    post as postRoute,
    tag as tagRoute,
} from '@/routes/blog';

interface NeighbourPost {
    title: string;
    slug: string;
}

/**
 * A table of contents is only worth its space from this many sections on.
 */
const MIN_TOC_ITEMS = 3;

interface Props {
    post: {
        title: string;
        slug: string;
        excerpt: string | null;
        bodyHtml: string;
        coverUrl: string | null;
        author: string;
        publishedAt: string | null;
        updatedAt: string | null;
        readingMinutes: number;
        tags: { name: string; slug: string }[];
    };
    toc: TocItem[];
    previous: NeighbourPost | null;
    next: NeighbourPost | null;
    related: {
        title: string;
        slug: string;
        excerpt: string | null;
        coverUrl: string | null;
    }[];
    seo: BlogSeo;
}

function formatDate(iso: string | null): string {
    if (!iso) {
        return '';
    }

    return new Date(iso).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

export default function BlogShow({
    post,
    toc,
    previous,
    next,
    related,
    seo,
}: Props) {
    const bodyRef = useRef<HTMLDivElement>(null);

    useCodeBlockToolbars(bodyRef, post.slug);

    const showToc = toc.length >= MIN_TOC_ITEMS;

    return (
        <BlogLayout seo={seo}>
            <article className="py-16">
                <Link
                    href={toPath(blogIndex.url())}
                    className="inline-flex items-center gap-2 text-sm text-[#91aaeb] transition-colors hover:text-[#06b77f]"
                >
                    <ArrowLeft size={15} />
                    All posts
                </Link>

                <header className="mt-8 max-w-3xl space-y-6">
                    <h1 className="font-['Manrope'] text-4xl leading-tight font-extrabold tracking-tight text-[#dee5ff] md:text-5xl">
                        {post.title}
                    </h1>

                    {post.excerpt && (
                        <p className="text-xl leading-relaxed text-[#91aaeb]">
                            {post.excerpt}
                        </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 border-t border-[#2b4680]/20 pt-6 text-sm text-[#91aaeb]">
                        <span className="font-medium text-[#dee5ff]">
                            {post.author}
                        </span>
                        <span className="text-[#2b4680]">•</span>
                        <time dateTime={post.publishedAt ?? undefined}>
                            {formatDate(post.publishedAt)}
                        </time>
                        <span className="text-[#2b4680]">•</span>
                        <span className="flex items-center gap-1.5">
                            <Clock size={14} />
                            {post.readingMinutes} min read
                        </span>
                    </div>
                </header>

                {/*
                    Covers are 1200×630 title cards with one huge keyword, so
                    they stay narrower than the text column; full width they
                    dwarfed the h1 and pushed the text below the fold.
                */}
                {post.coverUrl && (
                    <img
                        src={post.coverUrl}
                        alt={post.title}
                        className="mt-10 w-full max-w-xl rounded-2xl border border-[#2b4680]/20 object-cover shadow-2xl"
                    />
                )}

                <div className="mt-12 lg:grid lg:grid-cols-[minmax(0,48rem)_minmax(0,1fr)] lg:gap-12">
                    <div className="min-w-0">
                        {showToc && (
                            <div className="lg:hidden">
                                <TableOfContents
                                    items={toc}
                                    variant="collapsible"
                                />
                            </div>
                        )}

                        <div
                            ref={bodyRef}
                            className="blog-prose"
                            dangerouslySetInnerHTML={{ __html: post.bodyHtml }}
                        />
                    </div>

                    {showToc && (
                        <aside className="hidden lg:block">
                            <div className="sticky top-24">
                                <TableOfContents
                                    items={toc}
                                    variant="sidebar"
                                />
                            </div>
                        </aside>
                    )}
                </div>

                {post.tags.length > 0 && (
                    <div className="mt-16 flex flex-wrap gap-2 border-t border-[#2b4680]/20 pt-8">
                        {post.tags.map((tag) => (
                            <Link
                                key={tag.slug}
                                href={toPath(tagRoute.url({ tag: tag.slug }))}
                                className="rounded-full border border-[#2b4680]/30 px-4 py-1.5 text-sm text-[#bdc2ff] transition-colors hover:border-[#06b77f]/50 hover:text-[#06b77f]"
                            >
                                #{tag.name}
                            </Link>
                        ))}
                    </div>
                )}

                {(previous || next) && (
                    <nav
                        aria-label="More posts"
                        className="mt-12 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2"
                    >
                        {previous ? (
                            <Link
                                href={toPath(
                                    postRoute.url({ post: previous.slug }),
                                )}
                                rel="prev"
                                className="group flex flex-col gap-2 rounded-xl border border-[#2b4680]/30 bg-[#05183c] p-5 transition-colors hover:border-[#06b77f]/40"
                            >
                                <span className="flex items-center gap-1.5 text-xs font-bold tracking-widest text-[#91aaeb] uppercase">
                                    <ArrowLeft size={14} />
                                    Previous post
                                </span>
                                <span className="font-['Manrope'] leading-snug font-bold text-[#dee5ff] transition-colors group-hover:text-[#06b77f]">
                                    {previous.title}
                                </span>
                            </Link>
                        ) : (
                            <span className="hidden sm:block" />
                        )}
                        {next && (
                            <Link
                                href={toPath(
                                    postRoute.url({ post: next.slug }),
                                )}
                                rel="next"
                                className="group flex flex-col gap-2 rounded-xl border border-[#2b4680]/30 bg-[#05183c] p-5 text-right transition-colors hover:border-[#06b77f]/40 sm:items-end"
                            >
                                <span className="flex items-center gap-1.5 text-xs font-bold tracking-widest text-[#91aaeb] uppercase">
                                    Next post
                                    <ArrowRight size={14} />
                                </span>
                                <span className="font-['Manrope'] leading-snug font-bold text-[#dee5ff] transition-colors group-hover:text-[#06b77f]">
                                    {next.title}
                                </span>
                            </Link>
                        )}
                    </nav>
                )}

                <aside className="mt-12 flex max-w-3xl flex-col gap-6 rounded-2xl border border-[#2b4680]/30 bg-[#05183c] p-8 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-2">
                        <p className="text-xs font-bold tracking-widest text-[#06b77f] uppercase">
                            Written by
                        </p>
                        <a
                            href="https://marijankopcic.from.hr"
                            rel="author"
                            className="block font-['Manrope'] text-xl font-bold text-[#dee5ff] transition-colors hover:text-[#06b77f]"
                        >
                            Marijan Kopčić
                        </a>
                        <p className="text-sm leading-relaxed text-[#91aaeb]">
                            Senior Laravel &amp; Full-Stack Engineer. I design,
                            ship, and operate production Laravel systems.
                        </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
                        <a
                            href="https://marijankopcic.from.hr"
                            className="flex items-center gap-1.5 rounded-lg bg-[#06b77f] px-4 py-2 text-sm font-medium text-[#001a12] transition-colors hover:bg-[#05a36f]"
                        >
                            View portfolio
                            <ArrowRight size={16} />
                        </a>
                        <SocialLinks />
                    </div>
                </aside>
            </article>

            {related.length > 0 && (
                <section className="border-t border-[#2b4680]/20 py-16">
                    <h2 className="font-['Manrope'] text-2xl font-bold text-[#dee5ff]">
                        Keep reading
                    </h2>
                    <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                        {related.map((item) => (
                            <Link
                                key={item.slug}
                                href={toPath(
                                    postRoute.url({ post: item.slug }),
                                )}
                                className="group rounded-xl border border-[#2b4680]/20 bg-[#05183c] p-6 transition-colors hover:border-[#06b77f]/40"
                            >
                                <h3 className="font-['Manrope'] leading-snug font-bold text-[#dee5ff] transition-colors group-hover:text-[#06b77f]">
                                    {item.title}
                                </h3>
                                {item.excerpt && (
                                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#91aaeb]">
                                        {item.excerpt}
                                    </p>
                                )}
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </BlogLayout>
    );
}
