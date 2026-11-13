
"use client";

import React, { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";

import {
    Bookmark,
    ChevronDown,
    CodeXml,
    Copy,
    Maximize2,
    Minimize2,
    RotateCcw,
} from "lucide-react";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { toast } from "sonner";

import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

// Supported languages and Judge0 IDs
const codingLanguages = {
    C: {
        compilerId: "c",
        apiId: 50,
    },
    "C++": {
        compilerId: "cpp",
        apiId: 54,
    },
    Java: {
        compilerId: "java",
        apiId: 62,
    },
    Javascript: {
        compilerId: "javascript",
        apiId: 93,
    },
    Python: {
        compilerId: "python",
        apiId: 71,
    },
};

// Language-specific starter templates
const starterTemplates = {
    C: `#include <stdio.h>

int main() {
    // Write your code here

    return 0;
}`,

    "C++": `#include <bits/stdc++.h>
using namespace std;

int main() {
    // Write your code here

    return 0;
}`,

    Java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        // Write your code here

        sc.close();
    }
}`,

    Javascript: `const fs = require("fs");

const input = fs.readFileSync(0, "utf8").trim();

// Write your code here

`,

    Python: `import sys

def main():
    input_data = sys.stdin.read().strip()

    # Write your code here


if __name__ == "__main__":
    main()
`,
};

export default function ProblemPageCodeEditor({
    theme,
    selectedLanguage,
    setSelectedLanguage,
    setSelectedLanguageCode,
    sourceCode,
    setSourceCode,
    problemInfo,
}) {
    const [isFullScreen, setIsFullScreen] = useState(false);

    // Generate starter code
    const getStarterCode = (language) => {
        return starterTemplates[language] || starterTemplates["C++"];
    };

    // Initialize editor after problem data loads.
    // Also update the language-specific starter code.
    useEffect(() => {
        if (!problemInfo) return;

        const languageConfig = codingLanguages[selectedLanguage];

        if (!languageConfig) return;

        setSelectedLanguageCode(languageConfig.apiId);

        setSourceCode((currentCode) => {
            // Don't overwrite existing code when the same language
            // is selected or when the user already has code.
            if (currentCode?.trim()) {
                return currentCode;
            }

            return getStarterCode(selectedLanguage);
        });
    }, [problemInfo, selectedLanguage]);

    // Reset editor to starter code
    const handleResetCode = () => {
        setSourceCode(getStarterCode(selectedLanguage));
        toast.success("Editor reset successfully");
    };

    // Copy editor code
    const handleCopyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(sourceCode || "");
            toast.success("Code copied successfully");
        } catch (error) {
            console.error("Copy error:", error);
            toast.error("Unable to copy code");
        }
    };

    // Fullscreen handling
    const handleFullScreen = async () => {
        try {
            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (error) {
            console.error("Fullscreen error:", error);
            toast.error("Unable to change fullscreen mode");
        }
    };

    // Track fullscreen state
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullScreen(!!document.fullscreenElement);
        };

        document.addEventListener(
            "fullscreenchange",
            handleFullscreenChange
        );

        return () => {
            document.removeEventListener(
                "fullscreenchange",
                handleFullscreenChange
            );
        };
    }, []);

    // Change programming language
    const handleLanguageChange = (language) => {
        if (!codingLanguages[language]) return;

        if (language === selectedLanguage) return;

        setSelectedLanguage(language);
        setSelectedLanguageCode(codingLanguages[language].apiId);

        // Load a fresh template for the selected language
        setSourceCode(getStarterCode(language));
    };

    const currentLanguage =
        codingLanguages[selectedLanguage] || codingLanguages["C++"];

    return (
        <div className="w-full h-full flex flex-col bg-[var(--sidebar-accent)]">

            {/* Editor Header */}
            <div className="w-full flex justify-between items-center px-3 py-2 border-b">

                <div className="flex gap-2 items-center">
                    <CodeXml className="text-green-500 w-5 h-5" />

                    <h1 className="font-semibold">
                        Code
                    </h1>
                </div>

                <div className="flex items-center gap-3">

                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                type="button"
                                onClick={handleFullScreen}
                                className="cursor-pointer"
                            >
                                {isFullScreen ? (
                                    <Minimize2 className="w-4 h-4" />
                                ) : (
                                    <Maximize2 className="w-4 h-4" />
                                )}
                            </button>
                        </TooltipTrigger>

                        <TooltipContent>
                            {isFullScreen
                                ? "Exit Fullscreen"
                                : "Fullscreen"}
                        </TooltipContent>
                    </Tooltip>

                </div>
            </div>

            {/* Language and Editor Controls */}
            <div
                className="w-full h-10 px-3 flex items-center justify-between"
                style={{ background: "var(--card)" }}
            >

                {/* Language Selector */}
                <DropdownMenu>

                    <DropdownMenuTrigger className="flex items-center gap-2 outline-none hover:bg-[var(--sidebar-accent)] px-2 py-1 rounded cursor-pointer">
                        <span>{selectedLanguage}</span>

                        <ChevronDown className="w-4 h-4" />
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="start">

                        {Object.keys(codingLanguages).map((language) => (
                            <DropdownMenuItem
                                key={language}
                                onSelect={() =>
                                    handleLanguageChange(language)
                                }
                            >
                                {language}
                            </DropdownMenuItem>
                        ))}

                    </DropdownMenuContent>

                </DropdownMenu>

                {/* Editor Actions */}
                <div className="flex items-center gap-4">

                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button type="button">
                                <Bookmark className="w-4 h-4 cursor-pointer" />
                            </button>
                        </TooltipTrigger>

                        <TooltipContent>
                            Bookmark
                        </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                type="button"
                                onClick={handleCopyToClipboard}
                            >
                                <Copy className="w-4 h-4 cursor-pointer" />
                            </button>
                        </TooltipTrigger>

                        <TooltipContent>
                            Copy Code
                        </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                type="button"
                                onClick={handleResetCode}
                            >
                                <RotateCcw className="w-4 h-4 cursor-pointer" />
                            </button>
                        </TooltipTrigger>

                        <TooltipContent>
                            Reset Editor
                        </TooltipContent>
                    </Tooltip>

                </div>
            </div>

            {/* Monaco Code Editor */}
            <div className="flex-1 min-h-0 w-full">

                <Editor
                    height="100%"
                    language={currentLanguage.compilerId}
                    value={sourceCode}
                    onChange={(value) => setSourceCode(value ?? "")}
                    theme={theme === "light" ? "light" : "vs-dark"}
                    loading={
                        <div className="p-4 text-sm text-gray-400">
                            Loading code editor...
                        </div>
                    }
                    options={{
                        automaticLayout: true,
                        minimap: {
                            enabled: false,
                        },
                        fontSize: 14,
                        fontFamily: "JetBrains Mono, monospace",
                        fontLigatures: true,
                        lineNumbers: "on",
                        scrollBeyondLastLine: false,
                        tabSize: 4,
                        insertSpaces: true,
                        wordWrap: "on",
                        padding: {
                            top: 12,
                            bottom: 12,
                        },
                        suggestOnTriggerCharacters: true,
                        quickSuggestions: true,
                        formatOnPaste: true,
                        formatOnType: true,
                        bracketPairColorization: {
                            enabled: true,
                        },
                        cursorBlinking: "smooth",
                        smoothScrolling: true,
                        mouseWheelZoom: true,
                        readOnly: false,
                    }}
                />

            </div>
        </div>
    );
}
