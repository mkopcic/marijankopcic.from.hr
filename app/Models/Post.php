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
     */
    public static function renderMarkdown(string $markdown): string
    {
        $phiki = (new Phiki)->alias('env', 'dotenv');

        return Str::markdown($markdown, [], [new PhikiExtension(Theme::NightOwl, $phiki)]);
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
