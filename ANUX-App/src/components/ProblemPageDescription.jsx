
"use client";

import React, { useEffect, useState } from "react";
import MDEditor from "@uiw/react-md-editor";
import { CircleCheckBig, Lock, Tag } from "lucide-react";
import ProblemPageCollapseButton from "./ProblemPageCollapseButton";
import { useTheme } from "next-themes";
import axios from "axios";
import { toast } from "sonner";

export default function ProblemPageDescription({ problemInfo, session }) {
    const { theme } = useTheme();

    const [fullUserInfo, setFullUserInfo] = useState(null);

    useEffect(() => {
        const fetchUserInfo = async () => {
            if (!session?.user?._id) return;

            try {
                const res = await axios.get(
                    `/api/user/get-user?userId=${session.user._id}`
                );

                setFullUserInfo(res.data.user || null);
            } catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    console.error(
                        "Problem while fetching user info:",
                        error.response.data.message
                    );
                    toast.error(error.response.data.message);
                } else {
                    console.error("Error while fetching user info:", error);
                    toast.error("Error while fetching user info");
                }
            }
        };

        fetchUserInfo();
    }, [session]);

    // Check whether the current user has solved this problem
    const isProblemSolved = () => {
        if (!fullUserInfo?.solvedQuestions || !problemInfo?._id) {
            return false;
        }

        return fullUserInfo.solvedQuestions.some((question) => {
            const solvedId = question._id || question.id;
            return String(solvedId) === String(problemInfo._id);
        });
    };

    const problemColors = {
        Easy: "text-green-500",
        Medium: "text-yellow-400",
        Hard: "text-red-500",
    };

    // Properly separate all three Markdown sections
    const problemContent = [
        problemInfo?.description,
        problemInfo?.examples,
        problemInfo?.constraints,
    ]
        .filter((section) => section && section.trim())
        .join("\n\n---\n\n");

    if (!problemInfo) {
        return (
            <div className="w-full h-full flex items-center justify-center">
                Loading problem...
            </div>
        );
    }

    return (
        <div
            style={{ background: "var(--card)" }}
            className="w-full h-full flex flex-col p-4 pb-12"
        >
            {/* Problem Title and Solved Status */}
            <div className="w-full flex justify-between items-center">
                <h1 className="text-2xl font-bold w-[90%] truncate">
                    {problemInfo.title}
                </h1>

                {isProblemSolved() && (
                    <h1 className="w-[10%] flex items-center gap-1 text-gray-400 text-sm">
                        Solved
                        <CircleCheckBig className="resize-custom w-4 text-yellow-500" />
                    </h1>
                )}
            </div>

            {/* Difficulty, Topics and Companies */}
            <div className="w-full flex flex-wrap gap-2 mt-10">
                <div
                    className={`text-sm px-2.5 py-1 rounded-full bg-[var(--sidebar-accent)] ${
                        problemColors[problemInfo.level] || "text-gray-400"
                    }`}
                >
                    {problemInfo.level}
                </div>

                <div className="flex gap-1 items-center text-sm px-2.5 py-1 rounded-full bg-[var(--sidebar-accent)]">
                    <Tag className="resize-custom w-4" />
                    Topics
                </div>

                <div className="flex gap-1 items-center text-sm px-2.5 py-1 rounded-full bg-[var(--sidebar-accent)] text-orange-400">
                    <Lock className="resize-custom w-4" />
                    Companies
                </div>
            </div>

            {/* Problem Description, Examples and Constraints */}
            <div className="text w-full mt-4">
                <MDEditor.Markdown
                    source={problemContent}
                    className="markdown-body customTextWhite w-full"
                    style={{
                        background: "var(--card)",
                    }}
                    rehypeRewrite={(node) => {
                        if (
                            node.tagName === "pre" ||
                            node.tagName === "code"
                        ) {
                            node.properties.className = [
                                ...(node.properties.className || []),
                                "problem-code-block",
                            ];
                        }
                    }}
                />
            </div>

            {/* Topics, Companies and Similar Questions */}
            <ProblemPageCollapseButton problemInfo={problemInfo} />

            {/* Footer */}
            <p
                className={`${
                    theme === "dark" ? "text-neutral-400" : ""
                } text-xs font-semibold mt-8`}
            >
                Copyright © {new Date().getFullYear()} ANUX (Next JS Project
                Created by DevWorld). All rights reserved.
            </p>
        </div>
    );
}
