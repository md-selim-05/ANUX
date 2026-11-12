"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import CustomBarChart from '@/components/CustomBarChart';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/helpers/formatDate';
import MDEditor from '@uiw/react-md-editor';
import axios from 'axios';
import { Clock4, Info, Sparkles, SquarePen } from 'lucide-react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
export default function Page() {
    const { data: session, status } = useSession();
    const [submissionOutput, setSubmissionOutput] = useState(null);
    const { submissionId } = useParams();
    console.log(submissionId);
    console.log(submissionOutput);
    const fetchSubmission = useCallback(async () => {
        if (!submissionId)
            return;
        try {
            const res = await axios.get(`/api/code/fetch-submission?submissionId=${submissionId}`);
            setSubmissionOutput(res.data.submissionOutput || null);
        }
        catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                toast.error(error.response.data.message || "Problem while fetching submission");
                console.log("Problem while fetching submission: ", error.response);
            }
            else {
                toast.error("Error while fetching the submission");
                console.log("Error while fetching the submission: ", error);
            }
        }
    }, [submissionId, setSubmissionOutput]);
    useEffect(() => {
        fetchSubmission();
    }, [fetchSubmission]);
    return (_jsxs("div", { className: 'w-full flex flex-col items-center pb-8', children: [submissionOutput &&
                _jsx("h1", { className: 'text-2xl mt-4 mb-8 font-semibold w-[60%]', children: submissionOutput.problemId.title }), submissionOutput &&
                _jsxs("div", { className: "w-full h-full flex flex-col items-center", children: [_jsxs("div", { className: "w-[60%] flex justify-between mb-4", children: [_jsxs("div", { className: "", children: [_jsxs("div", { className: "flex items-center gap-2 mb-3", children: [_jsx("h2", { className: "text-xl font-semibold text-green-500", children: "Accepted" }), _jsx("p", { className: "text-sm dark:text-neutral-400", children: "3 / 3 testcases passed" })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("img", { src: session?.user.avatar || " ", alt: "", className: "w-8 h-8 rounded-full bg-emerald-200 object-contain" }), _jsx("h2", { className: "text-lg font-semibold", children: session?.user.username || "Avijit" }), _jsxs("p", { className: "text-sm dark:'text-neutral-400", children: ["Submitted at ", formatDate(submissionOutput.createdAt)] })] })] }), _jsx(Link, { href: `/add-solution?id=${submissionId}`, children: _jsxs(Button, { className: 'bg-green-500 text-white font-semibold cursor-pointer hover:bg-green-600 duration-300', children: [_jsx(SquarePen, { className: 'resize-custom w-4 h-4' }), " Solution"] }) })] }), _jsxs("div", { className: "w-[60%] border p-4 rounded-lg", children: [_jsxs("div", { className: "w-1/2 p-4 rounded-md mt-3 bg-[var(--sidebar-accent)] flex flex-col gap-2", children: [_jsxs("div", { className: "w-full flex items-center justify-between", children: [_jsxs("h2", { className: `flex gap-2 items-center ${submissionOutput.status === "Accepted" ? '' : 'text-red-500'}`, children: [_jsx(Clock4, { className: "resize-custom w-4 h-4" }), " Runtime"] }), _jsx(Info, { className: `resize-custom w-4 h-4 ${submissionOutput.status === "Accepted" ? '' : 'text-red-500'}` })] }), _jsx("h2", { className: `text-xl ${submissionOutput.status === "Accepted" ? '' : 'text-red-500'}`, children: submissionOutput.status === "Accepted" ? `${(submissionOutput.time * 1000).toFixed(2)} ms` : 'N/A' }), submissionOutput.status === "Accepted" &&
                                            _jsxs("h2", { className: "flex items-center gap-2 text-emerald-500", children: [_jsx(Sparkles, { className: 'resize-custom w-4 h-4' }), " Analyze complexity"] })] }), _jsx("div", { className: "w-full h-[20rem] overflow-hidden mt-4", children: _jsx(CustomBarChart, { session: session, labelValue: submissionOutput.time }) })] }), _jsxs("div", { className: "w-[60%]", children: [_jsxs("h1", { className: 'dark:text-gray-400 my-4 font-semibold', children: ["Code | ", submissionOutput.language] }), _jsx("div", { className: "w-full border rounded-md overflow-hidden mb-8", children: _jsx(MDEditor.Markdown, { source: `\`\`\`\n${submissionOutput.sourceCode}\n\`\`\``, className: "markdown-body customTextWhite w-full", style: { background: "var(--card)" } }) }), _jsxs("div", { className: "w-full h-64 customBackground rounded-md py-3", children: [_jsx("textarea", { className: 'w-full h-[90%] resize-none px-3 outline-none', placeholder: 'Write your notes here' }), _jsxs("div", { className: "w-full h-[10%] border-t flex justify-between px-3 py-1", children: [_jsx("h3", { className: 'dark:text-gray-400 text-sm', children: "Select related tags" }), _jsx("h3", { className: 'dark:text-gray-400 text-sm', children: "0/5" })] })] })] })] })] }));
}
