import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Briefcase, Code2, Layers, User, Mail, LayoutDashboard, Menu, X, CheckCircle, XCircle, BookOpen, PenSquare } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

import AboutSection from '@/components/welcome/about-section';
import ContactSection from '@/components/welcome/contact-section';
import ExperienceSection from '@/components/welcome/experience-section';
import SocialLinks from '@/components/social-links';
import FeaturedProjects from '@/components/welcome/featured-projects';
import HeroSection from '@/components/welcome/hero-section';
import type { CvDownload } from '@/components/welcome/hero-section';
import LatestPostsSection from '@/components/welcome/latest-posts-section';
import type { LatestPost } from '@/components/welcome/latest-posts-section';
import OpenSourceSection from '@/components/welcome/open-source-section';
import TechStackBento from '@/components/welcome/tech-stack-bento';
import { useActiveSection } from '@/hooks/use-active-section';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import { index as postsIndex } from '@/routes/posts';

interface HoneypotData {
    enabled: boolean;
    nameFieldName: string;
    validFromFieldName: string;
    encryptedValidFrom: string;
}

/**
 * Page sections linked from the navigation, in page order.
 */
const NAV_SECTIONS = [
    { name: 'About', anchor: 'about', icon: User },
    { name: 'Skills', anchor: 'skills', icon: Layers },
    { name: 'Work', anchor: 'work', icon: Briefcase },
    { name: 'Experience', anchor: 'experience', icon: Code2 },
    { name: 'Contact', anchor: 'contact', icon: Mail },
];

/**
 * Every section on the page, in order. Sections without a navigation link
 * are tracked too, so scrolling through them clears the highlight instead
 * of leaving the previous link lit.
 */
const TRACKED_SECTIONS = ['about', 'skills', 'work', 'experience', 'open-source', 'blog', 'contact'];

interface SeoData {
    title: string;
    description: string;
    url: string;
}

