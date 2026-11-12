'use client';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";
import { Card, CardContent, } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, } from "@/components/ui/chart";
export const description = "Runtime vs Performance Chart";
export default function CustomBarChart({ session, labelValue }) {
    // Simulated ANUX-like performance data
    const chartData = [
        { time: 5, performance: 90 },
        { time: 10, performance: 60 },
        { time: 15, performance: 68 },
        { time: 20, performance: 65 },
        { time: 25, performance: 75 },
        { time: 30, performance: 45 },
        { time: 35, performance: 65 },
        { time: 40, performance: 40 },
        { time: 50, performance: 55 },
        { time: 60, performance: 49 },
        { time: 75, performance: 40 },
        { time: 90, performance: 30 },
        { time: 100, performance: 25 },
    ];
    const chartConfig = {
        performance: {
            label: "Performance",
            color: "var(--chart-1)",
        },
    };
    const findBarForLabel = (value) => {
        for (let i = 0; i < chartData.length; i++) {
            if (value < chartData[i].time)
                return chartData[i].time;
        }
        return chartData[chartData.length - 1].time;
    };
    // Custom label renderer to display image
    const renderCustomLabel = (props) => {
        if (!session || props.x === undefined || props.y === undefined || props.width === undefined || props.index === undefined)
            return null;
        const x = Number(props.x);
        const y = Number(props.y);
        const width = Number(props.width);
        const { index } = props;
        if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(width))
            return null;
        const barData = chartData[index];
        if (!barData || barData.time !== findBarForLabel(labelValue))
            return null;
        const imgSize = 26; // image width/height
        return (_jsx("foreignObject", { x: x + width / 2 - imgSize / 2, y: y - imgSize - 4, width: imgSize, height: imgSize, rx: imgSize / 2, ry: imgSize / 2, children: _jsx("img", { src: session.user.avatar, className: "w-full h-full rounded-full object-contain border-2 border-emerald-400", alt: "avatar" }) }));
    };
    return (_jsx(Card, { className: "w-full h-full py-4", children: _jsx(CardContent, { className: "w-full h-full px-1", children: _jsx(ChartContainer, { config: chartConfig, className: "w-full h-full", children: _jsxs(BarChart, { data: chartData, children: [_jsx(CartesianGrid, { vertical: false, strokeDasharray: "3 3" }), _jsx(XAxis, { dataKey: "time", tickFormatter: (v) => `${v}ms`, tickLine: false, axisLine: false, tickMargin: 10, label: {
                                position: "insideBottom",
                                // offset: -5,
                            } }), _jsx(YAxis, { domain: [0, 100], tickFormatter: (v) => `${v}%`, label: {
                                angle: -90,
                                position: "insideLeft",
                            }, tickMargin: 10 }), _jsx(ChartTooltip, { cursor: false, content: _jsx(ChartTooltipContent, { labelFormatter: (v) => `${v} Runtime` }) }), _jsx(Bar, { dataKey: "performance", fill: "var(--color-performance)", radius: 6, barSize: 30, children: _jsx(LabelList, { dataKey: "performance", content: renderCustomLabel }) })] }) }) }) }));
}
