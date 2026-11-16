<?php

namespace App\Actions\Posts;

use GdImage;
use Illuminate\Support\Facades\Storage;
use InvalidArgumentException;

/**
 * Draws a 1200×630 blog cover in the same style as the hand-made covers:
 * dark navy gradient, 40px grid, green accent bar and glow, one large
 * keyword and the "Marijan Kopčić/blog" signature.
 */
class GeneratePostCover
{
    public const WIDTH = 1200;

    public const HEIGHT = 630;

    public const MAX_LABEL_LENGTH = 24;

    private const MARGIN_LEFT = 92;

    /**
     * Letter spacing of the keyword, as a fraction of the font size.
     */
    private const LABEL_TRACKING = -0.027;

    private const MAX_LABEL_WIDTH = 1000;

    private const LABEL_FONT_SIZE = 112;

    private const SIGNATURE_FONT_SIZE = 20;

    /**
     * Render the cover for the given label and store it on the public disk.
     *
     * @return string The stored path, relative to the public disk.
     */
    public function handle(string $label, string $slug): string
    {
        $label = trim($label);

        if ($label === '' || mb_strlen($label) > self::MAX_LABEL_LENGTH) {
            throw new InvalidArgumentException('The cover label must be between 1 and '.self::MAX_LABEL_LENGTH.' characters.');
        }

        $path = "posts/covers/{$slug}.png";

        Storage::disk('public')->put($path, $this->render($label));

        return $path;
    }

    /**
     * Render the cover and return the PNG bytes.
     */
    public function render(string $label): string
    {
        $image = imagecreatetruecolor(self::WIDTH, self::HEIGHT);

        $this->drawBackground($image);
        $this->drawLabel($image, $label);
        $this->drawSignature($image);

        ob_start();
        imagepng($image, null, 9);

        return (string) ob_get_clean();
    }

    /**
     * Paint the navy gradient, the green glow, the grid and the accent bar.
     */
    private function drawBackground(GdImage $image): void
    {
        $corners = [
            'topLeft' => [6, 14, 37],
            'topRight' => [9, 21, 54],
            'bottomLeft' => [8, 18, 47],
            'bottomRight' => [10, 26, 60],
        ];
        $glow = [6, 58, 68];
        $glowCenter = [1050, 600];

        for ($y = 0; $y < self::HEIGHT; $y++) {
            $v = $y / (self::HEIGHT - 1);

            for ($x = 0; $x < self::WIDTH; $x++) {
                $u = $x / (self::WIDTH - 1);
                $distance = hypot($x - $glowCenter[0], $y - $glowCenter[1]);
                $glowStrength = max(0, min(1, (425 - $distance) / 250));
                $isGridLine = ($x > 0 && $x % 40 === 0) || ($y > 0 && $y % 40 === 0);

                $rgb = [];

                foreach ([0, 1, 2] as $channel) {
                    $top = $corners['topLeft'][$channel] + ($corners['topRight'][$channel] - $corners['topLeft'][$channel]) * $u;
                    $bottom = $corners['bottomLeft'][$channel] + ($corners['bottomRight'][$channel] - $corners['bottomLeft'][$channel]) * $u;
                    $base = $top + ($bottom - $top) * $v;
                    $value = $base + ($glow[$channel] - $base) * $glowStrength;

                    if ($isGridLine) {
                        $value += [2, 3, 6][$channel];
                    }

                    $rgb[] = (int) round(min(255, $value));
                }

                imagesetpixel($image, $x, $y, ($rgb[0] << 16) | ($rgb[1] << 8) | $rgb[2]);
            }
        }

        imagefilledrectangle($image, 0, 0, 9, self::HEIGHT - 1, 0x06B77F);
    }

    /**
     * Draw the keyword, shrinking it until it fits the available width.
     */
    private function drawLabel(GdImage $image, string $label): void
    {
        $font = $this->font('Inter_700Bold.ttf');
        $size = self::LABEL_FONT_SIZE;

        while ($size > 40 && $this->trackedWidth($font, $size, $label) > self::MAX_LABEL_WIDTH) {
            $size -= 4;
        }

        $tracking = $size * self::LABEL_TRACKING;
        $characters = mb_str_split($label);

        foreach ($characters as $index => $character) {
            $prefix = implode('', array_slice($characters, 0, $index));
            $x = self::MARGIN_LEFT + $this->advance($font, $size, $prefix) + $index * $tracking;

            imagettftext($image, $size, 0, (int) round($x), 351, 0xDEE5FF, $font, $this->encode($character));
        }
    }

    /**
     * Measure the label width including the negative letter spacing.
     */
    private function trackedWidth(string $font, float $size, string $text): float
    {
        return $this->textWidth($font, $size, $text) + (mb_strlen($text) - 1) * $size * self::LABEL_TRACKING;
    }

    /**
     * Measure how far the pen moves after drawing the given text, kerning
     * included, by comparing it with and without a trailing reference glyph.
     */
    private function advance(string $font, float $size, string $text): float
    {
        if ($text === '') {
            return 0;
        }

        $withGlyph = imagettfbbox($size, 0, $font, $this->encode($text.'H'));
        $glyphOnly = imagettfbbox($size, 0, $font, 'H');

        return $withGlyph[2] - $glyphOnly[2];
    }

    /**
     * Draw the "Marijan Kopčić/blog" signature in the bottom-left corner.
     */
    private function drawSignature(GdImage $image): void
    {
        $font = $this->font('Manrope_600SemiBold.ttf');
        $name = 'Marijan Kopčić';

        imagettftext($image, self::SIGNATURE_FONT_SIZE, 0, 90, 570, 0x91AAEB, $font, $this->encode($name));

        $nameWidth = $this->textWidth($font, self::SIGNATURE_FONT_SIZE, $name);

        imagettftext($image, self::SIGNATURE_FONT_SIZE, 0, 90 + $nameWidth + 2, 570, 0x06B77F, $font, '/blog');
    }

    /**
     * Measure the rendered width of the given text in pixels.
     */
    private function textWidth(string $font, float $size, string $text): int
    {
        $box = imagettfbbox($size, 0, $font, $this->encode($text));

        return (int) ($box[2] - $box[0]);
    }

    /**
     * Turn non-ASCII characters into numeric entities. Some GD builds pass
     * text through a JIS conversion that rejects characters such as "č".
     */
    private function encode(string $text): string
    {
        return mb_encode_numericentity($text, [0x80, 0x10FFFF, 0, 0x1FFFFF], 'UTF-8');
    }

    /**
     * Get the absolute path of a bundled cover font.
     */
    private function font(string $file): string
    {
        return resource_path("fonts/covers/{$file}");
    }
}
