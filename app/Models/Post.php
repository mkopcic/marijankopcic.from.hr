<?php

namespace App\Models;

use Database\Factories\PostFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use League\CommonMark\Extension\HeadingPermalink\HeadingPermalinkExtension;
use Phiki\Adapters\CommonMark\PhikiExtension;
use Phiki\Phiki;
use Phiki\Theme\Theme;

#[Fillable(['user_id', 'title', 'slug', 'excerpt', 'body', 'cover_path', 'meta_title', 'meta_description'])]
class Post extends Model
{
    /** @use HasFactory<PostFactory> */
    use HasFactory;

    /**
     * Get the author of the post.
     *
     * @return BelongsTo<User, $this>
     */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Get the tags attached to the post.
     *
     * @return BelongsToMany<Tag, $this>
     */
    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class);
    }

    /**
     * Render the markdown body to HTML whenever it is set, so the public
     * blog never has to parse markdown on a read request.
     *
     * @return Attribute<string, string>
     */
    protected function body(): Attribute
    {
        return Attribute::make(
            set: fn (string $value): array => [
                'body' => $value,
                'body_html' => static::renderMarkdown($value),
            ],
        );
    }

    /**
     * Render a markdown body to HTML, with fenced code blocks highlighted
     * by Phiki on the server so the blog ships no highlighter to the
     * browser. Blocks without a known language stay plain text.
     *
     * h2 and h3 headings get an id and a "#" permalink after the text, so
     * sections can be linked and listed in the post's table of contents.
     */
    public static function renderMarkdown(string $markdown): string
    {
        $phiki = (new Phiki)->alias('env', 'dotenv');

        return Str::markdown($markdown, [
            'heading_permalink' => [
                'min_heading_level' => 2,
                'max_heading_level' => 3,
                'insert' => 'after',
                'id_prefix' => '',
                'fragment_prefix' => '',
                'apply_id_to_heading' => true,
                'symbol' => '#',
                'title' => 'Link to this section',
            ],
        ], [
            new HeadingPermalinkExtension,
            new PhikiExtension(Theme::NightOwl, $phiki),
        ]);
    }

    /**
     * The h2 and h3 headings of the rendered body, in order, for the table
     * of contents. The permalink anchor is dropped from the text.
     *
     * @return array<int, array{id: string, text: string, level: int}>
     */
    public function tableOfContents(): array
    {
        preg_match_all('/<h([23])\b[^>]*\bid="([^"]+)"[^>]*>(.*?)<\/h\1>/s', (string) $this->body_html, $matches, PREG_SET_ORDER);

        return array_map(fn (array $match): array => [
            'id' => $match[2],
            'text' => trim(html_entity_decode(strip_tags((string) preg_replace('/<a\b[^>]*class="heading-permalink"[^>]*>.*?<\/a>/s', '', $match[3])), ENT_QUOTES | ENT_HTML5)),
            'level' => (int) $match[1],
        ], $matches);
    }

    /**
     * Slugify the given source and suffix it until no other post uses it.
     */
    public static function uniqueSlug(string $source, ?self $ignore = null): string
    {
        $base = Str::slug($source);
        $slug = $base;
        $suffix = 2;

        while (static::where('slug', $slug)->when($ignore, fn (Builder $query) => $query->whereKeyNot($ignore->getKey()))->exists()) {
            $slug = $base.'-'.$suffix++;
        }

        return $slug;
    }

    /**
     * Get the post's public URL on the blog domain.
     */
    public function publicUrl(): string
    {
        return 'https://'.config('blog.domain').'/'.$this->slug;
    }

    /**
     * Remove the post's cover file from disk, if it has one.
     */
    public function deleteCoverFile(): void
    {
        if ($this->cover_path) {
            Storage::disk('public')->delete($this->cover_path);
        }
    }

    /**
     * Get the publicly accessible URL of the cover image, if any.
     */
    public function coverUrl(): ?string
    {
        return $this->cover_path ? Storage::disk('public')->url($this->cover_path) : null;
    }

    /**
     * Scope the query to posts carrying the given tag.
     *
     * @param  Builder<Post>  $query
     */
    public function scopeTagged(Builder $query, Tag $tag): void
    {
        $query->whereHas('tags', fn (Builder $tags) => $tags->whereKey($tag->getKey()));
    }

    /**
     * Get the route key for the model.
     */
    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
