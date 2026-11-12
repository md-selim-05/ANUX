"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { formatDate } from '@/helpers/formatDate';
import axios from 'axios';
import { ChevronDown, Clock4, Cpu } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Skeleton } from './ui/skeleton';
export default function ProblemPageSubmission({ theme, problemInfo, setCurrentTab, setSubmissionOutput }) {
    const [submission, setSubmission] = useState(null);
    const [loading, setLoading] = useState(false);
    useEffect(() => {
        const fetchSubmission = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`/api/problem/get-submitted-code?problemId=${problemInfo._id}`);
                setSubmission(res.data.submissions);
            }
            catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    toast.error(error.response.data.message);
                    console.log("Problem fetching submissions: ", error.response.data.message);
                }
                else {
                    toast.error("Error while fetching submissions");
                    console.log("Error while fetching submissions: ", error);
                }
            }
            finally {
                setLoading(false);
            }
        };
        fetchSubmission();
    }, []);
    const handleClick = (ele) => {
        if (!submission)
            return;
        setCurrentTab("testResult");
        setSubmissionOutput(ele);
    };
    return (_jsxs("div", { style: { background: "var(--card)" }, className: 'w-full min-h-[calc(100vh-6.5rem)] flex flex-col p-4 pb-12', children: [_jsxs("div", { className: "w-full flex items-center justify-between py-1 border-b border-t px-2", children: [_jsx("p", { className: `${theme === "dark" ? 'text-neutral-300' : ''}`, children: "No" }), _jsx("h1", { className: `text-lg ${theme === "dark" ? 'text-neutral-300' : ''}`, children: "Status" }), _jsxs("div", { className: "flex items-center gap-16 w-[32rem]", children: [_jsxs("h3", { className: `flex items-center gap-1 ${theme === "dark" ? 'text-neutral-300' : ''}`, children: ["Language ", _jsx(ChevronDown, { className: 'resize-custom w-4' })] }), _jsxs("h3", { className: `flex items-center gap-1 ${theme === "dark" ? 'text-neutral-300' : ''}`, children: ["Runtime ", _jsx(ChevronDown, { className: 'resize-custom w-4' })] }), _jsxs("h3", { className: `flex items-center gap-1 ${theme === "dark" ? 'text-neutral-300' : ''}`, children: ["Memory ", _jsx(ChevronDown, { className: 'resize-custom w-4' })] })] })] }), loading && _jsxs("div", { className: 'absolute top-14 left-0 w-full h-14 opacity-50 px-4 flex items-center gap-4', children: [_jsx(Skeleton, { className: "w-[12rem] h-11 rounded-sm" }), _jsxs("div", { className: "flex items-center gap-10 px-4", children: [_jsx(Skeleton, { className: "w-16 h-11 rounded-sm" }), _jsx(Skeleton, { className: "w-24 h-11 rounded-sm" }), _jsx(Skeleton, { className: "w-32 h-11 rounded-sm" })] })] }), (submission && !loading && submission.length === 0) &&
                _jsx("div", { className: "w-full h-[calc(100vh-13rem)] flex items-center", children: _jsxs("h2", { className: "text-lg text-center w-[90%] text-gray-500", children: ["No Submission to Show. Run and submit your code first to see the ", _jsx("span", { className: "text-green-500", children: "results" }), " and ", _jsx("span", { className: "text-green-500", children: "complexity analysis" }), " here."] }) }), submission && !loading && submission.map((ele, index) => _jsxs("div", { onClick: () => handleClick(ele), className: "w-full flex items-center justify-between py-1 border-b border-t cursor-pointer px-2", children: [_jsx("p", { className: '', children: index + 1 }), _jsxs("div", { className: "", children: [_jsx("h1", { className: `text-lg font-semibold ${ele.status === "Accepted" ? 'text-green-500' : 'text-red-500'}`, children: ele.status }), _jsx("h2", { className: `text-sm ${theme === "dark" ? 'text-neutral-300' : ''}`, children: formatDate(ele.createdAt) })] }), _jsxs("div", { className: "flex items-center gap-16 w-[30rem]", children: [_jsx("h3", { className: "px-2 py-0.5 rounded-full bg-[var(--sidebar-accent)]", children: ele.language }), _jsxs("h3", { className: `flex items-center gap-1 ${theme === "dark" ? 'text-neutral-300' : ''}`, children: [_jsx(Clock4, { className: 'resize-custom w-4' }), " ", ele.status === "Accepted" ? `${(ele.time * 1000).toFixed(2)} ms` : 'N/A'] }), _jsxs("h3", { className: `flex items-center gap-1 ${theme === "dark" ? 'text-neutral-300' : ''} ${ele.status === "Accepted" ? 'ml-6' : 'ml-12.5'}`, children: [_jsx(Cpu, { className: 'resize-custom w-4' }), " ", ele.status === "Accepted" ? `${(ele.memory).toFixed(2)} MB` : 'N/A'] })] })] }, index))] }));
}
