import { Code2, Database, Server, Shield, Network, Palette } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Competency {
    title: string;
    description: string;
    tags: string[];
    icon: LucideIcon;
    isFeatured?: boolean;
    isAdditional?: boolean;
}

/**
 * The first two (isFeatured) are the core of the profile and get large cards;
 * the rest sit in a row of compact cards under them.
 */
const COMPETENCIES: Competency[] = [
    {
        title: 'Backend Architecture',
        description:
            'Laravel and PHP systems built to stay changeable: SaaS platforms, APIs and modular domains, plus careful modernization of legacy codebases without putting production at risk.',
        tags: ['Laravel', 'PHP 8.4', 'REST APIs', 'SOLID', 'DDD', 'Pest', 'Legacy modernization'],
        icon: Code2,
        isFeatured: true,
    },
    {
        title: 'Production Engineering',
        description:
            'I run what I build: Linux servers, Nginx and PHP-FPM tuning, cloud and bare-metal hosting, observability, backups and recovery.',
        tags: ['Linux', 'Nginx', 'PHP-FPM', 'Hetzner', 'Proxmox', 'Grafana', 'Prometheus'],
        icon: Server,
        isFeatured: true,
    },
    {
        title: 'Data & Distributed Systems',
        description:
            'Data models and background processing that hold up under load: queues and workers, transactions, locking, idempotent jobs, caching and third-party integrations.',
        tags: ['PostgreSQL', 'MySQL', 'Redis', 'Queues', 'Webhooks', 'OAuth'],
        icon: Database,
    },
    {
        title: 'DevOps & Security',
        description:
            'Repeatable delivery and hardened environments: CI/CD pipelines, containers, network isolation and OWASP-driven security practices in production.',
        tags: ['GitHub Actions', 'Docker', 'LXC / KVM', 'Forge', 'OWASP', 'Hardening', 'WireGuard'],
        icon: Shield,
    },
    {
        title: 'System Architecture',
        description:
            'Platforms that connect: multi-tenancy, role-based access, external services, IoT devices and AI/MCP features wired into real products.',
        tags: ['Multi-tenancy', 'RBAC', 'Integrations', 'IoT', 'MCP', 'LLM'],
        icon: Network,
    },
    {
        title: 'Product Interfaces',
        description:
            'When the product needs it, I deliver the front end too: React and Inertia SPAs, Livewire and Tailwind interfaces, and NativePHP mobile apps.',
        tags: ['React 19', 'TypeScript', 'Inertia', 'Livewire', 'Tailwind', 'NativePHP'],
        icon: Palette,
        isAdditional: true,
    },
];

function CompetencyCard({ competency }: { competency: Competency }) {
    const Icon = competency.icon;
    const isFeatured = competency.isFeatured === true;

    return (
        <article
            className={cn(
                'flex flex-col gap-6 rounded-2xl border transition-all',
                isFeatured
                    ? 'border-[#06b77f]/20 bg-[#05183c] p-10 hover:border-[#06b77f]/40'
                    : 'border-[#2b4680]/10 bg-[#05183c]/70 p-6 hover:border-[#06b77f]/30',
            )}
        >
            <div className="flex items-start justify-between">
                <Icon className={cn(isFeatured ? 'h-10 w-10 text-[#06b77f]' : 'h-7 w-7 text-[#bdc2ff]')} />
                {competency.isAdditional && (
                    <span className="text-xs font-bold uppercase tracking-widest text-[#91aaeb]">Additional</span>
                )}
            </div>
            <div className="flex flex-1 flex-col">
                <h3
                    className={cn(
                        "font-['Manrope'] font-bold text-[#dee5ff] mb-3",
                        isFeatured ? 'text-3xl' : 'text-lg',
                    )}
                >
                    {competency.title}
                </h3>
                <p className={cn('text-[#91aaeb] leading-relaxed mb-5 flex-1', isFeatured ? 'text-base' : 'text-sm')}>
                    {competency.description}
                </p>
                <ul className="flex flex-wrap gap-2">
                    {competency.tags.map((tag) => (
                        <li key={tag} className="px-3 py-1 bg-[#031d4b] rounded-lg text-xs font-medium text-[#dee5ff]">
                            {tag}
                        </li>
                    ))}
                </ul>
            </div>
        </article>
    );
}

export default function TechStackBento() {
    const featured = COMPETENCIES.filter((competency) => competency.isFeatured);
    const others = COMPETENCIES.filter((competency) => !competency.isFeatured);

    return (
        <section className="py-32 bg-[#06122d]" id="skills">
            <div className="max-w-7xl mx-auto px-8">
                <h2 className="font-['Manrope'] text-4xl font-bold mb-6 text-[#dee5ff]">Core Competencies</h2>
                <p className="max-w-3xl text-lg text-[#91aaeb] leading-relaxed mb-16">
                    Application, data, runtime, infrastructure, deployment and monitoring.
                </p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {featured.map((competency) => (
                        <CompetencyCard key={competency.title} competency={competency} />
                    ))}
                </div>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {others.map((competency) => (
                        <CompetencyCard key={competency.title} competency={competency} />
                    ))}
                </div>
            </div>
        </section>
    );
}
