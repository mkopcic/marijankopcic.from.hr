<?php

namespace App\Mcp\Servers;

use App\Mcp\Tools\CreatePostTool;
use App\Mcp\Tools\UpdatePostTool;
use Laravel\Mcp\Server;
use Laravel\Mcp\Server\Attributes\Instructions;
use Laravel\Mcp\Server\Attributes\Name;
use Laravel\Mcp\Server\Attributes\Version;

#[Name('Marijan Kopčić Blog')]
#[Version('1.1.0')]
#[Instructions(<<<'TEXT'
    Publishes and edits posts on the blog at blog.marijankopcic.from.hr.

    - Every post on the blog is written in English: write titles, excerpts, bodies, tags, slugs and SEO fields in English, even when the user writes to you in another language.
    - Posts go live immediately. Only call create-post or update-post once the user has approved the final text.
    - Give every post a cover by passing cover_label: one or two words naming the topic (e.g. "Nginx", "OPcache", "PHP-FPM"). To add or replace the cover of an existing post, call update-post with its slug and cover_label.
    TEXT)]
class BlogServer extends Server
{
    protected array $tools = [
        CreatePostTool::class,
        UpdatePostTool::class,
    ];

    protected array $resources = [
        //
    ];

    protected array $prompts = [
        //
    ];
}
