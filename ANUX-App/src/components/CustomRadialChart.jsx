"use client";
import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import React from "react";
import { Label, PolarRadiusAxis, RadialBar, RadialBarChart } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { ChartContainer } from "@/components/ui/chart";
// Chart configuration
const chartConfig = {
    easy: { label: "Easy", color: "#00c950" },
    medium: { label: "Medium", color: "#d79f02" },
    hard: { label: "Hard", color: "#bb252d" },
};
export default function CustomRadialChart({ totalLevelWiseProblem, userTotalLevelProblem }) {
    const chartData = [
        {
            easy: userTotalLevelProblem.easy,
            medium: userTotalLevelProblem.medium,
            hard: userTotalLevelProblem.hard,
            easyMax: totalLevelWiseProblem.easy,
            mediumMax: totalLevelWiseProblem.medium,
            hardMax: totalLevelWiseProblem.hard,
            easyRemaining: totalLevelWiseProblem.easy - userTotalLevelProblem.easy,
            mediumRemaining: totalLevelWiseProblem.medium - userTotalLevelProblem.medium,
            hardRemaining: totalLevelWiseProblem.hard - userTotalLevelProblem.hard,
        },
    ];
    const totalSolved = chartData[0].easy + chartData[0].medium + chartData[0].hard;
    const totalMax = chartData[0].easyMax + chartData[0].mediumMax + chartData[0].hardMax;
    return (_jsx(Card, { className: "w-full h-full bg-[var(--popover)] border-none", children: _jsx(CardContent, { className: "flex flex-1 items-center pb-0", children: _jsx(ChartContainer, { config: chartConfig, className: "mx-auto aspect-square w-full max-w-[250px]", children: _jsxs(RadialBarChart, { data: chartData, endAngle: 270, innerRadius: 80, outerRadius: 100, className: "origin-center rotate-45", children: [_jsx(PolarRadiusAxis, { tick: false, tickLine: false, axisLine: false, className: "origin-center -rotate-45", children: _jsx(Label, { content: ({ viewBox }) => {
                                    if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                                        return (_jsxs("text", { x: viewBox.cx, y: viewBox.cy, textAnchor: "middle", className: "flex flex-col gap-4", children: [_jsxs("tspan", { x: viewBox.cx, y: (viewBox.cy || 0) - 16, className: "fill-foreground text-2xl font-semibold", children: [totalSolved, _jsxs("tspan", { className: "text-base font-light", children: ["/", totalMax] })] }), _jsx("tspan", { x: viewBox.cx, y: (viewBox.cy || 0) + 4, className: "fill-muted-foreground font-semibold text-sm", children: "Solved" })] }));
                                    }
                                } }) }), _jsx(RadialBar, { dataKey: "hardRemaining", fill: "rgba(156, 163, 175, 0.2)", stackId: "a", cornerRadius: 5 }), _jsx(RadialBar, { dataKey: "hard", fill: "#bb252d", stackId: "a", cornerRadius: 5, className: "stroke-transparent" }), _jsx(RadialBar, { dataKey: "mediumRemaining", fill: "rgba(156, 163, 175, 0.2)", stackId: "a", cornerRadius: 5 }), _jsx(RadialBar, { dataKey: "medium", fill: "#d79f02", stackId: "a", cornerRadius: 5, className: "stroke-transparent" }), _jsx(RadialBar, { dataKey: "easyRemaining", fill: "rgba(156, 163, 175, 0.2)", stackId: "a", cornerRadius: 5 }), _jsx(RadialBar, { dataKey: "easy", fill: "#00c950", stackId: "a", cornerRadius: 5, className: "stroke-transparent" })] }) }) }) }));
}