export default function Welcome({
    canRegister = true,
    honeypot,
    latestPosts,
    cvDownloads,
    seo,
}: {
    canRegister?: boolean;
    honeypot: HoneypotData;
    latestPosts: LatestPost[];
    cvDownloads: CvDownload[];
    seo: SeoData;
}) {
    const { auth, currentTeam } = usePage().props;
    const { flash } = usePage<{ flash: { success?: string; error?: string } }>().props;
    const dashboardUrl = currentTeam ? dashboard(currentTeam.slug) : '/';
    const postsUrl = currentTeam ? postsIndex(currentTeam.slug) : '/';
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [showFlash, setShowFlash] = useState(false);
    const activeSection = useActiveSection(TRACKED_SECTIONS);
    const mobileMenuButton = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!mobileMenuOpen) {
            return;
        }

        function closeOnEscape(event: KeyboardEvent): void {
            if (event.key === 'Escape') {
                setMobileMenuOpen(false);
                mobileMenuButton.current?.focus();
            }
        }

        window.addEventListener('keydown', closeOnEscape);

        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [mobileMenuOpen]);

    useEffect(() => {
        if (flash?.success || flash?.error) {
            setShowFlash(true);
            const timer = setTimeout(() => setShowFlash(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    return (
        <>
            {showFlash && flash?.success && (
                <div className="fixed top-4 left-1/2 z-[9999] -translate-x-1/2 flex items-center gap-3 rounded-xl border border-[#06b77f]/40 bg-[#05183c] px-6 py-4 text-[#06b77f] shadow-2xl shadow-black/40 motion-safe:animate-in fade-in slide-in-from-top-2 duration-300">
                    <CheckCircle size={20} />
                    <span className="font-medium">{flash.success}</span>
                    <button onClick={() => setShowFlash(false)} className="ml-2 text-[#06b77f]/60 hover:text-[#06b77f]"><X size={16} /></button>
                </div>
            )}
            {showFlash && flash?.error && (
                <div className="fixed top-4 left-1/2 z-[9999] -translate-x-1/2 flex items-center gap-3 rounded-xl border border-red-500/40 bg-[#05183c] px-6 py-4 text-red-400 shadow-2xl shadow-black/40 motion-safe:animate-in fade-in slide-in-from-top-2 duration-300">
                    <XCircle size={20} />
                    <span className="font-medium">{flash.error}</span>
                    <button onClick={() => setShowFlash(false)} className="ml-2 text-red-400/60 hover:text-red-400"><X size={16} /></button>
                </div>
            )}
            {/*
                SEO meta, Open Graph, Twitter and canonical are rendered
                server-side by seotools in resources/views/app.blade.php.
                Repeating them here emitted every tag twice — and, with SSR
                on, a second og:type that contradicted the server's one.
                Only the title stays, so client-side visits update the tab.
            */}
            <Head title={seo.title}>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap"
                    rel="stylesheet"
                />
            </Head>
            <div className="bg-[#060e20] min-h-screen">
                {/* Fixed Navigation with Glassmorphism */}
                <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[10000] focus:rounded-lg focus:bg-[#06b77f] focus:px-4 focus:py-2 focus:font-semibold focus:text-[#001a12]"
                >
                    Skip to content
                </a>
                <header className="site-header fixed top-0 w-full z-50 bg-[#060e20]/70 backdrop-blur-xl shadow-[0_40px_40px_rgba(222,229,255,0.04)]">
                    <nav className="flex justify-between items-center max-w-7xl mx-auto px-8 py-4 font-['Manrope'] tracking-tight text-sm font-medium">
                        <a href="/" className="text-xl font-bold tracking-tighter text-[#dee5ff] hover:text-[#06b77f] transition-colors">
                            Marijan Kopčić
                        </a>

                        {/* Mobile Menu Button */}
                        <button
                            ref={mobileMenuButton}
                            type="button"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="md:hidden text-[#dee5ff] hover:text-[#06b77f] transition-colors"
                            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                            aria-expanded={mobileMenuOpen}
                            aria-controls="mobile-menu"
                        >
                            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                        <div className="hidden md:flex items-center gap-8">
                            {NAV_SECTIONS.map(({ name, anchor, icon: Icon }) => (
                                <a
                                    key={anchor}
                                    href={`#${anchor}`}
                                    aria-current={activeSection === anchor ? 'location' : undefined}
                                    className={cn(
                                        'flex items-center gap-1.5 border-b transition-colors duration-300',
                                        activeSection === anchor
                                            ? 'border-[#bdc2ff]/30 font-semibold text-[#bdc2ff]'
                                            : 'border-transparent text-[#91aaeb] hover:text-[#bdc2ff]',
                                    )}
                                >
                                    <Icon size={16} />
                                    {name}
                                </a>
                            ))}
                            <a className="text-[#91aaeb] hover:text-[#bdc2ff] transition-colors duration-300 flex items-center gap-1.5" href="https://blog.marijankopcic.from.hr">
                                <BookOpen size={16} />
                                Blog
                            </a>
                        </div>
                        <div className="hidden md:flex items-center gap-3">
                            <SocialLinks className="hidden xl:flex mr-2" />
                            {!auth.user && (
                                <a
                                    href="#contact"
                                    className="bg-[#06b77f] text-[#001a12] px-5 py-1.5 rounded-md font-medium text-sm hover:bg-[#05a36f] transition-colors flex items-center gap-1.5"
                                >
                                    Get in Touch
                                    <ArrowRight size={16} />
                                </a>
                            )}
                            {auth.user && (
                                <>
                                    <Link
                                        href={postsUrl}
                                        className="text-[#91aaeb] hover:text-[#bdc2ff] transition-colors duration-300 flex items-center gap-1.5 text-sm font-medium"
                                    >
                                        <PenSquare size={16} />
                                        Posts
                                    </Link>
                                    <Link
                                        href={dashboardUrl}
                                        className="bg-[#06b77f] text-[#001a12] px-5 py-1.5 rounded-md font-medium text-sm hover:bg-[#05a36f] motion-safe:hover:scale-105 duration-200 ease-in-out transition-all flex items-center gap-1.5"
                                    >
                                        <LayoutDashboard size={16} />
                                        Dashboard
                                    </Link>
                                </>
                            )}
                        </div>
                    </nav>

                    {/* Mobile Menu */}
                    {mobileMenuOpen && (
                        <div id="mobile-menu" className="md:hidden bg-[#05183c] border-t border-[#2b4680]/20">
                            <div className="max-w-7xl mx-auto px-8 py-6 space-y-4">
                                {NAV_SECTIONS.map(({ name, anchor, icon: Icon }) => (
                                    <a
                                        key={anchor}
                                        href={`#${anchor}`}
                                        onClick={() => setMobileMenuOpen(false)}
                                        aria-current={activeSection === anchor ? 'location' : undefined}
                                        className={cn(
                                            'flex items-center gap-3 py-3 border-b border-[#2b4680]/20',
                                            activeSection === anchor
                                                ? 'font-semibold text-[#bdc2ff]'
                                                : 'text-[#91aaeb] hover:text-[#bdc2ff]',
                                        )}
                                    >
                                        <Icon size={20} />
                                        {name}
                                    </a>
                                ))}
                                <a
                                    href="https://blog.marijankopcic.from.hr"
                                    className="flex items-center gap-3 text-[#91aaeb] hover:text-[#bdc2ff] py-3 border-b border-[#2b4680]/20"
                                >
                                    <BookOpen size={20} />
                                    Blog
                                </a>

                                {!auth.user && (
                                    <a
                                        href="#contact"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="flex items-center justify-center gap-2 w-full bg-[#06b77f] text-[#001a12] px-4 py-2.5 rounded-lg font-semibold text-sm"
                                    >
                                        Get in Touch
                                        <ArrowRight size={18} />
                                    </a>
                                )}
                                {auth.user && (
                                    <div className="pt-4 space-y-2">
                                        <>
                                            <Link
                                                href={postsUrl}
                                                className="flex items-center justify-center gap-2 w-full border border-[#2b4680]/40 text-[#dee5ff] px-4 py-2 rounded-lg font-medium text-sm"
                                            >
                                                <PenSquare size={18} />
                                                Posts
                                            </Link>
                                            <Link
                                                href={dashboardUrl}
                                                className="flex items-center justify-center gap-2 w-full bg-[#06b77f] text-[#001a12] px-4 py-2 rounded-lg font-medium text-sm"
                                            >
                                                <LayoutDashboard size={18} />
                                                Dashboard
                                            </Link>
                                        </>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </header>

                <main id="main-content" tabIndex={-1} className="focus:outline-none">
                    <HeroSection cvDownloads={cvDownloads} />
                    <AboutSection />
                    <TechStackBento />
                    <FeaturedProjects />
                    <ExperienceSection />
                    <OpenSourceSection />
                    <LatestPostsSection posts={latestPosts} />
                    <ContactSection honeypot={honeypot} cvDownloads={cvDownloads} />
                </main>

                <footer className="border-t border-[#2b4680]/20 bg-[#000000]">
                    <div className="max-w-7xl mx-auto px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-[#91aaeb]">
                        <p>© {new Date().getFullYear()} Marijan Kopčić · Senior Laravel &amp; Full-Stack Engineer</p>
                        <div className="flex items-center gap-6">
                            <a href="https://blog.marijankopcic.from.hr" className="flex items-center gap-1.5 transition-colors hover:text-[#bdc2ff]">
                                <BookOpen size={16} />
                                Blog
                            </a>
                            <SocialLinks />
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
