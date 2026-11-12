"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup, } from "@/components/ui/resizable";
import ProblemPageNavigation from '@/components/ProblemPageNavigation';
import { ScrollArea } from "@/components/ui/scroll-area";
import ProblemSideFooter from '@/components/ProblemPageSideFooter';
import { useParams } from 'next/navigation.js';
import { databaseId } from '@/schemas/similarQuestionSchema';
import { toast } from 'sonner';
import axios from 'axios';
import { Skeleton } from "@/components/ui/skeleton";
import ProblemPageDescription from '@/components/ProblemPageDescription';
import ProblemPageCodeEditor from '@/components/ProblemPageCodeEditor';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { CloudUpload, Loader2, Play, Sparkles } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { codeRunValidation } from '@/schemas/codeRunSchema';
import ProblemPageSoluction from '@/components/ProblemPageSoluction';
import ProblemPageSubmission from '@/components/ProblemPageSubmission';
import ProblemPageTestResult from '@/components/ProblemPageTestResult';
import { codeSubmissionValidation } from '@/schemas/codeSubmissionSchema';
import ProblemPageAiTab from '@/components/ProblemPageAiTab';
import confetti from "canvas-confetti";
export default function Page() {
    const [mounted, setMounted] = useState(false);
    const pathname = useParams();
    const { problemId } = pathname;
    const { theme } = useTheme();
    const { data: session, status } = useSession();
    const [problemInfo, setProblemInfo] = useState(null);
    const [sourceCode, setSourceCode] = useState("");
    const [selectedLanguage, setSelectedLanguage] = useState("C++");
    const [selectedLanguageCode, setSelectedLanguageCode] = useState(54);
    const [isCodeRunning, setIsCodeRunning] = useState(false);
    const [isSubmitLoading, setIsSubmitLoading] = useState(false);
    const [currentTab, setCurrentTab] = useState("description");
    const [codeOutput, setCodeOutput] = useState(null);
    const [submissionOutput, setSubmissionOutput] = useState(null);
    useEffect(() => {
        setMounted(true);
    }, []);
    useEffect(() => {
        const fetchProblemDetails = async () => {
            if (!mounted)
                return null;
            try {
                const parsedData = databaseId.safeParse(problemId);
                if (!parsedData.success) {
                    console.log("Invalid Problem Id: ", problemId);
                    toast.error("Invalid Problem Id");
                    return;
                }
                const res = await axios.get(`/api/problem/get-problem?problemId=${problemId}`);
                setProblemInfo(res.data.problem || null);
            }
            catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    toast.error(error.response.data.message);
                    console.log("Problem fetching route error: ", error.response.data.message);
                }
                else {
                    toast.error("Error while fetching error");
                    console.log("Error while fetching error: ", error);
                }
            }
        };
        fetchProblemDetails();
    }, [mounted]);
    const handleCodeRun = async () => {
        if (!problemInfo || !session)
            return;
        setIsCodeRunning(true);
        setCurrentTab("testResult");
        setCodeOutput(null);
        setSubmissionOutput(null);
        try {
            const data = {
                sourceCode: sourceCode,
                languageId: selectedLanguageCode,
                testCases: problemInfo.testCases
            };
            const parsedData = codeRunValidation.safeParse(data);
            if (!parsedData.success) {
                toast.error(parsedData.error.issues[0].message);
                console.log(parsedData.error.issues[0].message);
                return;
            }
            const res = await axios.post("/api/code/run-code", data);
            toast.success("Code run successfully");
            console.log("codeoutput: ", res.data.results);
            setCodeOutput(res.data.results ?? null);
        }
        catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                console.log("Code run error: ", error.response.data.message || "Please check your code and try again. You can also ask the ANUX assistant for help.");
                toast.error(error.response.data.message || "Please check your code and try again. You can also ask the ANUX assistant for help.");
                setCurrentTab("chatBot");
            }
            else {
                console.log("Error while running the code", error);
                toast.error("Error while running the code");
            }
        }
        finally {
            setIsCodeRunning(false);
        }
    };
    const showConfetti = () => {
        confetti({
            particleCount: 200,
            spread: 100,
            origin: { y: 0.65 },
        });
    };
    const handleCodeSubmission = async () => {
        if (!problemInfo || !session)
            return;
        setIsSubmitLoading(true);
        try {
            const data = {
                userId: session?.user._id,
                language: selectedLanguage,
                problemId: problemInfo._id,
                sourceCode,
                languageId: selectedLanguageCode,
                testCases: problemInfo.testCases
            };
            const parsedData = codeSubmissionValidation.safeParse(data);
            if (!parsedData.success) {
                toast.error(parsedData.error.issues[0].message);
                console.log(parsedData.error.issues[0].message);
                return;
            }
            const res = await axios.post("/api/code/submit-code", data);
            toast.success("Code submitted successfully");
            showConfetti();
            console.log("Code submitted successfully: ", res.data.submissionOutput);
            setSubmissionOutput(res.data.submissionOutput ?? null);
        }
        catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                toast.error(error.response.data.message || "Please check your code and try again. You can also ask the ANUX assistant for help.");
                console.log("Code submission error: ", error.response.data.message || "Please check your code and try again. You can also ask the ANUX assistant for help.");
            }
            else {
                toast.error("Error while submitting the code");
                console.log("Error while submitting the code ", error);
            }
        }
        finally {
            setIsSubmitLoading(false);
        }
    };
    if (!mounted) {
        return null;
    }
    return (_jsxs("div", { className: "w-full h-[calc(100vh-3rem)] px-3 py-2", children: [_jsx("div", { className: "w-full flex justify-center items-center absolute top-1.5 left-0", children: _jsxs("div", { className: "flex gap-1", children: [_jsx(Button, { onClick: handleCodeRun, disabled: (session?.user ? false : true) || isCodeRunning, variant: "secondary", className: 'cursor-pointer relative z-40', children: isCodeRunning ? _jsx(Loader2, { className: 'resize-custom w-5 animate-spin' }) : _jsx(Play, {}) }), _jsx(Button, { disabled: session?.user ? false : true, onClick: handleCodeSubmission, variant: "secondary", className: 'w-30 cursor-pointer relative z-40 text-base flex items-center gap-2 font-semibold', children: isSubmitLoading ? _jsxs(_Fragment, { children: [_jsx(Loader2, { className: 'resize-custom w-5 animate-spin' }), "Running"] }) : _jsxs(_Fragment, { children: [_jsx(CloudUpload, { className: 'resize-custom w-5' }), " Submit"] }) }), _jsx(Button, { onClick: () => setCurrentTab("chatBot"), disabled: session?.user ? false : true, variant: "secondary", className: 'cursor-pointer relative z-40', children: _jsx(Sparkles, {}) })] }) }), _jsxs(ResizablePanelGroup, { direction: "horizontal", className: "w-full gap-1", children: [_jsxs(ResizablePanel, { defaultSize: 50, minSize: 31, className: 'rounded-md bg-[var(--sidebar-accent)] border', children: [_jsx(ProblemPageNavigation, { currentTab: currentTab, setCurrentTab: setCurrentTab }), _jsxs(ScrollArea, { className: 'relative w-full h-[calc(100vh-3.5rem-3rem)]', children: [!problemInfo && _jsxs("div", { style: { background: "var(--card)" }, className: 'absolute left-0 top-0 w-full h-full z-[90] p-4', children: [_jsx(Skeleton, { className: "h-8 w-36 rounded-md" }), _jsx(Skeleton, { className: "h-8 w-[18rem] rounded-md mt-10" }), _jsx(Skeleton, { className: "h-48 w-full rounded-md mt-4" }), _jsx(Skeleton, { className: "h-52 w-full rounded-md mt-4" })] }), (problemInfo && currentTab === "description") && _jsx(ProblemPageDescription, { problemInfo: problemInfo, session: session }), (problemInfo && currentTab === "solutions") && _jsx(ProblemPageSoluction, { problemId: problemId?.toString() || "" }), (problemInfo && currentTab === "submissions") && _jsx(ProblemPageSubmission, { theme: theme, problemInfo: problemInfo, setCurrentTab: setCurrentTab, setSubmissionOutput: setSubmissionOutput }), (problemInfo && currentTab === "testResult") && _jsx(ProblemPageTestResult, { codeOutput: codeOutput, isCodeRunning: isCodeRunning, theme: theme, problemInfo: problemInfo, session: session, submissionOutput: submissionOutput, setSubmissionOutput: setSubmissionOutput }), (problemInfo && currentTab === "chatBot") && _jsx(ProblemPageAiTab, { sourceCode: sourceCode, theme: theme }), _jsx(ProblemSideFooter, {})] })] }), _jsx(ResizableHandle, {}), _jsx(ResizablePanel, { defaultSize: 50, minSize: 30, className: 'rounded-md', children: _jsx(ProblemPageCodeEditor, { theme: theme, selectedLanguage: selectedLanguage, setSelectedLanguage: setSelectedLanguage, setSelectedLanguageCode: setSelectedLanguageCode, sourceCode: sourceCode, setSourceCode: setSourceCode }) })] })] }));
}
