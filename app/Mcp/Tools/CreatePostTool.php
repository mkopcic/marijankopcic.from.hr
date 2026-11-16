<?php

namespace App\Mcp\Tools;

use App\Actions\Posts\GeneratePostCover;
use App\Http\Requests\StorePostRequest;
use App\Models\Post;
use App\Models\Tag;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Illuminate\Support\Arr;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\Description;
use Laravel\Mcp\Server\Attributes\Name;
use Laravel\Mcp\Server\Attributes\Title;
use Laravel\Mcp\Server\Tool;

#[Name('create-post')]
#[Title('Create Post')]
#[Description('Publishes a new blog post on the public blog immediately. The body is Markdown. Returns the public URL of the post.')]
class CreatePostTool extends Tool
{
    /**
     * Handle the tool request.
     */
    public function handle(Request $request, GeneratePostCover $generateCover): Response
    {
        $validated = $request->validate([
            ...Arr::except((new StorePostRequest)->rules(), 'cover'),
            'cover_label' => ['nullable', 'string', 'max:'.GeneratePostCover::MAX_LABEL_LENGTH],
        ]);

        $post = Post::create([
            'user_id' => $request->user()->id,
            'title' => $validated['title'],
            'slug' => Post::uniqueSlug(($validated['slug'] ?? null) ?: $validated['title']),
            'excerpt' => $validated['excerpt'] ?? null,
            'body' => $validated['body'],
            'meta_title' => $validated['meta_title'] ?? null,
            'meta_description' => $validated['meta_description'] ?? null,
        ]);

        $post->tags()->sync(Tag::idsForNames($validated['tags'] ?? []));

        if (filled($validated['cover_label'] ?? null)) {
            $post->update(['cover_path' => $generateCover->handle($validated['cover_label'], $post->slug)]);
        }

        return Response::text("Post #{$post->id} is published: {$post->publicUrl()}");
    }

    /**
     * Get the tool's input schema.
     *
     * @return array<string, JsonSchema>
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'title' => $schema->string()
                ->description('Post title, max 255 characters.')
                ->required(),
            'body' => $schema->string()
                ->description('Full post content in Markdown.')
                ->required(),
            'slug' => $schema->string()
                ->description('URL slug (letters, numbers, dashes). Generated from the title when omitted; a numeric suffix is added if it is taken.'),
            'excerpt' => $schema->string()
                ->description('Short summary shown in post listings, max 500 characters.'),
            'tags' => $schema->array()
                ->items($schema->string())
                ->description('Up to 10 tag names. Missing tags are created.'),
            'meta_title' => $schema->string()
                ->description('SEO title, max 255 characters.'),
            'meta_description' => $schema->string()
                ->description('SEO description, max 255 characters.'),
            'cover_label' => $schema->string()
                ->description('One or two words (max 24 characters) drawn large on a generated 1200x630 cover image, e.g. "Nginx" or "OPcache". Omit for no cover.'),
        ];
    }
}
