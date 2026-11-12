import Link from "next/link";
import {
    ArrowRight,
    BarChart3,
    BookOpen,
    Code2,
    Flame,
    Sparkles,
    Target,
} from "lucide-react";

const features = [
    {
        icon: Sparkles,
        title: "A plan built around you",
        description: "Turn a learning goal and timeline into a focused roadmap with achievable milestones.",
    },
    {
        icon: Code2,
        title: "Practice with purpose",
        description: "Connect each topic to coding challenges, then open the editor and put your skills to work.",
    },
    {
        icon: BarChart3,
        title: "See your progress",
        description: "Track solved challenges, completed topics, and the daily habits behind your growth.",
    },
];

function ActivityPreview() {
    return (
        <div className="learning-preview-card relative mx-auto w-full max-w-[500px] p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-emerald-300">Your learning dashboard</p>
                    <h2 className="mt-2 text-lg font-semibold text-white">Learn C++ in 8 weeks</h2>
                </div>
                <div className="learning-brand-mark"><Sparkles size={16} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
                {[
                    { icon: BookOpen, label: "Topics", value: "12 / 24" },
                    { icon: Code2, label: "Solved", value: "18 / 60" },
                    { icon: Flame, label: "Streak", value: "7 days" },
                ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="anux-preview-stat">
                        <div className="flex items-center gap-1.5 text-[11px] text-neutral-400"><Icon size={15} />{label}</div>
                        <div className="mt-2 text-sm font-semibold text-white">{value}</div>
                    </div>
                ))}
            </div>
            <div className="mt-5 rounded-xl border border-white/[0.07] bg-[#100b19]/80 p-4">
                <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-medium text-neutral-300">Practice activity</span>
                    <BarChart3 size={15} className="text-emerald-400" />
                </div>
                <div className="grid grid-flow-col grid-rows-7 gap-[5px]">
                    {Array.from({ length: 84 }, (_, index) => {
                        const active = [22, 42, 57, 72].includes(index);
                        const recent = [3, 5, 12, 14, 21, 23, 31, 35, 38, 43, 48, 53, 56, 62, 68, 71, 76, 80].includes(index);
                        return <span key={index} className={`h-3 w-3 rounded-[3px] ${active ? "bg-emerald-400" : recent ? "bg-emerald-800" : "bg-white/[0.06]"}`} />;
                    })}
                </div>
            </div>
            <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#100b19]/80 p-4">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <span className="learning-preview-check">✓</span>
                        <div>
                            <p className="text-sm font-medium text-neutral-200">Arrays &amp; strings</p>
                            <p className="mt-1 text-xs text-neutral-500">Two pointers · Sliding window</p>
                        </div>
                    </div>
                    <span className="text-xs font-medium text-emerald-300">In progress</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                    <span className="learning-problem-chip">Two Sum <ArrowRight size={12} /></span>
                    <span className="learning-problem-chip">Sliding Window <ArrowRight size={12} /></span>
                </div>
            </div>
        </div>
    );
}

export default function Home() {
    return (
        <main className="learning-shell min-h-[calc(100vh-4rem)] px-5 pb-20 pt-16 sm:px-8 sm:pt-24">
            <section className="mx-auto max-w-6xl">
                <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
                    <div>
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1.5 text-xs font-medium text-emerald-300">
                            <Sparkles size={14} /> Your AI-powered coding coach
                        </div>
                        <h1 className="max-w-3xl text-5xl font-semibold leading-[1.07] tracking-tight text-white sm:text-7xl">
                            Your goals,<br /><span className="learning-gradient-text">solved one day at a time.</span>
                        </h1>
                        <p className="mt-6 max-w-xl text-base leading-7 text-neutral-400 sm:text-lg">
                            Turn what you want to learn into a personal roadmap. Practice coding challenges, see your progress, and build a learning habit that lasts.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link href="/sign-up" className="learning-primary-button inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold">
                                Get started <ArrowRight size={17} />
                            </Link>
                            <Link href="/sign-in" className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3.5 text-sm font-medium text-neutral-200 transition hover:border-violet-300/30 hover:bg-violet-400/[0.06]">
                                Sign in
                            </Link>
                        </div>
                        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs text-neutral-400">
                            <span><Target className="mr-1.5 inline text-emerald-400" size={14} />A roadmap made for you</span>
                            <span><Code2 className="mr-1.5 inline text-emerald-400" size={14} />Real coding practice</span>
                            <span><BarChart3 className="mr-1.5 inline text-emerald-400" size={14} />Progress that stays yours</span>
                        </div>
                    </div>
                    <ActivityPreview />
                </div>

                <div className="mt-24 grid gap-4 border-t border-white/[0.08] pt-8 md:grid-cols-3">
                    {features.map(({ icon: Icon, title, description }) => (
                        <article key={title} className="rounded-2xl border border-violet-200/[0.1] bg-[#171126]/75 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.2)]">
                            <div className="learning-brand-mark"><Icon size={18} /></div>
                            <h3 className="mt-4 text-sm font-semibold text-neutral-100">{title}</h3>
                            <p className="mt-2 text-sm leading-6 text-neutral-400">{description}</p>
                        </article>
                    ))}
                </div>
            </section>
        </main>
    );
}
