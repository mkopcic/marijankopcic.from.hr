export default function AboutSection() {
    return (
        <section className="py-32 bg-[#000000]" id="about">
            <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                <div className="relative">
                    <div className="absolute -top-8 -left-8 w-32 h-32 bg-[#bdc2ff]/10 rounded-full blur-3xl"></div>
                    <h2 className="font-['Manrope'] text-5xl font-extrabold leading-tight relative text-[#dee5ff]">
                        About <span className="text-[#00b47d]">me.</span>
                    </h2>
                </div>
                <div className="space-y-8 border-l border-[#2b4680]/30 pl-12 py-4">
                    <p className="text-lg text-[#91aaeb] leading-relaxed">
                        15+ years in IT and 10+ in software development have taught me that the most expensive line of
                        code is the one you have to rewrite because of poor planning.
                    </p>
                    <p className="text-lg text-[#91aaeb] leading-relaxed">
                        I focus on{' '}
                        <span className="text-[#dee5ff] font-semibold">maintainable architecture, security, and scalability</span>.
                        I use Laravel's conventions to solve business problems without piling up technical debt.
                    </p>
                    <div className="h-px bg-gradient-to-r from-[#2b4680]/50 to-transparent"></div>
                    <div className="grid grid-cols-3 gap-6 pt-4">
                        <div className="space-y-2">
                            <div className="text-3xl font-['Manrope'] font-bold text-[#bdc2ff]">20+</div>
                            <div className="text-xs text-[#91aaeb] uppercase tracking-wider">Apps in production</div>
                        </div>
                        <div className="space-y-2">
                            <div className="text-3xl font-['Manrope'] font-bold text-[#06b77f]">15+</div>
                            <div className="text-xs text-[#91aaeb] uppercase tracking-wider">Servers</div>
                        </div>
                        <div className="space-y-2">
                            <div className="text-3xl font-['Manrope'] font-bold text-[#bdc2ff]">15+</div>
                            <div className="text-xs text-[#91aaeb] uppercase tracking-wider">Years in IT</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
