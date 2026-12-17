<?php

namespace App\Actions\Posts;

use App\Models\Post;
use App\Models\Tag;
use Illuminate\Support\Collection;

/**
 * Full-text search over the blog, backed by the posts_fts FTS5 index that
 * database triggers keep in step with posts and their tags.
 */
class SearchPosts
{
    public const MIN_TERM_LENGTH = 2;

    private const MAX_WORDS = 8;

    private const HIGHLIGHT_START = "\u{2}";

    private const HIGHLIGHT_END = "\u{3}";

    /**
     * Column weights for bm25(): title, excerpt, body, tags.
     */
    private const RANKING = 'bm25(posts_fts, 10.0, 4.0, 1.0, 6.0)';

    /**
     * Find the posts best matching the given term, best match first.
     *
     * @return Collection<int, array{title: string, slug: string, excerpt: ?string, coverUrl: ?string, publishedAt: ?string, tags: Collection<int, array{name: string, slug: string}>, snippet: array<int, array{text: string, highlight: bool}>}>
     */
    public function handle(string $term, int $limit): Collection
    {
        $match = $this->matchExpression($term);

        if ($match === null) {
            return collect();
        }

        return Post::query()
            ->select('posts.*')
            ->selectRaw("snippet(posts_fts, -1, ?, ?, '…', 24) as search_snippet", [self::HIGHLIGHT_START, self::HIGHLIGHT_END])
            ->join('posts_fts', 'posts_fts.rowid', '=', 'posts.id')
            ->whereRaw('posts_fts MATCH ?', [$match])
            ->orderByRaw(self::RANKING)
            ->with('tags:id,name,slug')
            ->limit($limit)
            ->get()
            ->map(fn (Post $post): array => [
                'title' => $post->title,
                'slug' => $post->slug,
                'excerpt' => $post->excerpt,
                'coverUrl' => $post->coverUrl(),
                'publishedAt' => $post->created_at?->toIso8601String(),
                'tags' => $post->tags->map(fn (Tag $tag): array => ['name' => $tag->name, 'slug' => $tag->slug]),
                'snippet' => $this->snippetParts((string) $post->getAttribute('search_snippet')),
            ]);
    }

    /**
     * Turn free text into an FTS5 expression that matches every word as a
     * prefix. Each word is quoted, so operators and punctuation typed by a
     * visitor can never break the query syntax.
     */
    protected function matchExpression(string $term): ?string
    {
        if (mb_strlen(trim($term)) < self::MIN_TERM_LENGTH) {
            return null;
        }

        preg_match_all('/[\p{L}\p{N}]+/u', $term, $matches);

        $words = array_slice($matches[0], 0, self::MAX_WORDS);

        if ($words === []) {
            return null;
        }

        return implode(' ', array_map(fn (string $word): string => '"'.$word.'"*', $words));
    }

    /**
     * Split an FTS5 snippet into plain and highlighted parts, with markdown
     * syntax from the indexed body stripped, so the client renders it as
     * text and never as HTML.
     *
     * @return array<int, array{text: string, highlight: bool}>
     */
    protected function snippetParts(string $snippet): array
    {
        $snippet = preg_replace(['/```\w*/', '/[#*_`>|]+/', '/\[([^\]]*)\]\([^)]*\)/', '/\s+/'], ['', '', '$1', ' '], $snippet);

        $parts = [];

        foreach (preg_split('/('.self::HIGHLIGHT_START.'[^'.self::HIGHLIGHT_END.']*'.self::HIGHLIGHT_END.')/u', trim((string) $snippet), -1, PREG_SPLIT_DELIM_CAPTURE | PREG_SPLIT_NO_EMPTY) as $part) {
            $isHighlight = str_starts_with($part, self::HIGHLIGHT_START);

            $parts[] = [
                'text' => $isHighlight ? trim($part, self::HIGHLIGHT_START.self::HIGHLIGHT_END) : $part,
                'highlight' => $isHighlight,
            ];
        }

        return $parts;
    }
}
