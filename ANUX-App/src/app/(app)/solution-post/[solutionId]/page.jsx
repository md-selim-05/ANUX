"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import DiscussPageSideBox from '@/components/DiscussPageSideBox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/helpers/formatDate';
import MDEditor from '@uiw/react-md-editor';
import axios from 'axios';
import { Calendar, Eye } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
export default function Page() {
    const [solution, setSolution] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const { solutionId } = useParams();
    const fetchSolution = useCallback(async () => {
        if (!solutionId)
            return;
        setIsLoading(true);
        try {
            const res = await axios.get(`/api/solution/fetch-solution/${solutionId}`);
            setSolution(res.data.solution || null);
        }
        catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                toast.error(error.response.data.message || "Problem while fetching solution");
                console.log("Problem while fetching solution: ", error.response.data.message);
            }
            else {
                toast.error("Error while fetching solution");
                console.log("Error while fetching solution: ", error);
            }
        }
        finally {
            setIsLoading(false);
        }
    }, [solutionId, setSolution]);
    useEffect(() => {
        fetchSolution();
    }, [fetchSolution]);
    return (_jsxs("div", { className: 'w-full h-[calc(100vh-5rem)] flex', children: [_jsxs(ScrollArea, { className: 'w-full h-full', children: [isLoading && _jsxs("div", { className: "px-12 pb-4 mt-4", children: [_jsx(Skeleton, { className: "w-[70%] h-8 mb-4" }), _jsxs("div", { className: "flex gap-2 items-center", children: [_jsx(Skeleton, { className: "w-10 h-10 rounded-full" }), _jsx(Skeleton, { className: "w-36 h-6" })] }), _jsx(Skeleton, { className: "w-52 h-8 mt-4" }), _jsx(Skeleton, { className: "w-[90%] h-52 mt-4" }), _jsx(Skeleton, { className: "w-[90%] h-52 mt-4" })] }), !isLoading && solution && _jsxs("div", { className: "px-12 pb-4 mt-4", children: [_jsx("h1", { className: "text-2xl font-semibold mb-6 line-clamp-2", children: solution?.title }), _jsx(Link, { href: `/dashboard/${solution.userId._id}`, children: _jsxs("div", { className: "flex gap-2", children: [_jsx("div", { className: "w-8 h-8 rounded-full bg-emerald-200 overflow-hidden", children: solution &&
                                                _jsx("img", { src: solution?.userId?.avatar, alt: "", className: "w-full h-full object-cover" }) }), _jsxs("div", { className: "", children: [_jsx("h2", { className: "", children: solution?.userId?.username }), _jsxs("div", { className: "flex gap-3 text-gray-500", children: [_jsxs("div", { className: "flex gap-2 text-sm", children: [_jsx(Eye, { className: 'resize-custom w-4' }), "22095"] }), _jsxs("div", { className: "flex gap-2 text-sm", children: [_jsx(Calendar, { className: 'resize-custom w-4' }), solution && formatDate(solution.createdAt)] })] })] })] }) }), _jsx("div", { className: "flex items-center gap-2 my-4", children: solution && solution.tags.map((tag, index) => _jsx("div", { className: "px-3 rounded-full bg-[var(--sidebar-accent)]", children: tag }, index)) }), _jsx(MDEditor.Markdown, { source: solution?.explanation, className: 'markdown-body customTransparent customTextWhite min-h-full py-4 px-2 mt-8' })] })] }), _jsx(DiscussPageSideBox, {})] }));
}
