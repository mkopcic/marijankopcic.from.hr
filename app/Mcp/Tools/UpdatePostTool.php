<?php

namespace App\Mcp\Tools;

use App\Actions\Posts\GeneratePostCover;
use App\Http\Requests\StorePostRequest;
use App\Models\Post;
use App\Models\Tag;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Illuminate\Support\Arr;
use Illuminate\Validation\Rule;
use Laravel\Mcp\Request;
use Laravel\Mcp\Response;
use Laravel\Mcp\Server\Attributes\Description;
use Laravel\Mcp\Server\Attributes\Name;
use Laravel\Mcp\Server\Attributes\Title;
use Laravel\Mcp\Server\Tool;

#[Name('update-post')]
#[Title('Update Post')]
#[Description('Changes an existing, already published blog post, found by its current slug. Only the fields that are sent are changed; the rest stay as they are. Changes are live immediately.')]
class UpdatePostTool extends Tool
{
    /**
     * Attributes that are copied to the post as-is when they are sent.
     */
    private const PLAIN_ATTRIBUTES = ['title', 'excerpt', 'body', 'meta_title', 'meta_description'];

    /**
     * Handle the tool request.
     */
    public function handle(Request $request, GeneratePostCover $generateCover): Response
    {
        $request->validate(['post' => ['required', 'string']]);

        $post = Post::where('slug', $request->get('post'))->first();

        if ($post === null) {
            return Response::error("No post has the slug \"{$request->get('post')}\". Use the slug from the post's URL.");
        }

        $validated = $request->validate($this->rules($post));
        $changed = array_keys(Arr::except($validated, ['post']));

        $attributes = Arr::only($validated, self::PLAIN_ATTRIBUTES);

        if (filled($validated['slug'] ?? null)) {
            $attributes['slug'] = Post::uniqueSlug($validated['slug'], $post);
        }

        $post->update($attributes);

        if (array_key_exists('tags', $validated)) {
            $post->tags()->sync(Tag::idsForNames($validated['tags'] ?? []));
        }

        if (filled($validated['cover_label'] ?? null)) {
            $coverPath = $generateCover->handle($validated['cover_label'], $post->slug);

            if ($post->cover_path !== $coverPath) {
                $post->deleteCoverFile();
            }

            $post->update(['cover_path' => $coverPath]);
        } elseif ($validated['remove_cover'] ?? false) {
            $post->deleteCoverFile();
            $post->update(['cover_path' => null]);
        }

        return Response::text("Post #{$post->id} is updated (".implode(', ', $changed)."): {$post->publicUrl()}");
    }

    /**
     * Build the validation rules: the admin form's rules, with every field optional.
     *
     * @return array<string, array<int, mixed>>
     */
    private function rules(Post $post): array
    {
        $formRules = collect(Arr::except((new StorePostRequest)->rules(), ['cover', 'slug']))
            ->map(fn (array $rules): array => array_map(
                fn (mixed $rule): mixed => $rule === 'required' ? 'sometimes' : $rule,
                $rules,
            ))
            ->all();

        return [
            ...$formRules,
            'post' => ['required', 'string'],
            'slug' => ['sometimes', 'string', 'max:255', 'alpha_dash', Rule::unique('posts', 'slug')->ignore($post)],
            'cover_label' => ['sometimes', 'nullable', 'string', 'max:'.GeneratePostCover::MAX_LABEL_LENGTH],
            'remove_cover' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * Get the tool's input schema.
     *
     * @return array<string, JsonSchema>
     */
    public function schema(JsonSchema $schema): array
    {
        return [
            'post' => $schema->string()
                ->description('Current slug of the post to change, i.e. the last part of its URL.')
                ->required(),
            'title' => $schema->string()
                ->description('New title, max 255 characters.'),
            'body' => $schema->string()
                ->description('New full content in Markdown. Replaces the whole body.'),
            'slug' => $schema->string()
                ->description('New URL slug (letters, numbers, dashes). Changing it breaks links to the old URL.'),
            'excerpt' => $schema->string()
                ->description('New summary for post listings, max 500 characters.'),
            'tags' => $schema->array()
                ->items($schema->string())
                ->description('New complete list of up to 10 tag names; replaces the current tags.'),
            'meta_title' => $schema->string()
                ->description('New SEO title, max 255 characters.'),
            'meta_description' => $schema->string()
                ->description('New SEO description, max 255 characters.'),
            'cover_label' => $schema->string()
                ->description('One or two words (max 24 characters) drawn on a newly generated cover image, replacing the current cover.'),
            'remove_cover' => $schema->boolean()
                ->description('Set to true to remove the current cover image.'),
        ];
    }
}
