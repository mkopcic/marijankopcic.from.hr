import { ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface Project {
    label: string;
    title: string;
    description: string;
    tags: string[];
    url: string;
    image: string;
    imageAlt: string;
    /** What I did on the project. Featured projects only. */
    role?: string;
    /** The hard part of the project. Featured projects only. */
    challenge?: string;
}

/**
 * Large, alternating blocks with role and challenge. Facts come from the CV
 * (docs/CV_Marijan_Kopcic_2026_EN.pdf), not from guesses.
 */
const FEATURED_PROJECTS: Project[] = [
    {
        label: 'SaaS Platform',
        title: 'WDR Cloud Platform',
        description:
            'Bike leasing platform covering the full leasing lifecycle: fleet management, document archive, and digital contract signing. Built with Laravel, Livewire, and multi-tenant architecture.',
        tags: ['Laravel', 'Livewire', 'Multi-Tenant'],
        url: 'https://willdienstrad.app/',
        image: '/images/projects/wdr.jpg',
        imageAlt: 'WDR Cloud Platform - Bike Leasing SaaS',
        role: 'Architecture, development and maintenance of the whole platform, plus CI/CD, monitoring and the production infrastructure in the EU.',
        challenge:
            "Integrating with the client's existing systems, the leasing company and insurance partners, and passing the client's enterprise security and privacy assessment.",
    },
    {
        label: 'Multi-Tenant SaaS',
        title: 'FitApp SAAS',
        description:
            'Multi-tenant fitness tracking platform with subdomain architecture. Features workout planning, nutrition tracking, and client management for fitness professionals. Complex RBAC with real-time updates.',
        tags: ['Laravel', 'Alpine.js', 'PostgreSQL'],
        url: 'https://fitapp.cloud/',
        image: '/images/projects/fitapp.jpg',
        imageAlt: 'FitApp Cloud - Multi-tenant Fitness Management SaaS',
        role: 'Architecture and development: subdomain tenancy, background jobs, event-driven workflows and API integrations.',
        challenge:
            "Keeping every client's data isolated behind complex role-based access, while e-invoicing, online payments and QR-code login are added to a live platform.",
    },
    {
        label: 'Smart Home Platform',
        title: 'Housespilot',
        description:
            'Multi-tenant smart home automation platform powered by headless Home Assistant. Controls lighting, HVAC, blinds, security, and irrigation — all from a single app. Designed for both new builds and existing homes with mobile support.',
        tags: ['Laravel', 'Home Assistant', 'Multi-Tenant'],
        url: 'https://housespilot.com/',
        image: '/images/projects/housespilot.jpg',
        imageAlt: 'Housespilot - Smart Home Automation Platform',
        role: 'Platform design and the API between the application, edge devices and automation services, including an MCP notification server on Home Assistant and MQTT.',
        challenge: 'Security, availability and remote access for production IoT installations, in new builds and in retrofits.',
    },
];

/**
 * Smaller cards shown in two columns under the featured projects.
 */
const MORE_PROJECTS: Project[] = [
    {
        label: 'Invoicing SaaS',
        title: 'Moji Računi',
        description:
            'Invoicing and bookkeeping for Croatian flat-rate sole traders: invoices with PDF and email delivery, quotes, customer records and an automatic revenue ledger. B2B e-invoices are sent and received through FINA.',
        tags: ['Laravel', 'Livewire', 'FINA e-Invoice'],
        url: 'https://app.md-solutions.hr/',
        image: '/images/projects/moji-racuni.jpg',
        imageAlt: 'Moji Računi - Invoicing for Croatian flat-rate sole traders',
    },
    {
        label: 'Workshop Management',
        title: 'Vulko radionica',
        description:
            'Cloud app for tyre shops. Appointments are sized to the real service duration and assigned to lifts and work bays. It also handles tyre storage, signed work orders and before/after measurements, and works on office desktops and on phones in the workshop.',
        tags: ['Laravel', 'PWA', 'RBAC'],
        url: 'https://gume.md-solutions.hr/',
        image: '/images/projects/vulko-radionica.jpg',
        imageAlt: 'Vulko radionica - Scheduling and tyre storage for tyre shops',
    },
];

function projectNumber(index: number): string {
    return String(index + 1).padStart(2, '0');
}

function ProjectTags({ tags, className }: { tags: string[]; className?: string }) {
    return (
        <div className={cn('flex flex-wrap gap-2', className)}>
            {tags.map((tag) => (
                <Badge key={tag} variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                    {tag}
                </Badge>
            ))}
        </div>
    );
}

function VisitLink({ url }: { url: string }) {
    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-[#2b4680]/50 px-5 py-2.5 font-semibold text-[#dee5ff] transition-all hover:gap-3 hover:border-[#06b77f]/60 hover:text-[#06b77f]"
        >
            Visit Live Site <ArrowUpRight size={18} />
        </a>
    );
}

function FeaturedProject({ project, index }: { project: Project; index: number }) {
    const isReversed = index % 2 === 1;

    return (
        <article className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div
                className={cn(
                    'lg:col-span-7 rounded-2xl overflow-hidden shadow-2xl bg-[#00225a] group',
                    isReversed && 'lg:order-2',
                )}
            >
                <img
                    src={project.image}
                    alt={project.imageAlt}
                    className="w-full aspect-video object-cover object-top motion-safe:group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                />
            </div>
            <div className={cn('lg:col-span-5 space-y-6', isReversed && 'lg:order-1')}>
                <span className="text-[#06b77f] font-mono text-sm tracking-widest uppercase">
                    {projectNumber(index)} / {project.label}
                </span>
                <h3 className="font-['Manrope'] text-3xl font-bold text-[#dee5ff]">{project.title}</h3>
                <p className="text-[#91aaeb] leading-relaxed">{project.description}</p>
                {(project.role || project.challenge) && (
                    <dl className="space-y-3 border-l-2 border-[#06b77f]/40 pl-4 text-sm leading-relaxed">
                        {project.role && (
                            <div>
                                <dt className="font-semibold text-[#dee5ff]">My role</dt>
                                <dd className="text-[#91aaeb]">{project.role}</dd>
                            </div>
                        )}
                        {project.challenge && (
                            <div>
                                <dt className="font-semibold text-[#dee5ff]">Challenge</dt>
                                <dd className="text-[#91aaeb]">{project.challenge}</dd>
                            </div>
                        )}
                    </dl>
                )}
                <ProjectTags tags={project.tags} />
                <VisitLink url={project.url} />
            </div>
        </article>
    );
}

function CompactProject({ project, index }: { project: Project; index: number }) {
    return (
        <article className="flex flex-col overflow-hidden rounded-2xl border border-[#2b4680]/20 bg-[#05183c]">
            <div className="overflow-hidden bg-[#00225a] group">
                <img
                    src={project.image}
                    alt={project.imageAlt}
                    className="w-full aspect-video object-cover object-top motion-safe:group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                />
            </div>
            <div className="flex flex-1 flex-col gap-4 p-8">
                <span className="text-[#06b77f] font-mono text-xs tracking-widest uppercase">
                    {projectNumber(index)} / {project.label}
                </span>
                <h3 className="font-['Manrope'] text-2xl font-bold text-[#dee5ff]">{project.title}</h3>
                <p className="flex-1 text-sm text-[#91aaeb] leading-relaxed">{project.description}</p>
                <ProjectTags tags={project.tags} />
                <div>
                    <VisitLink url={project.url} />
                </div>
            </div>
        </article>
    );
}

export default function FeaturedProjects() {
    return (
        <section className="py-32 overflow-hidden" id="work">
            <div className="max-w-7xl mx-auto px-8">
                <div className="flex flex-col md:flex-row justify-between items-baseline mb-24 gap-4">
                    <h2 className="font-['Manrope'] text-5xl font-bold text-[#dee5ff]">Selected Projects</h2>
                    <p className="text-[#91aaeb] max-w-sm">Applications I built and run in production.</p>
                </div>
                <div className="space-y-32">
                    {FEATURED_PROJECTS.map((project, index) => (
                        <FeaturedProject key={project.title} project={project} index={index} />
                    ))}
                </div>
                <div className="mt-32 grid grid-cols-1 gap-8 md:grid-cols-2">
                    {MORE_PROJECTS.map((project, index) => (
                        <CompactProject key={project.title} project={project} index={FEATURED_PROJECTS.length + index} />
                    ))}
                </div>
            </div>
        </section>
    );
}
