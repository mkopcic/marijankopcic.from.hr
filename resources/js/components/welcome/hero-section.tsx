import { ArrowRight, FolderOpen, Code2, Database, Cpu, Server, Rocket, Activity, FileDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export interface CvDownload {
    variant: string;
    language: string;
    url: string;
}

/**
 * The CVs grouped by variant (Full-stack, Infrastructure & DevOps), keeping
 * the order the server sent them in.
 */
export function groupCvsByVariant(cvDownloads: CvDownload[]): Array<{ variant: string; files: CvDownload[] }> {
    const groups: Array<{ variant: string; files: CvDownload[] }> = [];

    for (const cv of cvDownloads) {
        const group = groups.find((candidate) => candidate.variant === cv.variant);

        if (group) {
            group.files.push(cv);
        } else {
            groups.push({ variant: cv.variant, files: [cv] });
        }
    }

    return groups;
}

const OWNERSHIP_CHAIN = [
    { name: 'Application', detail: 'Laravel architecture & APIs', icon: Code2 },
    { name: 'Data', detail: 'Models, queues, caching', icon: Database },
    { name: 'Runtime', detail: 'PHP-FPM, Nginx, Linux', icon: Cpu },
    { name: 'Infrastructure', detail: 'Cloud, VPS, bare metal', icon: Server },
    { name: 'Deployment', detail: 'CI/CD, zero downtime', icon: Rocket },
    { name: 'Monitoring', detail: 'Alerts, backups, recovery', icon: Activity },
];

export default function HeroSection({ cvDownloads }: { cvDownloads: CvDownload[] }) {
    const [primaryCv, ...otherCvs] = cvDownloads;
    const otherCvGroups = groupCvsByVariant(otherCvs);

    return (
        <section className="relative flex items-center overflow-hidden pt-32 pb-20 lg:min-h-[85vh] lg:pt-24 lg:pb-16">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#2f3aa3]/10 via-transparent to-[#00452d]/5 pointer-events-none"></div>
            <div className="max-w-7xl mx-auto px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
                <div className="lg:col-span-8 space-y-8">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#05183c] border border-[#2b4680]/20 text-[#06b77f] text-xs font-bold tracking-widest uppercase">
                        <span className="w-2 h-2 rounded-full bg-[#06b77f] motion-safe:animate-pulse"></span>
                        Open to Senior Roles &amp; Projects
                    </div>
                    <h1 className="font-['Manrope'] font-extrabold tracking-tighter text-[#dee5ff]">
                        <span className="block text-6xl md:text-8xl leading-[0.9]">Marijan Kopčić</span>{' '}
                        <span className="mt-6 block text-3xl md:text-5xl leading-tight text-[#acb3ff]">
                            Senior Laravel &amp; Full-Stack Engineer
                        </span>{' '}
                        <span className="mt-3 block text-lg md:text-2xl font-bold tracking-tight text-[#06b77f]">
                            Production Engineering &amp; DevOps
                        </span>
                    </h1>
                    <p className="max-w-xl text-lg md:text-xl text-[#91aaeb] leading-relaxed">
                        I design, ship, and operate production{' '}
                        <span className="text-[#dee5ff] font-semibold">Laravel systems</span>, from application
                        architecture and data to deployment, security, and infrastructure. 15+ years in IT and 10+ in
                        software development, on new products and legacy systems alike.
                    </p>
                    <div className="space-y-4 pt-4">
                        <div className="flex flex-wrap gap-3">
                            <Button
                                asChild
                                className="bg-[#06b77f] text-[#001a12] px-6 py-2.5 rounded-lg font-semibold text-base shadow-lg shadow-[#06b77f]/20 hover:bg-[#05a36f] motion-safe:hover:scale-105 transition-all h-auto"
                            >
                                <a href="#contact">
                                    <ArrowRight className="mr-2" size={18} />
                                    Get in Touch
                                </a>
                            </Button>
                            {primaryCv && (
                                <Button
                                    asChild
                                    variant="outline"
                                    className="border border-[#5b74b1]/30 bg-transparent text-[#dee5ff] px-6 py-2.5 rounded-lg font-semibold text-base hover:bg-[#05183c] hover:text-[#dee5ff] hover:border-[#06b77f]/40 transition-all h-auto"
                                >
                                    <a href={primaryCv.url} target="_blank" rel="noopener">
                                        <FileDown className="mr-2" size={18} />
                                        Download CV
                                    </a>
                                </Button>
                            )}
                            <Button
                                asChild
                                variant="outline"
                                className="border border-[#5b74b1]/30 bg-transparent text-[#dee5ff] px-6 py-2.5 rounded-lg font-semibold text-base hover:bg-[#05183c] hover:text-[#dee5ff] hover:border-[#06b77f]/40 transition-all h-auto"
                            >
                                <a href="#work">
                                    <FolderOpen className="mr-2" size={18} />
                                    View Projects
                                </a>
                            </Button>
                        </div>
                        {primaryCv && otherCvGroups.length > 0 && (
                            <p className="text-sm text-[#91aaeb]">
                                {otherCvGroups.map((group, groupIndex) => (
                                    <span key={group.variant}>
                                        {groupIndex > 0 && ' · '}
                                        {group.variant === primaryCv.variant ? 'CV also in ' : `${group.variant} CV: `}
                                        {group.files.map((cv, index) => (
                                            <span key={cv.url}>
                                                {index > 0 && ', '}
                                                <a
                                                    href={cv.url}
                                                    target="_blank"
                                                    rel="noopener"
                                                    className="text-[#bdc2ff] underline decoration-[#bdc2ff]/30 underline-offset-4 transition-colors hover:text-[#06b77f] hover:decoration-[#06b77f]/50"
                                                >
                                                    {cv.language}
                                                </a>
                                            </span>
                                        ))}
                                    </span>
                                ))}
                            </p>
                        )}
                    </div>
                </div>
                <div className="lg:col-span-4 flex flex-col justify-end lg:pb-12">
                    <Card className="gap-5 border-[#2b4680]/30 bg-[#06122d]/80 text-[#dee5ff] shadow-2xl shadow-black/40 backdrop-blur">
                        <CardHeader>
                            <CardTitle className="font-['Manrope'] text-lg tracking-tight">What I cover</CardTitle>
                            <CardDescription className="text-[#91aaeb]">From code to production monitoring.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ol className="relative grid grid-cols-1 gap-x-4 sm:grid-cols-2 lg:block">
                                <span aria-hidden className="hidden lg:block absolute left-[17px] top-5 bottom-5 w-px bg-gradient-to-b from-[#06b77f]/60 via-[#2b4680]/50 to-[#acb3ff]/60" />
                                {OWNERSHIP_CHAIN.map((layer) => {
                                    const Icon = layer.icon;

                                    return (
                                        <li key={layer.name} className="relative flex items-center gap-4 py-2">
                                            <span className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#2b4680]/40 bg-[#05183c] text-[#06b77f]">
                                                <Icon size={16} />
                                            </span>
                                            <div className="min-w-0">
                                                <div className="font-['Manrope'] text-sm font-bold leading-tight">{layer.name}</div>
                                                <div className="text-xs text-[#91aaeb]">{layer.detail}</div>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>
    );
}
