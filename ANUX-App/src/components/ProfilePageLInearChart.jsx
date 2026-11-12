"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { CartesianGrid, Line, LineChart, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, } from "@/components/ui/chart";
const chartData = [
    { month: "January", submission: 186 },
    { month: "February", submission: 305 },
    { month: "March", submission: 237 },
    { month: "April", submission: 73 },
    { month: "May", submission: 209 },
    { month: "June", submission: 214 },
];
const chartConfig = {
    submission: {
        label: "Submission",
        color: "#d79f02",
    },
};
export default function ProfilePageLInearChart() {
    return (_jsxs(Card, { className: 'w-full h-full border-none py-4 gap-3', children: [_jsxs(CardHeader, { className: 'absoute top-0 left-0', children: [_jsx(CardDescription, { className: 'font-semibold text-lg', children: "Contest Rating" }), _jsx(CardTitle, { className: 'text-2xl font-normal', children: "1,369" })] }), _jsx(CardContent, { className: 'w-full h-full', children: _jsx(ChartContainer, { config: chartConfig, className: 'w-full h-[60%]', children: _jsxs(LineChart, { accessibilityLayer: true, data: chartData, margin: {
                            left: 12,
                            right: 12,
                        }, children: [_jsx(CartesianGrid, { vertical: false }), _jsx(XAxis, { dataKey: "month", tickLine: false, axisLine: false, tickMargin: 10, tickFormatter: (value) => value.slice(0, 3) }), _jsx(ChartTooltip, { cursor: false, content: _jsx(ChartTooltipContent, { hideLabel: true }) }), _jsx(Line, { dataKey: "submission", type: "linear", stroke: "var(--color-submission)", strokeWidth: 2, dot: false })] }) }) })] }));
}
