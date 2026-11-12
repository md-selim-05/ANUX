"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { formatDate } from '@/helpers/formatDate';
import MDEditor from '@uiw/react-md-editor';
import { ArrowLeft, Calendar, Eye, Link, Table2 } from 'lucide-react';
import React from 'react';
import { ScrollArea } from './ui/scroll-area';
export default function ProblemPageSolutionShow({ setSelectedSolution, setIsSolutionTabOpen, selectedSolution }) {
    const handleSolutionTabClose = () => {
        setSelectedSolution(null);
        setIsSolutionTabOpen(false);
    };
    return (_jsxs(ScrollArea, { className: 'w-full h-[calc(100vh-8.5rem)]', children: [_jsxs("div", { className: "flex justify-between border py-2 px-4", children: [_jsxs("div", { onClick: handleSolutionTabClose, className: "flex items-center gap-2 text-gray-400 cursor-pointer", children: [_jsx(ArrowLeft, {}), _jsx("h4", { className: "", children: "All Solutions" })] }), _jsxs("div", { className: "flex items-center gap-3 text-gray-400", children: [_jsx(Link, { className: 'resize-custom w-5' }), _jsx(Table2, { className: 'resize-custom w-5' })] })] }), _jsxs("div", { className: "px-4 pb-4", children: [_jsx("h1", { className: "text-2xl font-semibold mb-6 line-clamp-2", children: selectedSolution?.title }), _jsxs("div", { className: "flex gap-2", children: [_jsx("div", { className: "w-8 h-8 rounded-full bg-emerald-200 overflow-hidden", children: selectedSolution &&
                                    _jsx("img", { src: selectedSolution?.userId?.avatar, alt: "", className: "w-full h-full object-cover" }) }), _jsxs("div", { className: "", children: [_jsx("h2", { className: "", children: selectedSolution?.userId?.username }), _jsxs("div", { className: "flex gap-3 text-gray-500", children: [_jsxs("div", { className: "flex gap-2 text-sm", children: [_jsx(Eye, { className: 'resize-custom w-4' }), "22095"] }), _jsxs("div", { className: "flex gap-2 text-sm", children: [_jsx(Calendar, { className: 'resize-custom w-4' }), selectedSolution && formatDate(selectedSolution.createdAt)] })] })] })] }), _jsx("div", { className: "flex items-center gap-2 my-4", children: selectedSolution && selectedSolution.tags.map((tag, index) => _jsx("div", { className: "px-3 rounded-full bg-[var(--sidebar-accent)]", children: tag }, index)) }), _jsx(MDEditor.Markdown, { source: selectedSolution?.explanation, className: 'markdown-body customTransparent customTextWhite min-h-full py-4 px-2 mt-8' })] })] }));
}
