import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React from 'react';
import { Skeleton } from "@/components/ui/skeleton";
import MDEditor from '@uiw/react-md-editor';
export default function ProblemPageInputOutputMessage({ chats, isSubmitting }) {
    return (_jsx(_Fragment, { children: chats.length > 0 && chats.map((ele, index) => _jsxs("div", { children: [_jsx("div", { className: 'w-full flex justify-end', children: _jsx("div", { className: "w-[22rem] min-h-12 rounded-md p-3 bg-[var(--chart-4)] whitespace-pre-wrap", children: ele.input }) }), (isSubmitting && ele.output === "") && _jsx("div", { className: 'w-full my-8', children: _jsxs("div", { className: "w-[26rem] min-h-32 bg-[var(--sidebar-accent)] rounded-md p-3", children: [_jsx(Skeleton, { style: { background: "var(--card)" }, className: "h-8 w-full rounded-mb mb-2" }), _jsx(Skeleton, { style: { background: "var(--card)" }, className: "h-8 w-full rounded-mb mb-2" }), _jsx(Skeleton, { style: { background: "var(--card)" }, className: "h-8 w-[80%] rounded-mb" })] }) }), (ele.output.length !== 0) && _jsx("div", { className: 'w-full my-8', children: _jsx(MDEditor.Markdown, { source: ele.output, className: "markdown-body w-[26rem] min-h-32 bg-[var(--sidebar-accent)] rounded-md p-3" }) })] }, index)) }));
}
