"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight, BookOpen, Check, CheckCircle2, ChevronDown, Circle, Clock3, Code2, Flame, LoaderCircle, RotateCcw, Sparkles, Target, TrendingUp, } from "lucide-react";
import { toast } from "sonner";
function formatDate(date) {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}
function getHeatColor(count) {
    if (!count)
        return "bg-white/[0.045]";
    if (count === 1)
        return "bg-emerald-900";
    if (count <= 3)
        return "bg-emerald-700";
    if (count <= 6)
        return "bg-emerald-500";
    return "bg-emerald-300";
}
function getWeekNumber(startDate, totalWeeks) {
    const elapsed = Math.max(Date.now() - new Date(startDate).getTime(), 0);
    return Math.min(Math.floor(elapsed / (7 * 24 * 60 * 60 * 1000)) + 1, totalWeeks);
}
export default function LearningDashboard() {
    const { data: session } = useSession();
    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [updating, setUpdating] = useState(null);
    useEffect(() => {
        let isActive = true;
        async function loadDashboard() {
            try {
                const response = await fetch("/api/learning/plan");
                const result = await response.json();
                if (!response.ok || !result.success) {
                    throw new Error(result.message || "We couldn't load your dashboard.");
                }
                if (isActive)
                    setData(result);
            }
            catch (error) {
                if (isActive) {
                    toast.error(error instanceof Error ? error.message : "We couldn't load your dashboard.");
                }
            }
            finally {
                if (isActive)
                    setIsLoading(false);
            }
        }
        void loadDashboard();
        return () => { isActive = false; };
    }, []);
    const plan = data?.learningPlan ?? null;
    const heatmap = useMemo(() => {
        const today = new Date();
        const days = Array.from({ length: 112 }, (_, index) => {
            const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
            date.setUTCDate(date.getUTCDate() - (111 - index));
            const key = date.toISOString().slice(0, 10);
            return { key, date, count: data?.activity[key] ?? 0 };
        });
        return days;
    }, [data?.activity]);
    if (isLoading) {
        return _jsx("main", { className: "learning-shell min-h-[calc(100vh-3rem)] px-5 py-20 sm:px-8", children: _jsxs("div", { className: "mx-auto flex max-w-6xl items-center justify-center gap-3 text-neutral-400", children: [_jsx(LoaderCircle, { className: "animate-spin text-emerald-400", size: 20 }), " Loading your learning dashboard..."] }) });
    }
    if (!plan) {
        return (_jsx("main", { className: "learning-shell flex min-h-[calc(100vh-3rem)] items-center justify-center px-5 py-16", children: _jsxs("section", { className: "learning-panel max-w-lg p-8 text-center", children: [_jsx("div", { className: "learning-brand-mark mx-auto", children: _jsx(Sparkles, { size: 18 }) }), _jsx("h1", { className: "mt-5 text-2xl font-semibold text-white", children: "Your next goal is waiting" }), _jsx("p", { className: "mt-3 text-sm leading-6 text-neutral-400", children: "Tell your AI coach what you want to learn and get a personal roadmap with coding challenges." }), _jsxs(Link, { href: "/coach", className: "learning-primary-button mx-auto mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-[#07120d]", children: ["Create my roadmap ", _jsx(ArrowRight, { size: 16 })] })] }) }));
    }
    const allTopics = plan.phases.flatMap((phase) => phase.topics);
    const completedTopics = allTopics.filter((topic) => topic.completed).length;
    const topicProgress = Math.round((completedTopics / Math.max(allTopics.length, 1)) * 100);
    const plannedProblems = Array.from(new Map(allTopics.flatMap((topic) => topic.problems).map((problem) => [problem.problemId, problem])).values());
    const solvedIds = new Set(data?.solvedProblemIds ?? []);
    const solvedProblems = plannedProblems.filter((problem) => solvedIds.has(problem.problemId)).length;
    const activeDays = Object.values(data?.activity ?? {}).filter((count) => count > 0).length;
    const week = getWeekNumber(plan.startDate, plan.totalWeeks);
    const phaseOffsets = plan.phases.reduce((offsets, phase, index) => {
        offsets.push(index === 0 ? 1 : offsets[index - 1] + plan.phases[index - 1].weeks);
        return offsets;
    }, []);
    async function toggleTopic(phaseIndex, topicIndex) {
        if (!plan || updating)
            return;
        const topic = plan.phases[phaseIndex]?.topics[topicIndex];
        if (!topic)
            return;
        const key = `${phaseIndex}-${topicIndex}`;
        setUpdating(key);
        try {
            const response = await fetch("/api/learning/progress", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phaseIndex, topicIndex, completed: !topic.completed }),
            });
            const result = await response.json();
            if (!response.ok || !result.success)
                throw new Error(result.message || "We couldn't update your progress.");
            setData((current) => {
                if (!current?.learningPlan)
                    return current;
                const phases = current.learningPlan.phases.map((phase, index) => index === phaseIndex
                    ? { ...phase, topics: phase.topics.map((item, topicIdx) => topicIdx === topicIndex ? { ...item, completed: !item.completed } : item) }
                    : phase);
                return { ...current, learningPlan: { ...current.learningPlan, phases } };
            });
        }
        catch (error) {
            toast.error(error instanceof Error ? error.message : "We couldn't update your progress.");
        }
        finally {
            setUpdating(null);
        }
    }
    return (_jsx("main", { className: "learning-shell min-h-[calc(100vh-3rem)] px-4 pb-20 pt-7 sm:px-7 lg:px-10", children: _jsxs("div", { className: "mx-auto max-w-7xl", children: [_jsxs("nav", { className: "mb-8 flex flex-wrap items-center justify-between gap-4", children: [_jsxs("div", { className: "flex items-center gap-2 text-sm text-neutral-500", children: [_jsx("span", { className: "learning-brand-mark", children: _jsx(Sparkles, { size: 14 }) }), _jsx("span", { children: "ANUX" }), _jsx("span", { className: "text-neutral-700", children: "/" }), _jsx("span", { className: "text-neutral-300", children: "Learning dashboard" })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs(Link, { href: "/problems", className: "learning-nav-link", children: [_jsx(Code2, { size: 15 }), " Problem set"] }), session?.user?._id && _jsxs(Link, { href: `/dashboard/${session.user._id}`, className: "learning-nav-link", children: [_jsx(TrendingUp, { size: 15 }), " ANUX profile"] }), _jsxs(Link, { href: "/coach", className: "learning-nav-link", children: [_jsx(RotateCcw, { size: 15 }), " New goal"] })] })] }), _jsxs("header", { className: "learning-hero relative overflow-hidden rounded-2xl p-6 sm:p-9", children: [_jsx("div", { className: "learning-hero-glow", "aria-hidden": "true" }), _jsxs("div", { className: "relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-end", children: [_jsxs("div", { className: "max-w-3xl", children: [_jsxs("p", { className: "mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300", children: [_jsx(Sparkles, { size: 14 }), " Your learning journey"] }), _jsx("h1", { className: "text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl", children: plan.goal }), _jsx("p", { className: "mt-3 max-w-2xl text-sm leading-6 text-neutral-400", children: "A personal roadmap powered by your AI coach. Keep your rhythm, practice real questions, and make progress one topic at a time." })] }), _jsxs("div", { className: "learning-week-badge shrink-0", children: [_jsx("span", { className: "text-xs uppercase tracking-wider text-neutral-400", children: "Your current week" }), _jsxs("strong", { className: "mt-1 text-2xl text-white", children: [String(week).padStart(2, "0"), _jsxs("span", { className: "text-neutral-500", children: [" / ", String(plan.totalWeeks).padStart(2, "0")] })] })] })] }), _jsxs("div", { className: "relative z-10 mt-8 max-w-2xl", children: [_jsxs("div", { className: "mb-2 flex justify-between text-xs", children: [_jsx("span", { className: "text-neutral-300", children: "Roadmap progress" }), _jsxs("span", { className: "font-medium text-emerald-300", children: [topicProgress, "%"] })] }), _jsx("div", { className: "h-2 overflow-hidden rounded-full bg-white/10", children: _jsx("div", { className: "h-full rounded-full bg-emerald-400 transition-all duration-500", style: { width: `${topicProgress}%` } }) })] })] }), _jsxs("section", { "aria-label": "Learning statistics", className: "mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4", children: [_jsx(StatCard, { icon: _jsx(Target, { size: 17 }), label: "Topics completed", value: `${completedTopics} / ${allTopics.length}`, detail: "Your roadmap milestones", accent: "emerald" }), _jsx(StatCard, { icon: _jsx(Code2, { size: 17 }), label: "Questions solved", value: `${solvedProblems} / ${plannedProblems.length}`, detail: "From your learning plan", accent: "blue" }), _jsx(StatCard, { icon: _jsx(Flame, { size: 17 }), label: "Active days", value: activeDays.toString(), detail: "Practice submissions in 365 days", accent: "orange" }), _jsx(StatCard, { icon: _jsx(Clock3, { size: 17 }), label: "Daily study target", value: `${plan.hoursPerDay}h`, detail: `${plan.totalWeeks}-week learning plan`, accent: "violet" })] }), _jsxs("section", { className: "learning-panel mt-5 p-5 sm:p-6", children: [_jsxs("div", { className: "mb-5 flex flex-wrap items-end justify-between gap-3", children: [_jsxs("div", { children: [_jsx("h2", { className: "text-base font-semibold text-white", children: "Your practice activity" }), _jsx("p", { className: "mt-1 text-xs text-neutral-500", children: "Each square is a day with a ANUX submission." })] }), _jsxs("span", { className: "text-xs text-neutral-500", children: [formatDate(heatmap[0].date), " \u2013 today"] })] }), _jsx("div", { className: "overflow-x-auto pb-2", children: _jsx("div", { className: "mx-auto grid w-max grid-flow-col grid-rows-7 gap-[5px]", role: "img", "aria-label": "Practice submission activity for the past 16 weeks", children: heatmap.map(({ key, count }) => (_jsx("span", { title: `${key}: ${count} ${count === 1 ? "submission" : "submissions"}`, className: `h-[13px] w-[13px] rounded-[3px] ${getHeatColor(count)}` }, key))) }) }), _jsxs("div", { className: "mt-2 flex justify-end gap-2 text-[11px] text-neutral-500", children: [_jsx("span", { children: "Less" }), [0, 1, 2, 4, 7].map((level) => _jsx("span", { className: `h-[13px] w-[13px] rounded-[3px] ${getHeatColor(level)}` }, level)), _jsx("span", { children: "More" })] })] }), _jsxs("section", { className: "mt-9", children: [_jsxs("div", { className: "mb-5 flex flex-wrap items-end justify-between gap-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-semibold uppercase tracking-[0.15em] text-emerald-300", children: "The plan" }), _jsx("h2", { className: "mt-1 text-xl font-semibold text-white", children: "Your roadmap" })] }), _jsxs("span", { className: "text-sm text-neutral-500", children: [allTopics.length, " topics ", _jsx("span", { className: "mx-1 text-neutral-700", children: "\u00B7" }), " about ", plan.hoursPerDay, " hour", plan.hoursPerDay === 1 ? "" : "s", " a day"] })] }), _jsx("div", { className: "space-y-3", children: plan.phases.map((phase, phaseIndex) => {
                                const done = phase.topics.filter((topic) => topic.completed).length;
                                const percent = Math.round((done / Math.max(phase.topics.length, 1)) * 100);
                                return (_jsxs("details", { className: "learning-phase group", open: phaseIndex === 0 && done < phase.topics.length, children: [_jsxs("summary", { className: "flex cursor-pointer list-none flex-wrap items-center gap-4 px-4 py-4 sm:px-5", children: [_jsx("span", { className: `learning-phase-number ${percent === 100 ? "learning-phase-complete" : ""}`, children: percent === 100 ? _jsx(Check, { size: 16 }) : String(phaseIndex + 1).padStart(2, "0") }), _jsxs("div", { className: "min-w-[150px] flex-1", children: [_jsxs("div", { className: "flex flex-wrap items-center gap-x-3 gap-y-1", children: [_jsx("h3", { className: "font-medium text-neutral-100", children: phase.title }), _jsxs("span", { className: "text-xs text-neutral-500", children: ["Weeks ", phaseOffsets[phaseIndex], "\u2013", phaseOffsets[phaseIndex] + phase.weeks - 1] })] }), _jsx("p", { className: "mt-1 text-xs text-neutral-500", children: phase.focus })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsxs("span", { className: "text-xs text-neutral-400", children: [done, "/", phase.topics.length] }), _jsx("div", { className: "hidden h-1.5 w-20 overflow-hidden rounded-full bg-white/10 sm:block", children: _jsx("div", { className: "h-full rounded-full bg-emerald-400", style: { width: `${percent}%` } }) }), _jsx(ChevronDown, { size: 16, className: "text-neutral-500 transition group-open:rotate-180" })] })] }), _jsx("div", { className: "learning-phase-content border-t border-white/[0.06] px-4 pb-4 pt-2 sm:px-5", children: phase.topics.map((topic, topicIndex) => {
                                                const key = `${phaseIndex}-${topicIndex}`;
                                                return (_jsxs("div", { className: "learning-topic-row", children: [_jsx("button", { type: "button", "aria-label": `${topic.completed ? "Mark incomplete" : "Mark complete"}: ${topic.name}`, disabled: updating !== null, onClick: () => void toggleTopic(phaseIndex, topicIndex), className: `learning-topic-check ${topic.completed ? "learning-topic-checked" : ""}`, children: updating === key ? _jsx(LoaderCircle, { size: 16, className: "animate-spin" }) : topic.completed ? _jsx(Check, { size: 15 }) : _jsx(Circle, { size: 16 }) }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("div", { className: `text-sm font-medium ${topic.completed ? "text-neutral-500 line-through" : "text-neutral-200"}`, children: topic.name }), _jsxs("p", { className: "mt-1 text-xs leading-5 text-neutral-500", children: [topic.focus, " ", _jsxs("span", { className: "text-neutral-600", children: ["\u00B7 ", topic.targetProblems, " practice questions \u00B7 ", topic.difficulty] })] }), topic.problems.length > 0 ? (_jsx("div", { className: "mt-3 flex flex-wrap gap-2", children: topic.problems.map((problem) => {
                                                                        const solved = solvedIds.has(problem.problemId);
                                                                        return _jsxs(Link, { href: `/problem/${problem.problemId}`, className: `learning-problem-chip ${solved ? "learning-problem-solved" : ""}`, children: [_jsx("span", { className: `h-1.5 w-1.5 rounded-full ${problem.level.toLowerCase() === "easy" ? "bg-emerald-400" : problem.level.toLowerCase() === "hard" ? "bg-rose-400" : "bg-amber-400"}` }), problem.title, solved && _jsx(CheckCircle2, { size: 13, className: "text-emerald-400" }), _jsx(ArrowRight, { size: 12, className: "text-neutral-600" })] }, problem.problemId);
                                                                    }) })) : (_jsxs(Link, { href: "/problems", className: "mt-3 inline-flex items-center gap-1 text-xs text-emerald-300 hover:text-emerald-200", children: ["Browse all coding problems ", _jsx(ArrowRight, { size: 13 })] }))] })] }, `${topic.name}-${topicIndex}`));
                                            }) })] }, `${phase.title}-${phaseIndex}`));
                            }) })] }), _jsxs("footer", { className: "mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-5 text-xs text-neutral-500", children: [_jsxs("span", { children: [_jsx(BookOpen, { size: 13, className: "mr-1.5 inline" }), "Keep showing up. Your next breakthrough is one practice session away."] }), _jsxs(Link, { href: `/dashboard/${session?.user?._id ?? ""}`, className: "inline-flex items-center gap-1 text-neutral-400 hover:text-white", children: ["View full ANUX profile ", _jsx(ArrowRight, { size: 13 })] })] })] }) }));
}
function StatCard({ icon, label, value, detail, accent }) {
    return (_jsxs("div", { className: "learning-panel p-4 sm:p-5", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-xs text-neutral-400", children: label }), _jsx("span", { className: `learning-stat-icon learning-stat-${accent}`, children: icon })] }), _jsx("div", { className: "mt-4 text-2xl font-semibold tracking-tight text-white", children: value }), _jsx("div", { className: "mt-1 text-xs text-neutral-500", children: detail })] }));
}
