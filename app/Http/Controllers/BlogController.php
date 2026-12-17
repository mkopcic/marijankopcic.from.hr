<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Posts\SearchPosts;
use App\Models\Post;
use App\Models\Tag;
use Artesaos\SEOTools\Facades\OpenGraph;
use Artesaos\SEOTools\Facades\SEOMeta;
use Artesaos\SEOTools\Facades\TwitterCard;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\SchemaOrg\BreadcrumbList;
use Spatie\SchemaOrg\ListItem;
use Spatie\SchemaOrg\Person;
use Spatie\SchemaOrg\Schema;
use Spatie\SchemaOrg\WebSite;
use Spatie\Sitemap\Sitemap;
use Spatie\Sitemap\Tags\Url;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class BlogController extends Controller
{
    /**
     * The blog host's own site name, shared by its WebSite schema and
     * og:site_name so Google reads one consistent name for the subdomain.
     */
    private const SITE_NAME = 'Marijan Kopčić Blog';

    /**
     * Files under the project's docs/ directory that the blog links to.
     *
     * @var array<string, array{name: string, type: string}>
     */
    private const DOCUMENTS = [
        'laravel-najbolje-prakse.pdf' => ['name' => 'Laravel – najbolje prakse', 'type' => 'PDF'],
        'laravel-najbolje-prakse.md' => ['name' => 'Laravel – najbolje prakse', 'type' => 'Markdown'],
    ];

    public function index(Request $request): Response|RedirectResponse
    {
        if ($this->isExplicitFirstPage($request)) {
            return redirect()->to($this->blogUrl(), 301);
        }

        $title = 'Blog | Marijan Kopčić';
        $description = 'Notes on Laravel, PHP, React, DevOps and cloud infrastructure '
            .'from 15+ years in IT, 10+ in software development.';

        $posts = $this->paginatedPosts($this->blogUrl());
        $canonical = $this->canonicalFor($posts);

        $this->applySeo($title, $description, $canonical, '/og-image.jpg');
        $this->applyPaginationLinks($posts);

        $blogSchema = Schema::blog()
            ->name($title)
            ->description($description)
            ->url($this->blogUrl())
            ->author($this->ownerSchema())
            ->publisher($this->ownerSchema())
            ->isPartOf(['@id' => $this->blogUrl('/#website')]);

        return Inertia::render('blog/index', [
            'posts' => $this->paginationProps($posts),
            'tags' => $this->tagList(),
            'documents' => $this->documents(),
            'seo' => ['title' => $title, 'description' => $description, 'url' => $canonical],
            'schemaJson' => $this->schemaJson([$this->blogWebsiteSchema()->toArray(), $blogSchema->toArray()]),
        ]);
    }

    public function document(string $document): BinaryFileResponse
    {
        abort_unless(array_key_exists($document, self::DOCUMENTS), 404);

        return response()->file(base_path('docs/'.$document));
    }

    /**
     * The downloadable documents offered on the blog.
     *
     * @return array<int, array{name: string, url: string, type: string}>
     */
    protected function documents(): array
    {
        return collect(self::DOCUMENTS)
            ->map(fn (array $document, string $file): array => [
                'name' => $document['name'],
                'type' => $document['type'],
                'url' => $this->blogUrl('/docs/'.$file),
            ])
            ->values()
            ->all();
    }

    public function show(Post $post): Response
    {
        $post->load(['author:id,name', 'tags:id,name,slug']);

        $url = $this->blogUrl('/'.$post->slug);
        $title = $post->meta_title ?: $post->title.' | Marijan Kopčić';
        $description = $post->meta_description ?: (string) $post->excerpt;
        $image = $post->coverUrl() ?? $this->blogUrl('/og-image.jpg');

        $this->applySeo($title, $description, $url, $image, 'article', $post);

        $postSchema = Schema::blogPosting()
            ->headline($post->title)
            ->description($description)
            ->url($url)
            ->image($image)
            ->datePublished($post->created_at)
            ->dateModified($post->updated_at)
            ->author($this->ownerSchema())
            ->publisher($this->ownerSchema())
            ->isPartOf($this->blogWebsiteSchema())
            ->keywords($post->tags->pluck('name')->implode(', '));

        $breadcrumbSchema = $this->breadcrumbSchema([
            'Blog' => $this->blogUrl(),
            $post->title => $url,
        ]);

        return Inertia::render('blog/show', [
            'post' => [
                'title' => $post->title,
                'slug' => $post->slug,
                'excerpt' => $post->excerpt,
                'bodyHtml' => $post->body_html,
                'coverUrl' => $post->coverUrl(),
                'author' => $post->author->name,
                'publishedAt' => $post->created_at?->toIso8601String(),
                'updatedAt' => $post->updated_at?->toIso8601String(),
                'readingMinutes' => $this->readingMinutes($post),
                'tags' => $post->tags->map(fn (Tag $tag): array => [
                    'name' => $tag->name,
                    'slug' => $tag->slug,
                ]),
            ],
            'toc' => $post->tableOfContents(),
            'previous' => $this->neighbourPost($post, older: true),
            'next' => $this->neighbourPost($post, older: false),
            'related' => $this->relatedPosts($post),
            'seo' => ['title' => $title, 'description' => $description, 'url' => $url],
            'schemaJson' => $this->schemaJson([$postSchema->toArray(), $breadcrumbSchema->toArray()]),
        ]);
    }

    public function tag(Request $request, Tag $tag): Response|RedirectResponse
    {
        $url = $this->blogUrl('/tags/'.$tag->slug);

        if ($this->isExplicitFirstPage($request)) {
            return redirect()->to($url, 301);
        }

        $title = $tag->name.' | Blog | Marijan Kopčić';
        $description = 'Posts tagged '.$tag->name.' — Laravel, DevOps and cloud engineering notes.';

        $posts = $this->paginatedPosts($url, $tag);
        $canonical = $this->canonicalFor($posts);

        $this->applySeo($title, $description, $canonical, '/og-image.jpg');
        $this->applyPaginationLinks($posts);

        $collectionSchema = Schema::collectionPage()
            ->name($title)
            ->description($description)
            ->url($canonical)
            ->isPartOf($this->blogWebsiteSchema());

        $breadcrumbSchema = $this->breadcrumbSchema([
            'Blog' => $this->blogUrl(),
            $tag->name => $url,
        ]);

        return Inertia::render('blog/tag', [
            'tag' => ['name' => $tag->name, 'slug' => $tag->slug],
            'posts' => $this->paginationProps($posts),
            'tags' => $this->tagList(),
            'seo' => ['title' => $title, 'description' => $description, 'url' => $canonical],
            'schemaJson' => $this->schemaJson([$collectionSchema->toArray(), $breadcrumbSchema->toArray()]),
        ]);
    }

    /**
     * Full-text search results page. It is never indexed: every query would
     * be another thin duplicate of the listing.
     */
    public function search(Request $request, SearchPosts $searchPosts): Response
    {
        $term = $this->searchTerm($request);
        $url = $this->blogUrl('/search');

        $title = ($term === '' ? 'Search' : 'Search: '.$term).' | Blog | Marijan Kopčić';
        $description = 'Search posts on Laravel, PHP, React, DevOps and cloud infrastructure.';

        $this->applySeo($title, $description, $url, '/og-image.jpg');
        SEOMeta::setRobots('noindex, follow');

        return Inertia::render('blog/search', [
            'query' => $term,
            'minLength' => SearchPosts::MIN_TERM_LENGTH,
            'results' => $searchPosts->handle($term, 30),
            'tags' => $this->tagList(),
            'seo' => ['title' => $title, 'description' => $description, 'url' => $url],
        ]);
    }

    /**
     * Quick results for the search palette, as JSON.
     */
    public function suggest(Request $request, SearchPosts $searchPosts): JsonResponse
    {
        return response()->json([
            'results' => $searchPosts->handle($this->searchTerm($request), 8),
        ]);
    }

    /**
     * The visitor's search term, trimmed and capped in length.
     */
    protected function searchTerm(Request $request): string
    {
        return mb_substr(trim((string) $request->string('q')), 0, 100);
    }

    /**
     * Render the blog's own sitemap. The portfolio keeps a separate one.
     */
    public function sitemap(): HttpResponse
    {
        $sitemap = Sitemap::create()
            ->add(
                Url::create($this->blogUrl())
                    ->setLastModificationDate(now())
                    ->setChangeFrequency(Url::CHANGE_FREQUENCY_DAILY)
                    ->setPriority(0.9)
            );

        Tag::query()->orderBy('name')->get()->each(function (Tag $tag) use ($sitemap): void {
            $sitemap->add(
                Url::create($this->blogUrl('/tags/'.$tag->slug))
                    ->setChangeFrequency(Url::CHANGE_FREQUENCY_WEEKLY)
                    ->setPriority(0.5)
            );
        });

        Post::query()->latest()->get()->each(function (Post $post) use ($sitemap): void {
            $sitemap->add(
                Url::create($this->blogUrl('/'.$post->slug))
                    ->setLastModificationDate($post->updated_at)
                    ->setChangeFrequency(Url::CHANGE_FREQUENCY_MONTHLY)
                    ->setPriority(0.8)
            );
        });

        return response($sitemap->render(), 200, [
            'Content-Type' => 'application/xml',
        ]);
    }

    /**
     * Get a page of posts, optionally narrowed to a single tag.
     *
     * The page links are built on the listing's canonical URL and carry no
     * other query parameters, so tracking parameters such as utm_* are not
     * copied into every page link as further duplicate URLs.
     *
     * @return LengthAwarePaginator<int, Post>
     */
    protected function paginatedPosts(string $path, ?Tag $tag = null): LengthAwarePaginator
    {
        return Post::query()
            ->with(['author:id,name', 'tags:id,name,slug'])
            ->when($tag, fn ($query) => $query->tagged($tag))
            ->latest()
            ->paginate(config('blog.per_page'))
            ->withPath($path)
            ->through(fn (Post $post): array => [
                'title' => $post->title,
                'slug' => $post->slug,
                'excerpt' => $post->excerpt,
                'coverUrl' => $post->coverUrl(),
                'author' => $post->author->name,
                'publishedAt' => $post->created_at?->toIso8601String(),
                'readingMinutes' => $this->readingMinutes($post),
                'tags' => $post->tags->map(fn (Tag $t): array => [
                    'name' => $t->name,
                    'slug' => $t->slug,
                ]),
            ]);
    }

    /**
     * Get up to three other posts sharing a tag with the given post,
     * falling back to the most recent posts when it has no tags.
     *
     * @return array<int, array{title: string, slug: string, excerpt: ?string, coverUrl: ?string}>
     */
    protected function relatedPosts(Post $post): array
    {
        $tagIds = $post->tags->pluck('id');

        return Post::query()
            ->whereKeyNot($post->getKey())
            ->when($tagIds->isNotEmpty(), fn ($query) => $query->whereHas(
                'tags',
                fn ($tags) => $tags->whereIn('tags.id', $tagIds)
            ))
            ->latest()
            ->limit(3)
            ->get()
            ->map(fn (Post $related): array => [
                'title' => $related->title,
                'slug' => $related->slug,
                'excerpt' => $related->excerpt,
                'coverUrl' => $related->coverUrl(),
            ])
            ->all();
    }

    /**
     * The post published right before (older) or right after (newer) the
     * given one. Posts sharing a timestamp are ordered by id.
     *
     * @return array{title: string, slug: string}|null
     */
    protected function neighbourPost(Post $post, bool $older): ?array
    {
        $neighbour = Post::query()
            ->where(fn ($query) => $query
                ->where('created_at', $older ? '<' : '>', $post->created_at)
                ->orWhere(fn ($sameTime) => $sameTime
                    ->where('created_at', $post->created_at)
                    ->where('id', $older ? '<' : '>', $post->id)))
            ->orderBy('created_at', $older ? 'desc' : 'asc')
            ->orderBy('id', $older ? 'desc' : 'asc')
            ->first(['title', 'slug']);

        return $neighbour ? ['title' => $neighbour->title, 'slug' => $neighbour->slug] : null;
    }

    /**
     * Get every tag that currently carries at least one post.
     *
     * @return array<int, array{name: string, slug: string, count: int}>
     */
    protected function tagList(): array
    {
        return Tag::query()
            ->has('posts')
            ->withCount('posts')
            ->orderByDesc('posts_count')
            ->get()
            ->map(fn (Tag $tag): array => [
                'name' => $tag->name,
                'slug' => $tag->slug,
                'count' => $tag->posts_count,
            ])
            ->all();
    }

    /**
     * Estimate reading time at 200 words per minute, minimum one minute.
     */
    protected function readingMinutes(Post $post): int
    {
        return max(1, (int) ceil(str_word_count(strip_tags((string) $post->body_html)) / 200));
    }

    /**
     * Build the canonical URL for a paginated listing.
     *
     * Without the page number every page of the listing claims to be page
     * one, so Google folds them into a single duplicate and drops the deeper
     * pages out of the index.
     *
     * @param  LengthAwarePaginator<int, Post>  $posts
     */
    protected function canonicalFor(LengthAwarePaginator $posts): string
    {
        return $this->pageUrl($posts, $posts->currentPage());
    }

    /**
     * The URL of one page of a listing, with page one at the listing's bare
     * URL. A "?page=1" link leads Google to a page whose canonical points
     * elsewhere, which Search Console reports as an alternate page.
     *
     * @param  LengthAwarePaginator<int, Post>  $posts
     */
    protected function pageUrl(LengthAwarePaginator $posts, int $page): string
    {
        return $page > 1 ? $posts->url($page) : $posts->path();
    }

    /**
     * Whether the request names page one explicitly, which is answered with
     * a permanent redirect to the listing's bare URL.
     */
    protected function isExplicitFirstPage(Request $request): bool
    {
        return $request->query('page') === '1';
    }

    /**
     * Serialize a listing page for the client with page one linked by the
     * listing's bare URL instead of "?page=1".
     *
     * @param  LengthAwarePaginator<int, Post>  $posts
     * @return array<string, mixed>
     */
    protected function paginationProps(LengthAwarePaginator $posts): array
    {
        $explicitFirstPageUrl = $posts->url(1);
        $firstPageUrl = $this->pageUrl($posts, 1);

        $withBareFirstPage = fn (?string $url): ?string => $url === $explicitFirstPageUrl ? $firstPageUrl : $url;

        $props = $posts->toArray();
        $props['first_page_url'] = $firstPageUrl;
        $props['prev_page_url'] = $withBareFirstPage($props['prev_page_url']);
        $props['links'] = array_map(
            fn (array $link): array => [...$link, 'url' => $withBareFirstPage($link['url'])],
            $props['links'],
        );

        return $props;
    }

    /**
     * Announce the neighbouring pages of a paginated listing.
     *
     * @param  LengthAwarePaginator<int, Post>  $posts
     */
    protected function applyPaginationLinks(LengthAwarePaginator $posts): void
    {
        if ($posts->currentPage() > 1) {
            SEOMeta::setPrev($this->pageUrl($posts, $posts->currentPage() - 1));
        }

        if ($next = $posts->nextPageUrl()) {
            SEOMeta::setNext($next);
        }
    }

    /**
     * Build an absolute URL on the blog host.
     */
    protected function blogUrl(string $path = ''): string
    {
        return 'https://'.config('blog.domain').$path;
    }

    /**
     * Apply the meta, Open Graph and Twitter tags rendered by the root view.
     *
     * Only a single post is an article. The index and the tag archives are
     * listings, and announcing them as articles makes scrapers look for a
     * published time and an author that a listing does not have.
     */
    protected function applySeo(
        string $title,
        string $description,
        string $url,
        string $image,
        string $type = 'website',
        ?Post $post = null,
    ): void {
        $image = str_starts_with($image, 'http') ? $image : $this->blogUrl($image);

        SEOMeta::setTitle($title, false)
            ->setDescription($description)
            ->setCanonical($url);

        OpenGraph::setTitle($title)
            ->setSiteName(self::SITE_NAME)
            ->setDescription($description)
            ->setUrl($url)
            ->addProperty('type', $type)
            ->addImage($image);

        if ($post instanceof Post) {
            SEOMeta::addMeta('author', $post->author->name);

            OpenGraph::setArticle([
                'published_time' => $post->created_at?->toIso8601String(),
                'modified_time' => $post->updated_at?->toIso8601String(),
                'author' => $post->author->name,
                'tag' => $post->tags->pluck('name')->all(),
            ]);
        }

        TwitterCard::setTitle($title)
            ->setDescription($description)
            ->setType('summary_large_image')
            ->addValue('image', $image);
    }

    /**
     * The blog's sole author and publisher, identified by the portfolio,
     * which is his profile page.
     */
    protected function ownerSchema(): Person
    {
        return Schema::person()
            ->setProperty('@id', $this->portfolioUrl().'/#person')
            ->name('Marijan Kopčić')
            ->url($this->portfolioUrl())
            ->image($this->portfolioUrl().'/images/marijan-kopcic.jpg')
            ->sameAs(array_values(array_filter(config('seo.social'))));
    }

    /**
     * The blog host as a website of its own. Google reads a subdomain's site
     * name from the WebSite on its home page, so the blog needs one rather
     * than only pointing at the portfolio's.
     */
    protected function blogWebsiteSchema(): WebSite
    {
        return Schema::webSite()
            ->setProperty('@id', $this->blogUrl('/#website'))
            ->name(self::SITE_NAME)
            ->url($this->blogUrl())
            ->potentialAction(
                Schema::searchAction()
                    ->target($this->blogUrl('/search?q={search_term_string}'))
                    ->setProperty('query-input', 'required name=search_term_string')
            )
            ->publisher(['@id' => $this->portfolioUrl().'/#person'])
            ->isPartOf($this->portfolioSchema());
    }

    /**
     * Build a breadcrumb trail from an ordered map of names to URLs.
     *
     * @param  array<string, string>  $crumbs
     */
    protected function breadcrumbSchema(array $crumbs): BreadcrumbList
    {
        return Schema::breadcrumbList()->itemListElement(
            collect($crumbs)
                ->keys()
                ->map(fn (string $name, int $index): ListItem => Schema::listItem()
                    ->position($index + 1)
                    ->name($name)
                    ->item($crumbs[$name]))
                ->all()
        );
    }

    /**
     * The portfolio website the blog belongs to.
     */
    protected function portfolioSchema(): WebSite
    {
        return Schema::webSite()
            ->setProperty('@id', $this->portfolioUrl().'/#website')
            ->name('Marijan Kopčić')
            ->url($this->portfolioUrl());
    }

    /**
     * The portfolio's root URL, the main site the blog is part of.
     */
    protected function portfolioUrl(): string
    {
        return rtrim((string) config('app.url'), '/');
    }

    /**
     * Wrap the given schema.org nodes into the JSON-LD graph that
     * resources/views/app.blade.php prints for the page.
     *
     * @param  array<int, array<string, mixed>>  $nodes
     */
    protected function schemaJson(array $nodes): string
    {
        $graph = array_map(function (array $node): array {
            unset($node['@context']);

            return $node;
        }, $nodes);

        return json_encode([
            '@context' => 'https://schema.org',
            '@graph' => $graph,
        ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }
}
