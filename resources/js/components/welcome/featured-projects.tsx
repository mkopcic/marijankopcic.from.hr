import { ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function FeaturedProjects() {
    return (
        <section className="py-32 overflow-hidden" id="work">
            <div className="max-w-7xl mx-auto px-8">
                <div className="flex flex-col md:flex-row justify-between items-baseline mb-24 gap-4">
                    <h2 className="font-['Manrope'] text-5xl font-bold text-[#dee5ff]">Selected Projects</h2>
                    <p className="text-[#91aaeb] max-w-sm">
                        Applications I built and run in production.
                    </p>
                </div>
                <div className="space-y-32">
                    {/* Project 1: WDR Cloud Platform */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        <div className="lg:col-span-7 rounded-2xl overflow-hidden shadow-2xl bg-[#00225a] group">
                            <img
                                src="/images/projects/wdr.jpg"
                                alt="WDR Cloud Platform - Bike Leasing SaaS"
                                className="w-full aspect-video object-cover object-top group-hover:scale-105 transition-transform duration-700"
                                loading="lazy"
                            />
                        </div>
                        <div className="lg:col-span-5 space-y-6">
                            <span className="text-[#06b77f] font-mono text-sm tracking-widest uppercase">
                                01 / SaaS Platform
                            </span>
                            <h3 className="font-['Manrope'] text-3xl font-bold text-[#dee5ff]">WDR Cloud Platform</h3>
                            <p className="text-[#91aaeb] leading-relaxed">
                                Bike leasing platform covering the full leasing lifecycle: fleet management,
                                document archive, and digital contract signing.
                                Built with Laravel, Livewire, and multi-tenant architecture.
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    Laravel
                                </Badge>
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    Livewire
                                </Badge>
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    Multi-Tenant
                                </Badge>
                            </div>
                            <a 
                                href="https://willdienstrad.app/" 
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-lg border border-[#2b4680]/50 px-5 py-2.5 font-semibold text-[#dee5ff] transition-all hover:gap-3 hover:border-[#06b77f]/60 hover:text-[#06b77f]"
                            >
                                Visit Live Site <ArrowUpRight size={18} />
                            </a>
                        </div>
                    </div>

                    {/* Project 2: FitApp SAAS */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        <div className="lg:col-span-5 lg:order-1 order-2 space-y-6 lg:text-right flex flex-col lg:items-end">
                            <span className="text-[#06b77f] font-mono text-sm tracking-widest uppercase">
                                02 / Multi-Tenant SaaS
                            </span>
                            <h3 className="font-['Manrope'] text-3xl font-bold text-[#dee5ff]">FitApp SAAS</h3>
                            <p className="text-[#91aaeb] leading-relaxed max-w-md">
                                Multi-tenant fitness tracking platform with subdomain architecture. 
                                Features workout planning, nutrition tracking, and client management for fitness professionals. 
                                Complex RBAC with real-time updates.
                            </p>
                            <div className="flex flex-wrap gap-2 lg:justify-end">
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    Laravel
                                </Badge>
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    Alpine.js
                                </Badge>
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    PostgreSQL
                                </Badge>
                            </div>
                            <a 
                                href="https://fitapp.cloud/" 
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-lg border border-[#2b4680]/50 px-5 py-2.5 font-semibold text-[#dee5ff] transition-all hover:gap-3 hover:border-[#06b77f]/60 hover:text-[#06b77f]"
                            >
                                Visit Live Site <ArrowUpRight size={18} />
                            </a>
                        </div>
                        <div className="lg:col-span-7 lg:order-2 order-1 rounded-2xl overflow-hidden shadow-2xl bg-[#00225a] group">
                            <img
                                src="/images/projects/fitapp.jpg"
                                alt="FitApp Cloud - Multi-tenant Fitness Management SaaS"
                                className="w-full aspect-video object-cover object-top group-hover:scale-105 transition-transform duration-700"
                                loading="lazy"
                            />
                        </div>
                    </div>

                    {/* Project 3: Housespilot */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        <div className="lg:col-span-7 rounded-2xl overflow-hidden shadow-2xl bg-[#00225a] group">
                            <img
                                src="/images/projects/housespilot.jpg"
                                alt="Housespilot - Smart Home Automation Platform"
                                className="w-full aspect-video object-cover object-top group-hover:scale-105 transition-transform duration-700"
                                loading="lazy"
                            />
                        </div>
                        <div className="lg:col-span-5 space-y-6">
                            <span className="text-[#06b77f] font-mono text-sm tracking-widest uppercase">
                                03 / Smart Home Platform
                            </span>
                            <h3 className="font-['Manrope'] text-3xl font-bold text-[#dee5ff]">Housespilot</h3>
                            <p className="text-[#91aaeb] leading-relaxed">
                                Multi-tenant smart home automation platform powered by headless Home Assistant. 
                                Controls lighting, HVAC, blinds, security, and irrigation — all from a single app. 
                                Designed for both new builds and existing homes with mobile support.
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    Laravel
                                </Badge>
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    Home Assistant
                                </Badge>
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    Multi-Tenant
                                </Badge>
                            </div>
                            <a
                                href="https://housespilot.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-lg border border-[#2b4680]/50 px-5 py-2.5 font-semibold text-[#dee5ff] transition-all hover:gap-3 hover:border-[#06b77f]/60 hover:text-[#06b77f]"
                            >
                                Visit Live Site <ArrowUpRight size={18} />
                            </a>
                        </div>
                    </div>

                    {/* Project 4: Moji Računi */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        <div className="lg:col-span-5 lg:order-1 order-2 space-y-6 lg:text-right flex flex-col lg:items-end">
                            <span className="text-[#06b77f] font-mono text-sm tracking-widest uppercase">
                                04 / Invoicing SaaS
                            </span>
                            <h3 className="font-['Manrope'] text-3xl font-bold text-[#dee5ff]">Moji Računi</h3>
                            <p className="text-[#91aaeb] leading-relaxed max-w-md">
                                Invoicing and bookkeeping for Croatian flat-rate sole traders: invoices with PDF and email
                                delivery, quotes, customer records and an automatic revenue ledger.
                                B2B e-invoices are sent and received through FINA.
                            </p>
                            <div className="flex flex-wrap gap-2 lg:justify-end">
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    Laravel
                                </Badge>
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    Livewire
                                </Badge>
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    FINA e-Invoice
                                </Badge>
                            </div>
                            <a
                                href="https://app.md-solutions.hr/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-lg border border-[#2b4680]/50 px-5 py-2.5 font-semibold text-[#dee5ff] transition-all hover:gap-3 hover:border-[#06b77f]/60 hover:text-[#06b77f]"
                            >
                                Visit Live Site <ArrowUpRight size={18} />
                            </a>
                        </div>
                        <div className="lg:col-span-7 lg:order-2 order-1 rounded-2xl overflow-hidden shadow-2xl bg-[#00225a] group">
                            <img
                                src="/images/projects/moji-racuni.jpg"
                                alt="Moji Računi - Invoicing for Croatian flat-rate sole traders"
                                className="w-full aspect-video object-cover object-top group-hover:scale-105 transition-transform duration-700"
                                loading="lazy"
                            />
                        </div>
                    </div>

                    {/* Project 5: Vulko radionica */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        <div className="lg:col-span-7 rounded-2xl overflow-hidden shadow-2xl bg-[#00225a] group">
                            <img
                                src="/images/projects/vulko-radionica.jpg"
                                alt="Vulko radionica - Scheduling and tyre storage for tyre shops"
                                className="w-full aspect-video object-cover object-top group-hover:scale-105 transition-transform duration-700"
                                loading="lazy"
                            />
                        </div>
                        <div className="lg:col-span-5 space-y-6">
                            <span className="text-[#06b77f] font-mono text-sm tracking-widest uppercase">
                                05 / Workshop Management
                            </span>
                            <h3 className="font-['Manrope'] text-3xl font-bold text-[#dee5ff]">Vulko radionica</h3>
                            <p className="text-[#91aaeb] leading-relaxed">
                                Cloud app for tyre shops. Appointments are sized to the real service duration and assigned
                                to lifts and work bays. It also handles tyre storage, signed work orders and before/after
                                measurements, and works on office desktops and on phones in the workshop.
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    Laravel
                                </Badge>
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    PWA
                                </Badge>
                                <Badge variant="outline" className="bg-[#05183c] px-3 py-1 text-xs border-[#2b4680]/20 text-[#dee5ff]">
                                    RBAC
                                </Badge>
                            </div>
                            <a
                                href="https://gume.md-solutions.hr/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-lg border border-[#2b4680]/50 px-5 py-2.5 font-semibold text-[#dee5ff] transition-all hover:gap-3 hover:border-[#06b77f]/60 hover:text-[#06b77f]"
                            >
                                Visit Live Site <ArrowUpRight size={18} />
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
