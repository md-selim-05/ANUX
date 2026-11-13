
"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import {
    ResizableHandle,
    ResizablePanel,
    ResizablePanelGroup,
} from "@/components/ui/resizable";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

import ProblemPageNavigation from "@/components/ProblemPageNavigation";
import ProblemSideFooter from "@/components/ProblemPageSideFooter";
import ProblemPageDescription from "@/components/ProblemPageDescription";
import ProblemPageCodeEditor from "@/components/ProblemPageCodeEditor";
import ProblemPageSoluction from "@/components/ProblemPageSoluction";
import ProblemPageSubmission from "@/components/ProblemPageSubmission";
import ProblemPageTestResult from "@/components/ProblemPageTestResult";
import ProblemPageAiTab from "@/components/ProblemPageAiTab";

import { databaseId } from "@/schemas/similarQuestionSchema";
import { codeRunValidation } from "@/schemas/codeRunSchema";
import { codeSubmissionValidation } from "@/schemas/codeSubmissionSchema";

import { useTheme } from "next-themes";
import { useSession } from "next-auth/react";

import {
    CloudUpload,
    Loader2,
    Play,
    Sparkles,
} from "lucide-react";

import { toast } from "sonner";
import axios from "axios";
import confetti from "canvas-confetti";

export default function Page() {
    const params = useParams();
    const problemId = params?.problemId;

    const { theme } = useTheme();
    const { data: session } = useSession();

    // Application state
    const [mounted, setMounted] = useState(false);

    const [problemInfo, setProblemInfo] = useState(null);

    // Code editor state
    const [sourceCode, setSourceCode] = useState("");
    const [selectedLanguage, setSelectedLanguage] = useState("C++");
    const [selectedLanguageCode, setSelectedLanguageCode] = useState(54);

    // Execution state
    const [isCodeRunning, setIsCodeRunning] = useState(false);
    const [isSubmitLoading, setIsSubmitLoading] = useState(false);

    // Navigation and result state
    const [currentTab, setCurrentTab] = useState("description");
    const [codeOutput, setCodeOutput] = useState(null);
    const [submissionOutput, setSubmissionOutput] = useState(null);

    // Initialize component
    useEffect(() => {
        setMounted(true);
    }, []);

    // Fetch problem details
    useEffect(() => {
        if (!mounted || !problemId) return;

        let cancelled = false;

        const fetchProblemDetails = async () => {
            try {
                const parsedData = databaseId.safeParse(problemId);

                if (!parsedData.success) {
                    toast.error("Invalid Problem ID");
                    console.error("Invalid Problem ID:", problemId);
                    return;
                }

                const res = await axios.get(
                    `/api/problem/get-problem?problemId=${encodeURIComponent(problemId)}`
                );

                if (cancelled) return;

                setProblemInfo(res.data.problem || null);

                // Reset editor and results when opening another problem
                setSourceCode("");
                setCodeOutput(null);
                setSubmissionOutput(null);
                setCurrentTab("description");

            } catch (error) {
                if (cancelled) return;

                if (axios.isAxiosError(error) && error.response) {
                    toast.error(
                        error.response.data.message ||
                        "Unable to fetch problem details"
                    );

                    console.error(
                        "Problem fetching route error:",
                        error.response.data.message
                    );
                } else {
                    toast.error("Error while fetching problem details");
                    console.error("Problem fetching error:", error);
                }
            }
        };

        fetchProblemDetails();

        return () => {
            cancelled = true;
        };
    }, [mounted, problemId]);

    // Run code against test cases
    const handleCodeRun = async () => {
        if (!problemInfo || !session) {
            toast.error("Please login to run your code");
            return;
        }

        setIsCodeRunning(true);
        setCurrentTab("testResult");
        setCodeOutput(null);
        setSubmissionOutput(null);

        try {
            const data = {
                sourceCode,
                languageId: selectedLanguageCode,
                testCases: problemInfo.testCases,
            };

            const parsedData = codeRunValidation.safeParse(data);

            if (!parsedData.success) {
                toast.error(parsedData.error.issues[0].message);
                console.error(parsedData.error.issues[0].message);
                return;
            }

            const res = await axios.post(
                "/api/code/run-code",
                data
            );

            toast.success("Code executed successfully");

            console.log("Code output:", res.data.results);

            setCodeOutput(res.data.results ?? null);

        } catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                const message =
                    error.response.data.message ||
                    "Please check your code and try again. You can also ask the ANUX assistant for help.";

                console.error("Code run error:", message);
                toast.error(message);

                setCurrentTab("chatBot");
            } else {
                console.error("Error while running code:", error);
                toast.error("Error while running the code");
            }
        } finally {
            setIsCodeRunning(false);
        }
    };

    // Celebration animation after submission
    const showConfetti = () => {
        confetti({
            particleCount: 200,
            spread: 100,
            origin: {
                y: 0.65,
            },
        });
    };

    // Submit code
    const handleCodeSubmission = async () => {
        if (!problemInfo || !session) {
            toast.error("Please login to submit your code");
            return;
        }

        setIsSubmitLoading(true);

        try {
            const data = {
                userId: session?.user?._id,
                language: selectedLanguage,
                problemId: problemInfo._id,
                sourceCode,
                languageId: selectedLanguageCode,
                testCases: problemInfo.testCases,
            };

            const parsedData = codeSubmissionValidation.safeParse(data);

            if (!parsedData.success) {
                toast.error(parsedData.error.issues[0].message);
                console.error(parsedData.error.issues[0].message);
                return;
            }

            const res = await axios.post(
                "/api/code/submit-code",
                data
            );

            toast.success("Code submitted successfully");

            showConfetti();

            console.log(
                "Code submitted successfully:",
                res.data.submissionOutput
            );

            setSubmissionOutput(res.data.submissionOutput ?? null);
            setCurrentTab("submissions");

        } catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                const message =
                    error.response.data.message ||
                    "Please check your code and try again. You can also ask the ANUX assistant for help.";

                toast.error(message);
                console.error("Code submission error:", message);
            } else {
                toast.error("Error while submitting the code");
                console.error("Submission error:", error);
            }
        } finally {
            setIsSubmitLoading(false);
        }
    };

    // Prevent hydration mismatch
    if (!mounted) {
        return null;
    }

    return (
        <div className="w-full h-[calc(100vh-3rem)] px-3 py-2">

            {/* Top Action Buttons */}
            <div className="w-full flex justify-center items-center absolute top-1.5 left-0 z-40 pointer-events-none">
                <div className="flex gap-1 pointer-events-auto">

                    {/* Run */}
                    <Button
                        onClick={handleCodeRun}
                        disabled={!session?.user || isCodeRunning || !problemInfo}
                        variant="secondary"
                        className="cursor-pointer relative z-40"
                        title="Run Code"
                    >
                        {isCodeRunning ? (
                            <Loader2 className="w-5 animate-spin" />
                        ) : (
                            <Play />
                        )}
                    </Button>

                    {/* Submit */}
                    <Button
                        disabled={
                            !session?.user ||
                            isSubmitLoading ||
                            !problemInfo
                        }
                        onClick={handleCodeSubmission}
                        variant="secondary"
                        className="w-30 cursor-pointer relative z-40 text-base flex items-center gap-2 font-semibold"
                    >
                        {isSubmitLoading ? (
                            <>
                                <Loader2 className="w-5 animate-spin" />
                                Running
                            </>
                        ) : (
                            <>
                                <CloudUpload className="w-5" />
                                Submit
                            </>
                        )}
                    </Button>

                    {/* AI Assistant */}
                    <Button
                        onClick={() => setCurrentTab("chatBot")}
                        disabled={!session?.user}
                        variant="secondary"
                        className="cursor-pointer relative z-40"
                        title="Ask ANUX AI"
                    >
                        <Sparkles />
                    </Button>

                </div>
            </div>

            {/* Main Resizable Layout */}
            <ResizablePanelGroup
                direction="horizontal"
                className="w-full h-full gap-1"
            >

                {/* Left Panel */}
                <ResizablePanel
                    defaultSize={50}
                    minSize={31}
                    className="rounded-md bg-[var(--sidebar-accent)] border"
                >
                    <ProblemPageNavigation
                        currentTab={currentTab}
                        setCurrentTab={setCurrentTab}
                    />

                    <ScrollArea className="relative w-full h-[calc(100vh-3.5rem-3rem)]">

                        {/* Loading Skeleton */}
                        {!problemInfo && (
                            <div
                                style={{ background: "var(--card)" }}
                                className="absolute left-0 top-0 w-full h-full z-[90] p-4"
                            >
                                <Skeleton className="h-8 w-36 rounded-md" />
                                <Skeleton className="h-8 w-[18rem] rounded-md mt-10" />
                                <Skeleton className="h-48 w-full rounded-md mt-4" />
                                <Skeleton className="h-52 w-full rounded-md mt-4" />
                            </div>
                        )}

                        {/* Problem Description */}
                        {problemInfo && currentTab === "description" && (
                            <ProblemPageDescription
                                problemInfo={problemInfo}
                                session={session}
                            />
                        )}

                        {/* Solutions */}
                        {problemInfo && currentTab === "solutions" && (
                            <ProblemPageSoluction
                                problemId={problemId?.toString() || ""}
                            />
                        )}

                        {/* Submissions */}
                        {problemInfo && currentTab === "submissions" && (
                            <ProblemPageSubmission
                                theme={theme}
                                problemInfo={problemInfo}
                                setCurrentTab={setCurrentTab}
                                setSubmissionOutput={setSubmissionOutput}
                            />
                        )}

                        {/* Test Results */}
                        {problemInfo && currentTab === "testResult" && (
                            <ProblemPageTestResult
                                codeOutput={codeOutput}
                                isCodeRunning={isCodeRunning}
                                theme={theme}
                                problemInfo={problemInfo}
                                session={session}
                                submissionOutput={submissionOutput}
                                setSubmissionOutput={setSubmissionOutput}
                            />
                        )}

                        {/* AI Assistant */}
                        {problemInfo && currentTab === "chatBot" && (
                            <ProblemPageAiTab
                                sourceCode={sourceCode}
                                theme={theme}
                            />
                        )}

                        <ProblemSideFooter />

                    </ScrollArea>
                </ResizablePanel>

                <ResizableHandle />

                {/* Right Panel - Code Editor */}
                <ResizablePanel
                    defaultSize={50}
                    minSize={30}
                    className="rounded-md"
                >
                    <ProblemPageCodeEditor
                        theme={theme}
                        selectedLanguage={selectedLanguage}
                        setSelectedLanguage={setSelectedLanguage}
                        setSelectedLanguageCode={setSelectedLanguageCode}
                        sourceCode={sourceCode}
                        setSourceCode={setSourceCode}
                        problemInfo={problemInfo}
                    />
                </ResizablePanel>

            </ResizablePanelGroup>
        </div>
    );
}
