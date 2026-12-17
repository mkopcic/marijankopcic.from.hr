<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Post;
use Artesaos\SEOTools\Facades\OpenGraph;
use Artesaos\SEOTools\Facades\SEOMeta;
use Artesaos\SEOTools\Facades\TwitterCard;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Fortify\Features;
use Spatie\Honeypot\Honeypot;
use Spatie\SchemaOrg\Schema;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class WelcomeController extends Controller
{
    /**
     * Files under the project's docs/ directory offered for download.
     *
     * Two versions of the CV, each in English and Croatian: the full-stack
     * one (the page's default) and one focused on infrastructure and DevOps.
     * The first entry is the one behind the "Download CV" button.
     *
     * @var array<string, array{name: string, type: string, variant: string, language: string}>
     */
    private const DOCUMENTS = [
        'CV_Marijan_Kopcic_2026_EN.pdf' => ['name' => 'CV — Marijan Kopčić (EN)', 'type' => 'PDF', 'variant' => 'Full-stack', 'language' => 'English'],
        'CV_Marijan_Kopcic_2026.pdf' => ['name' => 'CV — Marijan Kopčić (HR)', 'type' => 'PDF', 'variant' => 'Full-stack', 'language' => 'Hrvatski'],
        'CV_Marijan_Kopcic_2026_EN_Infra.pdf' => ['name' => 'CV — Marijan Kopčić, Infrastructure & DevOps (EN)', 'type' => 'PDF', 'variant' => 'Infrastructure & DevOps', 'language' => 'English'],
        'CV_Marijan_Kopcic_2026_Infra.pdf' => ['name' => 'CV — Marijan Kopčić, Infrastructure & DevOps (HR)', 'type' => 'PDF', 'variant' => 'Infrastructure & DevOps', 'language' => 'Hrvatski'],
    ];

    public function __construct(private readonly Honeypot $honeypot) {}

    public function index(): Response
    {
        $siteName = 'Marijan Kopčić';
        $seoTitle = 'Marijan Kopčić | Senior Laravel & Full-Stack Engineer, DevOps';
        $seoDescription = 'Senior Laravel & full-stack engineer, 15+ years in IT and 10+ in software development. '
            .'Architecture, DevOps, security and infrastructure. Open to remote work.';
        $seoUrl = config('app.url');
        $personId = rtrim((string) $seoUrl, '/').'/#person';
        $websiteId = rtrim((string) $seoUrl, '/').'/#website';

        $websiteSchema = Schema::webSite()
            ->setProperty('@id', $websiteId)
            ->name($siteName)
            ->url($seoUrl)
            ->publisher(['@id' => $personId]);

        $personSchema = Schema::person()
            ->setProperty('@id', $personId)
            ->name('Marijan Kopčić')
            ->jobTitle('Senior Laravel & Full-Stack Engineer')
            ->url($seoUrl)
            ->image($seoUrl.'/images/marijan-kopcic.jpg')
            ->knowsAbout([
                'Laravel', 'PHP', 'Backend Architecture', 'PostgreSQL', 'MySQL', 'Redis', 'Queues',
                'Production Engineering', 'Linux', 'Nginx', 'DevOps', 'CI/CD', 'Docker', 'Security',
                'Legacy Modernization', 'Multi-tenancy', 'AI/MCP',
            ])
            ->description(
                'Senior Laravel & full-stack engineer with 15+ years in IT and 10+ in software development, designing, shipping and operating '
                .'production systems, from application architecture and data to deployment, security and infrastructure.'
            )
            ->sameAs(array_values(array_filter(config('seo.social'))));

        $profilePageSchema = Schema::profilePage()
            ->name($seoTitle)
            ->url($seoUrl)
            ->isPartOf(['@id' => $websiteId])
            ->mainEntity($personSchema);

        SEOMeta::setTitle($seoTitle, false)
            ->setDescription($seoDescription)
            ->setCanonical($seoUrl);

        OpenGraph::setTitle($seoTitle)
            ->setSiteName($siteName)
            ->setDescription($seoDescription)
            ->setUrl($seoUrl)
            ->addProperty('type', 'website')
            ->addImage($seoUrl.'/og-image.jpg');

        TwitterCard::setTitle($seoTitle)
            ->setDescription($seoDescription)
            ->setType('summary_large_image')
            ->addValue('image', $seoUrl.'/og-image.jpg');

        $websiteArray = $websiteSchema->toArray();
        unset($websiteArray['@context']);

        $profilePageArray = $profilePageSchema->toArray();
        unset($profilePageArray['@context']);

        return Inertia::render('welcome', [
            'canRegister' => Features::enabled(Features::registration()),
            'honeypot' => $this->honeypot->toArray(),
            'latestPosts' => $this->latestPosts(),
            'cvDownloads' => $this->cvDownloads(),
            'seo' => [
                'title' => $seoTitle,
                'description' => $seoDescription,
                'url' => $seoUrl,
            ],
            'schemaJson' => json_encode([
                '@context' => 'https://schema.org',
                '@graph' => [$websiteArray, $profilePageArray],
            ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE),
        ]);
    }

    /**
     * The newest blog posts, linked from the portfolio to the blog host.
     *
     * @return array<int, array{title: string, excerpt: ?string, url: string, publishedAt: ?string}>
     */
    protected function latestPosts(): array
    {
        return Post::query()
            ->latest()
            ->limit(3)
            ->get(['title', 'slug', 'excerpt', 'created_at'])
            ->map(fn (Post $post): array => [
                'title' => $post->title,
                'excerpt' => $post->excerpt,
                'url' => 'https://'.config('blog.domain').'/'.$post->slug,
                'publishedAt' => $post->created_at?->toIso8601String(),
            ])
            ->all();
    }

    /**
     * The CV files offered on the page, in the order of DOCUMENTS.
     *
     * @return array<int, array{variant: string, language: string, url: string}>
     */
    protected function cvDownloads(): array
    {
        return collect(self::DOCUMENTS)
            ->map(fn (array $document, string $file): array => [
                'variant' => $document['variant'],
                'language' => $document['language'],
                'url' => route('docs.document', $file, absolute: false),
            ])
            ->values()
            ->all();
    }

    public function document(string $document): BinaryFileResponse
    {
        abort_unless(array_key_exists($document, self::DOCUMENTS), 404);

        return response()->file(base_path('docs/'.$document));
    }
}
