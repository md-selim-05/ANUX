"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { timeAgoFunction } from '@/helpers/timeAgoFunction';
import axios from 'axios';
import { ArrowDownUp, Box, CircleCheckBig, CircleQuestionMark, Funnel, Search, Shuffle, SquarePen } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
export default function Page() {
    const { userId } = useParams();
    const [searchQuery, setSearchQuery] = useState("");
    const [allSubmissions, setAllSubmissions] = useState([]);
    const [filteredSubmissions, setFilteredSubmissions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchQuery(value);
        if (!value) {
            setFilteredSubmissions(allSubmissions);
            return;
        }
        const filtered = allSubmissions.filter(submission => submission.problemId.title.toLowerCase().includes(value.toLowerCase()));
        setFilteredSubmissions(filtered);
    };
    const handleReverseArray = () => {
        setFilteredSubmissions([...filteredSubmissions].reverse());
    };
    const fetchAllSubmisssions = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await axios.post("/api/code/get-user-allsubmissions", { userId });
            setAllSubmissions(res.data.submissions || []);
            setFilteredSubmissions(res.data.submissions || []);
        }
        catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                console.log("Problem occur while fetching all submissions: ", error.response.data.message);
                toast.error(error.response.data.message || "Problem occur while fetching all submissions");
            }
            else {
                console.log("Error while fetching all submissions: ", error);
                toast.error("Error while fetching all submissions");
            }
        }
        finally {
            setIsLoading(false);
        }
    }, [userId, setAllSubmissions, setFilteredSubmissions]);
    useEffect(() => {
        fetchAllSubmisssions();
    }, [fetchAllSubmisssions]);
    return (_jsxs("div", { className: 'w-full h-[calc(100vh-3rem)] flex', children: [_jsxs("div", { className: "w-[75%] h-full pt-2 pb-4 px-12", children: [_jsxs("div", { className: "w-full h-12 mt-4 flex justify-between border-b-2", children: [_jsxs("div", { className: "flex w-[70%] justify-between", children: [_jsx("h1", { className: 'px-4 py-1.5 h-10 customBackground rounded-md', children: "Submissions" }), _jsx("h1", { className: 'px-4 py-1.5 h-10 transition-all duration-300 cursor-pointer hover:bg-[var(--card)] rounded-md', children: "Career" }), _jsx("h1", { className: 'px-4 py-1.5 h-10 transition-all duration-300 cursor-pointer hover:bg-[var(--card)] rounded-md', children: "Contest" }), _jsx("h1", { className: 'px-4 py-1.5 h-10 transition-all duration-300 cursor-pointer hover:bg-[var(--card)] rounded-md', children: "Compensation" }), _jsx("h1", { className: 'px-4 py-1.5 h-10 transition-all duration-300 cursor-pointer hover:bg-[var(--card)] rounded-md', children: "Feedback" }), _jsx("h1", { className: 'px-4 py-1.5 h-10 transition-all duration-300 cursor-pointer hover:bg-[var(--card)] rounded-md', children: "Interview" })] }), _jsx(Link, { href: "/problems", children: _jsxs(Button, { className: 'bg-green-500 text-white font-semibold cursor-pointer hover:bg-green-600 duration-300', children: [_jsx(SquarePen, { className: 'resize-custom w-4 h-4' }), " Solve More"] }) })] }), _jsxs("div", { className: "w-full h-18 py-2 flex justify-between items-center", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("div", { className: "w-[20rem] rounded-full overflow-hidden flex gap-1 items-center px-4 bg-input", children: [_jsx(Search, { className: 'resize-custom w-5 text-gray-400' }), _jsx(Input, { onChange: handleSearch, placeholder: 'Search submissions', className: 'customTransparent border-none outline-none focus-visible:ring-[0px]', value: searchQuery })] }), _jsx(Button, { onClick: handleReverseArray, variant: "outline", className: 'rounded-full w-9 h-9 cursor-pointer', children: _jsx(ArrowDownUp, { className: 'resize-custom w-4 text-gray-400' }) }), _jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsx(Button, { variant: "outline", className: 'rounded-full w-9 h-9 cursor-pointer', children: _jsx(Funnel, { className: 'resize-custom w-4 text-gray-400' }) }) }), _jsxs(DropdownMenuContent, { children: [_jsx(DropdownMenuItem, { className: 'justify-between', children: "Easy" }), _jsx(DropdownMenuItem, { className: 'justify-between', children: "Medium" }), _jsx(DropdownMenuItem, { className: 'justify-between', children: "Hard" })] })] })] }), _jsx(Shuffle, { className: 'resize-custom w-5 text-gray-400' })] }), _jsxs(ScrollArea, { className: "w-full h-[calc(100vh-12rem)] pr-3", children: [isLoading && _jsxs("div", { children: [_jsx(Skeleton, { className: 'w-full h-11' }), _jsx(Skeleton, { className: 'w-full h-11 my-2' }), _jsx(Skeleton, { className: 'w-full h-11' })] }), !isLoading && [...filteredSubmissions].reverse().map((ele, index) => _jsx(Link, { href: `/submission/${ele._id}`, children: _jsxs("div", { className: `w-full flex items-center justify-between px-4 py-4 rounded cursor-pointer ${index % 2 == 0 ? 'bg-[var(--sidebar-accent)]' : ''}`, children: [_jsxs("h2", { className: "font-semibold flex gap-3 items-center", children: [_jsx(CircleCheckBig, { className: 'resize-custom w-4 text-green-500' }), " ", ele.problemId.title] }), _jsx("p", { className: "text-gray-500 text-sm font-semibold", children: timeAgoFunction(ele.createdAt) })] }) }, index))] })] }), _jsx("div", { className: "w-[25%] h-full flex flex-col items-center justify-center py-4", children: _jsxs("div", { className: "p-2 border w-[80%] rounded-md customBackground h-[75%]", children: [_jsx(Calendar, { className: 'w-full h-[70%] customBackground' }), _jsxs("div", { className: "border h-[20%] bg-[#453827] rounded-lg p-2", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsxs("h3", { className: "text-[#fca215] flex gap-2", children: ["Weekly Premium ", _jsx(CircleQuestionMark, { className: 'resize-custom w-4' })] }), _jsx("p", { className: "text-sm dark:text-gray-500", children: "3 days left" })] }), _jsxs("div", { className: "flex justify-around mt-6", children: [_jsx("h3", { className: "bg-[#fca215] p-1 font-semibold text-xs rounded-full cursor-pointer", children: "W1" }), _jsx("h3", { className: "hover:bg-[#fca215] hover:text-white transition-all duration-300 p-1 font-semibold text-xs rounded-full cursor-pointer text-gray-400", children: "W2" }), _jsx("h3", { className: "hover:bg-[#fca215] hover:text-white transition-all duration-300 p-1 font-semibold text-xs rounded-full cursor-pointer text-gray-400", children: "W3" }), _jsx("h3", { className: "hover:bg-[#fca215] hover:text-white transition-all duration-300 p-1 font-semibold text-xs rounded-full cursor-pointer text-gray-400", children: "W4" })] }), _jsxs("div", { className: "flex justify-between items-center mt-6", children: [_jsxs("p", { className: "flex gap-2 items-center", children: [_jsx(Box, { fill: 'green', className: 'resize-custom w-5' }), " 0 ", _jsx("span", { className: "text-sm text-green-400", children: "Redeem" })] }), _jsx("p", { className: "dark:text-gray-400 text-sm", children: "Rules" })] })] })] }) })] }));
}
