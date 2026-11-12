'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { Bar, BarChart, CartesianGrid } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, } from "@/components/ui/chart";
export const description = "Runtime vs Performance Chart";
export default function ProblemPageBarChart() {
    // Simulated ANUX-like performance data
    const chartData = [
        { time: 5, performance: 5 },
        { time: 10, performance: 10 },
        { time: 15, performance: 20 },
        { time: 20, performance: 30 },
        { time: 25, performance: 40 },
        { time: 30, performance: 50 },
        { time: 35, performance: 100 },
        { time: 40, performance: 70 },
        { time: 50, performance: 50 },
        { time: 60, performance: 30 },
        { time: 75, performance: 20 },
        { time: 90, performance: 10 },
        { time: 100, performance: 5 },
    ];
    const chartConfig = {
        performance: {
            label: "Submission",
            color: "#3e3e3e",
        },
    };
    return (_jsxs(Card, { className: "w-full h-full py-4 border-none", children: [_jsxs(CardHeader, { className: 'absoute top-0 left-0 gap-1', children: [_jsx(CardDescription, { className: 'font-semibold text-lg', children: "Top" }), _jsx(CardTitle, { className: 'text-2xl font-normal', children: "93.97%" })] }), _jsx(CardContent, { className: "w-full h-full px-1", children: _jsx(ChartContainer, { config: chartConfig, className: "w-full h-[60%]", children: _jsxs(BarChart, { data: chartData, children: [_jsx(CartesianGrid, { vertical: false, strokeDasharray: "3 3" }), _jsx(ChartTooltip, { cursor: false, content: _jsx(ChartTooltipContent, { labelFormatter: (v) => `${v}` }) }), _jsx(Bar, { dataKey: "performance", fill: "var(--color-performance)", radius: 3, barSize: 30 })] }) }) })] }));
}
