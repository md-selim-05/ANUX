"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { CircleQuestionMark, MessageCircle, SquareArrowOutUpRight, Star, ThumbsDown, ThumbsUp } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
export default function ProblemSideFooter() {
    const [startClicked, setStarClicked] = useState(false);
    const handleCopyLink = () => {
        const baseUrl = `${window.location.protocol}//${window.location.host}/${window.location.pathname}`;
        navigator.clipboard.writeText(baseUrl);
        toast.success("URL Copied");
    };
    const handleStarClick = () => {
        setStarClicked(!startClicked);
    };
    return (_jsxs("div", { className: 'absolute bottom-0 left-0 w-full h-8 bg-[var(--sidebar-accent)] flex items-center px-4 gap-4 z-[90]', children: [_jsxs("div", { className: "flex gap-2 items-center px-3 rounded-sm", style: { background: "var(--card)" }, children: [_jsxs("div", { className: "flex gap-1 items-center border-r-2", children: [_jsx(ThumbsUp, { className: 'resize-custom w-4' }), _jsx("p", { className: 'text-sm pr-2', children: "100k" })] }), _jsx(ThumbsDown, { className: 'resize-custom w-4' })] }), _jsx(MessageCircle, { className: 'resize-custom w-4' }), startClicked ? _jsx(Star, { fill: "orange", onClick: handleStarClick, className: 'resize-custom w-4 cursor-pointer text-orange-400' }) : _jsx(Star, { onClick: handleStarClick, className: 'resize-custom w-4 cursor-pointer' }), _jsx(SquareArrowOutUpRight, { onClick: handleCopyLink, className: 'resize-custom w-4 cursor-pointer' }), _jsx(CircleQuestionMark, { className: 'resize-custom w-4 cursor-pointer' })] }));
}
