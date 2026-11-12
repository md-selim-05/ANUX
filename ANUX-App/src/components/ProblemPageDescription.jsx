"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import MDEditor from '@uiw/react-md-editor';
import { CircleCheckBig, Lock, Tag } from 'lucide-react';
import ProblemPageCollapseButton from './ProblemPageCollapseButton';
import { useTheme } from 'next-themes';
import axios from 'axios';
import { toast } from 'sonner';
export default function ProblemPageDescription({ problemInfo, session }) {
    const { theme } = useTheme();
    const [fullUserInfo, setFullUserInfo] = useState(null);
    const [isSolved, setIsSolved] = useState(false);
    useEffect(() => {
        const fetchUserInfo = async () => {
            if (!session)
                return;
            try {
                const res = await axios.get(`/api/user/get-user?userId=${session?.user._id}`);
                setFullUserInfo(res.data.user || null);
            }
            catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    console.log("Problem while fetching user info: ", error.response.data.message);
                    toast.error(error.response.data.message);
                }
                else {
                    console.error("Error while fetching user info: ", error);
                    toast.error("Error while fetching user info");
                }
            }
        };
        fetchUserInfo();
    }, [session]);
    const checkIsProblemSolvedOrnot = (problemId) => {
        if (!fullUserInfo)
            return false;
        for (let i = 0; i < fullUserInfo.solvedQuestions.length; i++) {
            const solvedQuestion = fullUserInfo.solvedQuestions[i];
            const solvedId = solvedQuestion._id;
            if (solvedId === problemId)
                return true;
        }
        return false;
    };
    const problemColors = {
        "Easy": "text-green-500",
        "Medium": "text-yellow-400",
        "Hard": "text-red-500"
    };
    return (_jsxs("div", {
        style: { background: "var(--card)" }, className: "w-full h-full flex flex-col p-4 pb-12", children: [_jsxs("div", {
            className: "w-full flex justify-between items-center", children: [_jsx("h1", { className: "text-2xl font-bold w-[90%] truncate", children: problemInfo.title }), checkIsProblemSolvedOrnot(problemInfo._id.toString()) &&
                _jsxs("h1", { className: "w-[10%] flex items-center gap-1 text-gray-400 text-sm", children: ["Solved ", _jsx(CircleCheckBig, { className: 'resize-custom w-4 text-yellow-500' })] })]
        }), _jsxs("div", { className: "w-full flex gap-2 mt-10", children: [_jsx("div", { className: `text-sm px-2.5 py-1 rounded-full bg-[var(--sidebar-accent)] ${problemColors[problemInfo.level]}`, children: problemInfo.level }), _jsxs("div", { className: "flex gap-1 items-center text-sm px-2.5 py-1 rounded-full bg-[var(--sidebar-accent)]", children: [_jsx(Tag, { className: 'resize-custom w-4' }), " Topics"] }), _jsxs("div", { className: "flex gap-1 items-center text-sm px-2.5 py-1 rounded-full bg-[var(--sidebar-accent)] text-orange-400", children: [_jsx(Lock, { className: 'resize-custom w-4' }), " Companies"] })] }), _jsx("div", { className: "text w-full mt-4 ", children: _jsx(MDEditor.Markdown, { source: (problemInfo.description + problemInfo.examples + problemInfo.constraints), className: "markdown-body customTextWhite w-full", style: { background: "var(--card)" } }) }), _jsx(ProblemPageCollapseButton, { problemInfo: problemInfo }), _jsxs("p", { className: `${theme === "dark" ? 'text-neutral-400' : ''} text-xs font-semibold mt-8`, children: ["Copyright \u00A9 ", new Date().getFullYear(), " ANUX (Next JS Project Created by DevWorld). All rights reserved."] })]
    }));
}
