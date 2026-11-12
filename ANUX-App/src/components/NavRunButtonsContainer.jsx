"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Link from 'next/link';
import React from 'react';
import { Flame, ListVideo, Shuffle } from 'lucide-react';
export default function NavRunButtonsContainer({ theme, session }) {
    return (_jsxs("div", { className: "w-[80%] px-4 border-l flex justify-between items-center h-full", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Link, { href: "/problems", children: _jsx(ListVideo, { className: `${theme === "dark" ? 'text-neutral-300' : ''} resize-custom w-5` }) }), _jsx(Link, { href: "/problems", className: '', children: "Problem List" }), _jsx(Shuffle, { className: `${theme === "dark" ? 'text-neutral-300' : ''} resize-custom w-4 ml-4` })] }), _jsx("div", { className: "", children: _jsx(Flame, { className: `${theme === "dark" ? 'text-neutral-300' : ''}` }) })] }));
}
