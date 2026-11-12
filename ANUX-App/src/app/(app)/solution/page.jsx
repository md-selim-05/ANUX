"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import DiscussPageSideBox from '@/components/DiscussPageSideBox';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/helpers/formatDate';
import axios from 'axios';
import { ArrowBigUp, Eye, MessageCircle, SquarePen } from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
export default function Page() {
    const [allSolutions, setAllSolutions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const fetchAllSolutions = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await axios.get("/api/solution/all-solutions");
            setAllSolutions(res.data.solutions || []);
        }
        catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                toast.error(error.response.data.message || "Problem occur while fetching all solutoins");
                console.log("Problem occur while fetching all solutions: ", error.response.data.message);
            }
            else {
                toast.error("Error while fetching all solutions");
                console.log("Error while fetching all solutions: ", error);
            }
        }
        finally {
            setIsLoading(false);
        }
    }, [setAllSolutions]);
    useEffect(() => {
        fetchAllSolutions();
    }, [fetchAllSolutions]);
    return (_jsxs("div", { className: 'w-full h-[150vh] flex', children: [_jsx("div", { className: "w-[80%] h-full flex justify-center pt-8", children: _jsxs("div", { className: "w-[80%] h-full", children: [_jsxs("div", { className: "w-full h-44 flex gap-4", children: [_jsx("div", { className: "w-[33%] h-full rounded overflow-hidden", children: _jsx("img", { src: "/discuss4.png", alt: "", className: "w-full h-full object-cover" }) }), _jsx("div", { className: "w-[33%] h-full rounded overflow-hidden", children: _jsx("img", { src: "/discuss3.jpeg", alt: "", className: "w-full h-full object-cover" }) }), _jsx("div", { className: "w-[33%] h-full rounded overflow-hidden", children: _jsx("img", { src: "/discuss2.png", alt: "", className: "w-full h-full object-cover" }) })] }), _jsxs("div", { className: "w-full h-12 mt-4 flex justify-between", children: [_jsxs("div", { className: "flex w-[70%] justify-between", children: [_jsx("h1", { className: 'px-4 py-1.5 h-10 customBackground rounded-md', children: "For You" }), _jsx("h1", { className: 'px-4 py-1.5 h-10 transition-all duration-300 cursor-pointer hover:bg-[var(--card)] rounded-md', children: "Career" }), _jsx("h1", { className: 'px-4 py-1.5 h-10 transition-all duration-300 cursor-pointer hover:bg-[var(--card)] rounded-md', children: "Contest" }), _jsx("h1", { className: 'px-4 py-1.5 h-10 transition-all duration-300 cursor-pointer hover:bg-[var(--card)] rounded-md', children: "Compensation" }), _jsx("h1", { className: 'px-4 py-1.5 h-10 transition-all duration-300 cursor-pointer hover:bg-[var(--card)] rounded-md', children: "Feedback" }), _jsx("h1", { className: 'px-4 py-1.5 h-10 transition-all duration-300 cursor-pointer hover:bg-[var(--card)] rounded-md', children: "Interview" })] }), _jsxs(Button, { className: 'bg-green-500 text-white font-semibold cursor-pointer hover:bg-green-600 duration-300', children: [_jsx(SquarePen, { className: 'resize-custom w-4 h-4' }), " Create"] })] }), _jsxs(ScrollArea, { className: "w-full mt-4 py-2 h-[calc(100%-16.5rem)]", children: [isLoading &&
                                    _jsxs(_Fragment, { children: [_jsxs("div", { className: "w-full flex gap-4 cursor-pointer", children: [_jsx(Skeleton, { className: "w-10 h-10 rounded-full" }), _jsxs("div", { className: "w-[90%] border-b-2 pb-4", children: [_jsx(Skeleton, { className: 'w-36 h-6' }), _jsx(Skeleton, { className: 'w-full h-10 my-4' }), _jsx(Skeleton, { className: 'w-[95%] h-12' }), _jsx(Skeleton, { className: 'w-40 h-8 my-4' })] })] }), _jsxs("div", { className: "w-full flex gap-4 cursor-pointer mt-3", children: [_jsx(Skeleton, { className: "w-10 h-10 rounded-full" }), _jsxs("div", { className: "w-[90%] border-b-2 pb-4", children: [_jsx(Skeleton, { className: 'w-36 h-6' }), _jsx(Skeleton, { className: 'w-full h-10 my-4' }), _jsx(Skeleton, { className: 'w-[95%] h-12' }), _jsx(Skeleton, { className: 'w-40 h-8 my-4' })] })] })] }), !isLoading && _jsxs("div", { className: "w-full flex gap-4 cursor-pointer", children: [_jsx("div", { className: "w-8 h-8 rounded-full bg-white overflow-hidden border", children: _jsx("img", { src: "/anux-logo.svg", alt: "", className: "w-full h-full scale-75" }) }), _jsxs("div", { className: "w-[90%] border-b-2 pb-4", children: [_jsxs("p", { className: "text-sm dark:text-gray-400", children: ["ANUX ", formatDate(new Date())] }), _jsx("h2", { className: "font-semibold text-xl my-2", children: "ANUX's Thanks Giving Sale Is Now Live! Get $40 OFF - Your Final Offer of The Year" }), _jsx("p", { className: "text-sm dark:text-gray-400", children: "Lorem ipsum dolor, sit amet consectetur adipisicing elit. Debitis eligendi amet beatae. Atque dignissimos vel, harum ex repudiandae consectetur quisquam laboriosam deserunt magnam fugit. Perspiciatis incidunt accusantium fugit dicta recusandae?" }), _jsxs("div", { className: "flex items-center gap-6 mt-4 dark:text-gray-400", children: [_jsxs("div", { className: "flex items-center gap-1", children: [_jsx(ArrowBigUp, { className: 'resize-custom w-4' }), _jsx("p", { className: "text-sm", children: "300" })] }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx(Eye, { className: 'resize-custom w-4' }), _jsx("p", { className: "text-sm", children: "300" })] }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx(MessageCircle, { className: 'resize-custom w-4' }), _jsx("p", { className: "text-sm", children: "300" })] })] })] })] }), (allSolutions.length > 0 && !isLoading) && allSolutions.map((ele, index) => _jsxs("div", { className: "w-full flex gap-4 mt-6 cursor-pointer", children: [_jsx("div", { className: "w-8 h-8 rounded-full bg-white overflow-hidden border", children: _jsx(Link, { href: `/dashboard/${ele.userId._id}`, children: _jsx("img", { src: ele.userId.avatar, alt: "", className: "w-full h-full object-cover" }) }) }), _jsx("div", { className: "w-[90%] border-b-2 pb-4", children: _jsxs(Link, { href: `/solution-post/${ele._id}`, children: [_jsxs("p", { className: "text-sm dark:text-gray-400", children: ["ANUX ", formatDate(ele.createdAt)] }), _jsx("h2", { className: "font-semibold text-xl my-2", children: ele.title }), _jsx("p", { className: "text-sm dark:text-gray-400 line-clamp-2", children: ele.explanation.split("Explanation:\n\n")[1] }), _jsxs("div", { className: "flex items-center gap-6 mt-4 dark:text-gray-400", children: [_jsxs("div", { className: "flex items-center gap-1", children: [_jsx(ArrowBigUp, { className: 'resize-custom w-4' }), _jsx("p", { className: "text-sm", children: "300" })] }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx(Eye, { className: 'resize-custom w-4' }), _jsx("p", { className: "text-sm", children: "300" })] }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx(MessageCircle, { className: 'resize-custom w-4' }), _jsx("p", { className: "text-sm", children: "300" })] })] })] }, index) })] }, index))] })] }) }), _jsx(DiscussPageSideBox, {})] }));
}
