<?php

namespace App\Console\Commands;

use App\Models\Post;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('posts:render-html')]
#[Description('Re-render body_html of every post from its markdown, e.g. after changing the markdown extensions')]
class RenderPostsHtml extends Command
{
    /**
     * Rebuild the stored HTML of every post. Timestamps are left alone, so
     * the sitemap and "updated" dates do not claim the posts were edited.
     */
    public function handle(): int
    {
        $changed = 0;

        Post::query()->orderBy('id')->each(function (Post $post) use (&$changed): void {
            $html = Post::renderMarkdown($post->body);

            if ($html === $post->body_html) {
                return;
            }

            $post->timestamps = false;
            $post->forceFill(['body_html' => $html])->saveQuietly();
            $changed++;
        });

        $this->info("Re-rendered {$changed} of ".Post::count().' posts.');

        return self::SUCCESS;
    }
}
