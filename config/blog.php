<?php

declare(strict_types=1);

return [

    /*
    |--------------------------------------------------------------------------
    | Blog Domain
    |--------------------------------------------------------------------------
    |
    | The host the public blog is served from. It shares this application's
    | document root, so every blog route is constrained to this domain to
    | keep it from colliding with the portfolio routes on the apex host.
    |
    | This must never resolve to null: an unconstrained blog "/" route would
    | shadow the portfolio welcome page.
    |
    */

    'domain' => env('BLOG_DOMAIN', 'blog.'.parse_url((string) env('APP_URL', 'http://localhost'), PHP_URL_HOST)),

    /*
    |--------------------------------------------------------------------------
    | Posts Per Page
    |--------------------------------------------------------------------------
    */

    'per_page' => 9,

    /*
    |--------------------------------------------------------------------------
    | MCP Publishing
    |--------------------------------------------------------------------------
    |
    | The MCP server at /mcp/blog lets an AI client publish posts. Requests
    | must carry this token as "Authorization: Bearer <token>"; while it is
    | empty the server rejects every request. Posts are attributed to the
    | user with the given email address.
    |
    */

    'mcp' => [
        'token' => env('BLOG_MCP_TOKEN'),
        'author_email' => env('BLOG_MCP_AUTHOR_EMAIL'),
    ],

    /*
    |--------------------------------------------------------------------------
    | Permanent Redirects
    |--------------------------------------------------------------------------
    |
    | Retired blog paths mapped to their replacements, answered with a 301 so
    | links and search engine entries for the old URLs keep working. The
    | interview series was first published under Croatian slugs and tags.
    |
    */

    'redirects' => [
        'senior-backend-intervju-oop-i-php' => 'senior-backend-interview-oop-and-php',
        'senior-backend-intervju-baze-podataka' => 'senior-backend-interview-databases',
        'senior-backend-intervju-rest-i-api' => 'senior-backend-interview-rest-and-api',
        'senior-backend-intervju-arhitektura' => 'senior-backend-interview-architecture',
        'senior-backend-intervju-sigurnost' => 'senior-backend-interview-security',
        'senior-backend-intervju-laravel' => 'senior-backend-interview-laravel',
        'senior-backend-intervju-kada-ne-znas-odgovor' => 'senior-backend-interview-when-you-dont-know-the-answer',
        'senior-backend-intervju-trik-pitanja' => 'senior-backend-interview-trick-questions',
        'tags/intervju' => 'tags/interview',
        'tags/baze-podataka' => 'tags/database',
        'tags/arhitektura' => 'tags/architecture',
        'tags/sigurnost' => 'tags/security',
        'tags/karijera' => 'tags/career',

        // Server series, first published in Croatian through MCP on 16.11.2026.
        'mod-php-fcgi-i-php-fpm-kako-php-uopce-dobije-zahtjev' => 'mod-php-fcgi-and-php-fpm-how-php-gets-the-request',
        'php-fpm-procesi-pm-modovi-i-koliko-postaviti-max-children' => 'php-fpm-processes-pm-modes-and-max-children',
        'apache2-ili-nginx-za-laravel' => 'apache2-or-nginx-for-laravel',
        'memorija-i-opcache-postavke-koje-vrijede-za-svaki-laravel-server' => 'memory-and-opcache-settings-for-every-laravel-server',
        'laravel-reverb-u-produkciji-proces-koji-se-ne-gasi' => 'laravel-reverb-in-production-a-process-that-never-stops',
        'tags/procesi' => 'tags/processes',
        'tags/memorija' => 'tags/memory',
        'tags/optimizacija' => 'tags/optimization',
    ],

];
