<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Full-text index of the blog, kept in step with posts, tags and post_tag by
 * triggers, so every write path (dashboard, MCP tools, tinker) is covered
 * without application code.
 *
 * The row id of the index is the post id. The "tags" column holds the post's
 * tag names separated by spaces.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::statement(<<<'SQL'
            CREATE VIRTUAL TABLE posts_fts USING fts5(
                title, excerpt, body, tags,
                tokenize = 'unicode61 remove_diacritics 2'
            )
        SQL);

        $tagNames = static fn (string $postId): string => <<<SQL
            COALESCE((
                SELECT group_concat(tags.name, ' ')
                FROM tags
                INNER JOIN post_tag ON post_tag.tag_id = tags.id
                WHERE post_tag.post_id = {$postId}
            ), '')
        SQL;

        DB::statement(<<<'SQL'
            CREATE TRIGGER posts_fts_after_insert AFTER INSERT ON posts BEGIN
                INSERT INTO posts_fts (rowid, title, excerpt, body, tags)
                VALUES (new.id, new.title, COALESCE(new.excerpt, ''), new.body, '');
            END
        SQL);

        DB::statement(<<<'SQL'
            CREATE TRIGGER posts_fts_after_update AFTER UPDATE OF title, excerpt, body ON posts BEGIN
                UPDATE posts_fts
                SET title = new.title, excerpt = COALESCE(new.excerpt, ''), body = new.body
                WHERE rowid = new.id;
            END
        SQL);

        DB::statement(<<<'SQL'
            CREATE TRIGGER posts_fts_after_delete AFTER DELETE ON posts BEGIN
                DELETE FROM posts_fts WHERE rowid = old.id;
            END
        SQL);

        DB::statement('CREATE TRIGGER posts_fts_after_tag_attach AFTER INSERT ON post_tag BEGIN '
            .'UPDATE posts_fts SET tags = '.$tagNames('new.post_id').' WHERE rowid = new.post_id; END');

        DB::statement('CREATE TRIGGER posts_fts_after_tag_detach AFTER DELETE ON post_tag BEGIN '
            .'UPDATE posts_fts SET tags = '.$tagNames('old.post_id').' WHERE rowid = old.post_id; END');

        DB::statement('CREATE TRIGGER posts_fts_after_tag_rename AFTER UPDATE OF name ON tags BEGIN '
            .'UPDATE posts_fts SET tags = '.$tagNames('posts_fts.rowid')
            .' WHERE rowid IN (SELECT post_id FROM post_tag WHERE tag_id = new.id); END');

        DB::statement('INSERT INTO posts_fts (rowid, title, excerpt, body, tags) '
            .'SELECT posts.id, posts.title, COALESCE(posts.excerpt, \'\'), posts.body, '.$tagNames('posts.id').' FROM posts');
    }

    public function down(): void
    {
        foreach (['after_insert', 'after_update', 'after_delete', 'after_tag_attach', 'after_tag_detach', 'after_tag_rename'] as $trigger) {
            DB::statement("DROP TRIGGER IF EXISTS posts_fts_{$trigger}");
        }

        DB::statement('DROP TABLE IF EXISTS posts_fts');
    }
};
