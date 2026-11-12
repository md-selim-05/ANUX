"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Clock3, LoaderCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
const examples = [
    "I want to learn C++ within 2 months",
    "Help me master data structures and algorithms in 12 weeks",
    "Prepare me for coding interviews in 90 days",
];
export default function CoachPage() {
    const router = useRouter();
    const [goal, setGoal] = useState(examples[0]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasPlan, setHasPlan] = useState(false);
    async function createPlan(event) {
        event.preventDefault();
        setIsLoading(true);
        try {
            const response = await fetch("/api/learning/plan", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ goal }),
            });
            const result = await response.json();
            if (!response.ok || !result.success) {
                throw new Error(result.message || "We couldn't create your plan.");
            }
            toast.success("Your personal learning roadmap is ready.");
            router.push("/learning");
        }
        catch (error) {
            const message = error instanceof Error ? error.message : "We couldn't create your plan.";
            toast.error(message);
        }
        finally {
            setIsLoading(false);
        }
    }
    useEffect(() => {
        let isActive = true;
        async function loadExistingPlan() {
            try {
                const response = await fetch("/api/learning/plan");
                const result = await response.json();
                if (!response.ok || !result.success) {
                    throw new Error(result.message || "We couldn't check your saved roadmap.");
                }
                if (isActive)
                    setHasPlan(Boolean(result.learningPlan));
            }
            catch (error) {
                if (isActive)
                    toast.error(error instanceof Error ? error.message : "We couldn't check your saved roadmap.");
            }
        }
        void loadExistingPlan();
        return () => { isActive = false; };
    }, []);
    return (_jsx("main", { className: "learning-shell min-h-[calc(100vh-3rem)] px-5 pb-20 pt-14 sm:px-8", children: _jsxs("section", { className: "mx-auto max-w-5xl", children: [_jsxs("div", { className: "mb-10 flex items-center gap-2 text-sm text-neutral-500", children: [_jsx("span", { className: "learning-brand-mark", children: _jsx(Sparkles, { size: 15 }) }), _jsx("span", { children: "ANUX" }), _jsx("span", { className: "text-neutral-700", children: "/" }), _jsx("span", { className: "text-neutral-300", children: "AI learning coach" })] }), _jsxs("div", { className: "grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center", children: [_jsxs("div", { children: [_jsxs("div", { className: "mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1.5 text-xs font-medium text-emerald-300", children: [_jsx("span", { className: "h-1.5 w-1.5 rounded-full bg-emerald-400" }), "Your next chapter starts here"] }), _jsxs("h1", { className: "max-w-2xl text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-6xl", children: ["Make a goal.", _jsx("br", {}), _jsx("span", { className: "learning-gradient-text", children: "Make it happen." })] }), _jsx("p", { className: "mt-5 max-w-xl text-base leading-7 text-neutral-400", children: "Tell your AI coach what you want to learn and when. Get a clear roadmap, real coding challenges, and one place to track every step." }), _jsxs("div", { className: "mt-9 flex flex-wrap gap-3 text-sm text-neutral-300", children: [_jsxs("span", { className: "learning-feature-pill", children: [_jsx(BookOpen, { size: 15 }), " A plan built around you"] }), _jsxs("span", { className: "learning-feature-pill", children: [_jsx(Clock3, { size: 15 }), " Progress that sticks"] })] })] }), _jsxs("div", { className: "learning-panel p-5 sm:p-7", children: [_jsxs("div", { className: "mb-6 flex items-start justify-between gap-4", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2 text-sm font-medium text-emerald-300", children: [_jsx(Sparkles, { size: 16 }), " AI STUDY PLANNER"] }), _jsx("h2", { className: "mt-3 text-xl font-semibold text-white", children: "What do you want to learn?" })] }), _jsx("span", { className: "rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-neutral-400", children: "1 min setup" })] }), _jsxs("form", { onSubmit: createPlan, children: [_jsx("label", { htmlFor: "learning-goal", className: "sr-only", children: "Describe your learning goal and timeline" }), _jsx("textarea", { id: "learning-goal", value: goal, onChange: (event) => setGoal(event.target.value), maxLength: 240, rows: 4, required: true, minLength: 8, placeholder: "For example: I want to learn C++ within 2 months", className: "learning-textarea w-full resize-none rounded-xl px-4 py-4 text-[15px] leading-6 text-white outline-none placeholder:text-neutral-600" }), _jsxs("div", { className: "mt-2 flex justify-between text-xs text-neutral-500", children: [_jsx("span", { children: "Include a topic and a timeframe for the best plan" }), _jsxs("span", { children: [goal.length, "/240"] })] }), _jsx("div", { className: "mt-5 flex flex-wrap gap-2", children: examples.slice(1).map((example) => (_jsx("button", { type: "button", onClick: () => setGoal(example), className: "rounded-lg border border-white/[0.08] px-3 py-2 text-left text-xs leading-5 text-neutral-400 transition hover:border-emerald-400/30 hover:text-neutral-200", children: example }, example))) }), _jsx("button", { type: "submit", disabled: isLoading || goal.trim().length < 8, className: "learning-primary-button mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold text-[#07120d] transition disabled:cursor-not-allowed disabled:opacity-60", children: isLoading ? _jsxs(_Fragment, { children: [_jsx(LoaderCircle, { size: 17, className: "animate-spin" }), " Building your roadmap..."] }) : _jsxs(_Fragment, { children: ["Build my learning roadmap ", _jsx(ArrowRight, { size: 17 })] }) })] }), hasPlan && (_jsxs("div", { className: "mt-5 flex items-center justify-between gap-4 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.05] p-4", children: [_jsxs("div", { className: "flex items-center gap-3 text-sm text-neutral-300", children: [_jsx(CheckCircle2, { size: 18, className: "shrink-0 text-emerald-400" }), "You already have a saved roadmap."] }), _jsxs(Link, { href: "/learning", className: "shrink-0 text-sm font-medium text-emerald-300 hover:text-emerald-200", children: ["View it ", _jsx("span", { "aria-hidden": "true", children: "\u2192" })] })] }))] })] }), _jsxs("div", { className: "mt-16 border-t border-white/[0.07] pt-8 text-center text-sm text-neutral-500", children: ["Powered by your AI coach ", _jsx("span", { className: "mx-2 text-neutral-700", children: "\u00B7" }), " Practice with real ANUX problems ", _jsx("span", { className: "mx-2 text-neutral-700", children: "\u00B7" }), " Your progress, all in one place"] })] }) }));
}
