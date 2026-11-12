"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { CircleCheckBig, Clock4, Info, Sparkles, SquarePen, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Skeleton } from './ui/skeleton';
import CustomBarChart from './CustomBarChart';
import { formatDate } from '@/helpers/formatDate';
import MDEditor from '@uiw/react-md-editor';
import Link from 'next/link';
export default function ProblemPageTestResult({ codeOutput, isCodeRunning, theme, problemInfo, session, submissionOutput, setSubmissionOutput }) {
    const [viewTestCase, setViewTestCase] = useState(0);
    const [inputValues, setInputValues] = useState([]);
    const [outputValues, setOutputValues] = useState([]);
    const [isAccepted, setIsAccepted] = useState(true);
    useEffect(() => {
        const setInputAndOutputValues = () => {
            const inputArray = problemInfo.testCases[viewTestCase].input.split("\n");
            setInputValues(inputArray);
            const outputArray = problemInfo.testCases[viewTestCase].output.split("\n");
            setOutputValues(outputArray);
        };
        setInputAndOutputValues();
    }, [viewTestCase]);
    useEffect(() => {
        const checkIsAllTestCasePass = () => {
            if (!codeOutput)
                return;
            for (let i = 0; i < codeOutput.length; i++) {
                if (codeOutput[i].status.description !== "Accepted") {
                    setIsAccepted(false);
                    setViewTestCase(i);
                    return;
                }
            }
        };
        checkIsAllTestCasePass();
    }, [codeOutput]);
    const handleSubmissionClose = () => {
        setSubmissionOutput(null);
    };
    return (_jsxs("div", { style: { background: "var(--card)" }, className: 'w-full min-h-[calc(100vh-6.5rem)] flex flex-col p-4 pb-12 relative', children: [(!codeOutput && !isCodeRunning) && _jsx("div", { className: 'absolute top-0 left-0 w-full h-full flex justify-center items-center', children: _jsxs("h2", { className: 'text-lg text-gray-500', children: ["You must ", _jsx("span", { className: "text-green-500", children: "run" }), " your code first"] }) }), isCodeRunning &&
                _jsxs("div", { className: "absolute w-full h-[calc(100vh-6.5rem)] top-0 left-0 px-4 py-2", children: [_jsx(Skeleton, { className: "w-[18rem] h-10 rounded-sm" }), _jsx(Skeleton, { className: "w-[20rem] h-12 rounded-md mt-5" }), _jsx(Skeleton, { className: "w-full h-24 rounded-md mt-5" }), _jsx(Skeleton, { className: "w-full h-16 rounded-md mt-2" }), _jsx(Skeleton, { className: "w-full h-24 rounded-md mt-2" }), _jsx(Skeleton, { className: "w-full h-24 rounded-md mt-2" })] }), (codeOutput && !isCodeRunning) &&
                _jsxs("div", { className: "", children: [_jsxs("div", { className: "flex gap-4 items-center", children: [isAccepted ?
                                    _jsx("h1", { className: 'text-2xl font-semibold text-green-500', children: "Accepted" }) :
                                    _jsx("h1", { className: 'text-2xl font-semibold text-red-500', children: "Wrong Answer" }), _jsx("h2", { className: `${theme === "dark" ? 'text-neutral-400' : ''}`, children: "Runtime: 0 ms" })] }), _jsx("div", { className: "flex gap-4 my-6", children: codeOutput.map((ele, index) => _jsxs(Button, { onClick: () => setViewTestCase(index), variant: "secondary", className: `flex items-center gap-2 px-8 py-2  cursor-pointer font-semibold ${viewTestCase === index ? '' : 'opacity-60'} ${ele.status.description === "Accepted" ? 'text-green-500' : 'text-red-400'}`, children: [_jsx(CircleCheckBig, { className: 'resize-custom w-4' }), " Case", index + 1] }, index)) }), _jsxs("div", { className: "", children: [_jsx("h2", { className: `mb-2 font-semibold ${theme === "dark" ? 'text-neutral-400' : ''}`, children: "Input" }), inputValues.map((value, index) => _jsx("div", { className: "w-full h-16 bg-[var(--sidebar-accent)] mb-2 p-4 rounded-md font-semibold", children: value }, index)), _jsx("h2", { className: `mb-2 font-semibold ${theme === "dark" ? 'text-neutral-400' : ''}`, children: "Output" }), codeOutput[viewTestCase].stdout?.trim().split("\n").map((value, index) => _jsx("div", { className: "w-full h-16 bg-[var(--sidebar-accent)] mb-2 p-4 rounded-md font-semibold", children: value }, index)), (codeOutput[viewTestCase].compile_output && !codeOutput[viewTestCase].stdout) &&
                                    _jsx("div", { className: "w-full min-h-16 bg-[var(--sidebar-accent)] mb-2 p-4 rounded-md font-semibold text-red-500", children: codeOutput[viewTestCase].compile_output }), _jsx("h2", { className: `mb-2 font-semibold ${theme === "dark" ? 'text-neutral-400' : ''}`, children: "Expected" }), outputValues.map((value, index) => _jsx("div", { className: "w-full h-16 bg-[var(--sidebar-accent)] mb-2 p-4 rounded-md font-semibold", children: value }, index))] })] }), submissionOutput && _jsxs("div", { style: { background: "var(--card)" }, className: "absolute w-full top-0 left-0  p-4 pb-10 transition-all duration-200", children: [_jsxs("div", { className: "w-full flex justify-between items-end", children: [_jsxs("div", { className: "", children: [_jsxs("div", { className: "flex items-center gap-2 mb-3", children: [submissionOutput.status === "Accepted" ?
                                                _jsx("h2", { className: "text-xl font-semibold text-green-500", children: submissionOutput.status }) :
                                                _jsx("h2", { className: "text-xl font-semibold text-red-500", children: submissionOutput.status }), submissionOutput.status === "Accepted" ?
                                                _jsx("p", { className: `text-sm ${theme === "dark" ? 'text-neutral-400' : ''}`, children: "3 / 3 testcases passed" }) : _jsx("p", { className: `text-sm ${theme === "dark" ? 'text-neutral-400' : ''}`, children: "Some  testcases failed" })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("img", { src: session?.user.avatar || " ", alt: "", className: "w-8 h-8 rounded-full bg-emerald-200 object-contain" }), _jsx("h2", { className: "text-lg font-semibold", children: session?.user.username }), _jsxs("p", { className: `text-sm ${theme === "dark" ? 'text-neutral-400' : ''}`, children: ["Submitted at ", formatDate(submissionOutput.createdAt)] })] })] }), submissionOutput.status === "Accepted" ? _jsx(Link, { href: `/add-solution?id=${submissionOutput._id}`, children: _jsxs(Button, { className: 'bg-green-500 text-white font-semibold cursor-pointer hover:bg-green-600 duration-300', children: [_jsx(SquarePen, { className: 'resize-custom w-4 h-4' }), " Solution"] }) }) :
                                _jsxs(Button, { onClick: handleSubmissionClose, className: 'bg-red-500 text-white font-semibold  cursor-pointer hover:bg-red-600 duration-300', children: [_jsx(X, { className: 'resize-custom w-5 h-5' }), " Close"] })] }), _jsxs("div", { className: "w-1/2 p-4 rounded-md my-6 bg-[var(--sidebar-accent)] flex flex-col gap-2", children: [_jsxs("div", { className: "w-full flex items-center justify-between", children: [_jsxs("h2", { className: `flex gap-2 items-center ${submissionOutput.status === "Accepted" ? '' : 'text-red-500'}`, children: [_jsx(Clock4, { className: "resize-custom w-4 h-4" }), " Runtime"] }), _jsx(Info, { className: `resize-custom w-4 h-4 ${submissionOutput.status === "Accepted" ? '' : 'text-red-500'}` })] }), _jsx("h2", { className: `text-xl ${submissionOutput.status === "Accepted" ? '' : 'text-red-500'}`, children: submissionOutput.status === "Accepted" ? `${(submissionOutput.time * 1000).toFixed(2)} ms` : 'N/A' }), submissionOutput.status === "Accepted" &&
                                _jsxs("h2", { className: "flex items-center gap-2 text-emerald-500", children: [_jsx(Sparkles, { className: 'resize-custom w-4 h-4' }), " Analyze complexity"] })] }), (submissionOutput && submissionOutput.status === "Accepted") && _jsx("div", { className: "w-full h-[20rem] overflow-hidden", children: _jsx(CustomBarChart, { session: session, labelValue: submissionOutput.time }) }), _jsxs("div", { className: `flex items-center mt-6 mb-4 ${theme === "dark" ? 'text-neutral-400' : ''}`, children: [_jsx("h2", { className: "font-semibold px-2 border-r-2", children: "Code" }), _jsx("h2", { className: "font-semibold px-2", children: submissionOutput.language })] }), _jsx("div", { className: "w-full border rounded-md overflow-hidden mb-8", children: _jsx(MDEditor.Markdown, { source: `\`\`\`\n${submissionOutput.sourceCode}\n\`\`\``, className: "markdown-body customTextWhite w-full", style: { background: "var(--card)" } }) })] })] }));
}
