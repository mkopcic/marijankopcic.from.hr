import { ChevronDown } from 'lucide-react';

interface Position {
    role: string;
    company: string;
    period: string;
    location: string;
    highlights: string[];
}

const POSITIONS: Position[] = [
    {
        role: 'Lead Full-Stack Developer & DevOps Engineer',
        company: 'Mellon Development',
        period: '02/2025 – present',
        location: 'Osijek, Croatia',
        highlights: [
            'Architecture and development of Laravel SaaS platforms: WDR Cloud Platform, FitApp, Housespilot',
            'AI and MCP agents integrated into production applications',
            '15+ Hetzner Linux servers: deployments, CI/CD, backups, Grafana & Prometheus monitoring',
            'Code review, coding standards and technical decisions',
        ],
    },
    {
        role: 'Chief Technology Officer (CTO)',
        company: 'Mellon Development',
        period: '04/2021 – 02/2025',
        location: 'Osijek, Croatia',
        highlights: [
            'Full-stack Laravel development, managing development and delivery',
            'Hybrid cloud, on-premise integration, mail servers and network solutions',
            'Long-term technical strategy',
        ],
    },
    {
        role: 'Backend Developer',
        company: 'Future Vision',
        period: '05/2020 – 01/2021',
        location: 'Osijek, Croatia',
        highlights: ['Laravel / PHP applications and APIs', 'WordPress and WooCommerce with payment integration'],
    },
    {
        role: 'Administrator',
        company: 'Optima Telekom',
        period: '01/2018 – 05/2020',
        location: 'Osijek, Croatia',
        highlights: ['Monitoring and reporting for sales agents', 'Development of internal sales applications'],
    },
    {
        role: 'IT Network & Development',
        company: 'Smart Touch',
        period: '02/2017 – 01/2018',
        location: 'Osijek, Croatia',
        highlights: ['Software and web application development', 'Smart home (Control4) and network administration'],
    },
    {
        role: 'R&D Engineer',
        company: 'Welove-IT GmbH',
        period: '11/2015 – 07/2016',
        location: 'Böblingen, Germany',
        highlights: ['NAS+ platform and network design', 'Project manager for PHP and Android applications'],
    },
    {
        role: 'Linux Analyst / Software Engineer',
        company: 'OG Consultancy Services GmbH',
        period: '07/2015 – 12/2015',
        location: 'Germany',
        highlights: ['Linux engineering, PHP implementation, production application support'],
    },
    {
        role: 'Team Leader → Tech Support → Network Administrator',
        company: 'Optima Telekom / Optima Direct',
        period: '03/2009 – 08/2015',
        location: 'Buje, Croatia',
        highlights: [
            'Led an ISP call centre team: training, interviewing and hiring',
            'Network administration for 110+ workstations and Avaya telephony',
            'Technical support for business and VIP customers',
        ],
    },
];

/**
 * Roles shown open; the older ones sit under "Earlier roles" (a native
 * <details>, so they stay in the HTML for crawlers and work without JS).
 */
const RECENT_POSITION_COUNT = 4;

function PositionItem({ position }: { position: Position }) {
    return (
        <li className="relative pl-10 pb-12 last:pb-0">
            <span
                aria-hidden
                className="absolute -left-[7px] top-1.5 size-3.5 rounded-full border-2 border-[#06b77f] bg-[#06122d]"
            />
            <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-1 md:gap-6">
                <h3 className="font-['Manrope'] text-xl font-bold text-[#dee5ff]">
                    {position.role}
                    <span className="text-[#06b77f]"> · {position.company}</span>
                </h3>
                <span className="shrink-0 font-mono text-sm text-[#91aaeb]">{position.period}</span>
            </div>
            <p className="mt-1 text-sm text-[#5b74b1]">{position.location}</p>
            <ul className="mt-4 space-y-1.5 text-[#91aaeb] leading-relaxed">
                {position.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-3">
                        <span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-[#2b4680]" />
                        {highlight}
                    </li>
                ))}
            </ul>
        </li>
    );
}

export default function ExperienceSection() {
    const recentPositions = POSITIONS.slice(0, RECENT_POSITION_COUNT);
    const earlierPositions = POSITIONS.slice(RECENT_POSITION_COUNT);

    return (
        <section className="py-32 bg-[#06122d]" id="experience">
            <div className="max-w-5xl mx-auto px-8">
                <h2 className="font-['Manrope'] text-4xl font-bold mb-16 text-[#dee5ff]">Experience</h2>
                <ol className="relative border-l border-[#2b4680]/40">
                    {recentPositions.map((position) => (
                        <PositionItem key={`${position.company}-${position.period}`} position={position} />
                    ))}
                </ol>
                {earlierPositions.length > 0 && (
                    <details className="group mt-12">
                        <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-lg border border-[#2b4680]/50 px-5 py-2.5 font-semibold text-[#dee5ff] transition-colors hover:border-[#06b77f]/60 hover:text-[#06b77f] [&::-webkit-details-marker]:hidden">
                            <ChevronDown size={18} className="transition-transform group-open:rotate-180" />
                            <span className="group-open:hidden">Earlier roles ({earlierPositions.length})</span>
                            <span className="hidden group-open:inline">Hide earlier roles</span>
                        </summary>
                        <ol className="relative mt-12 border-l border-[#2b4680]/40">
                            {earlierPositions.map((position) => (
                                <PositionItem key={`${position.company}-${position.period}`} position={position} />
                            ))}
                        </ol>
                    </details>
                )}
            </div>
        </section>
    );
}
