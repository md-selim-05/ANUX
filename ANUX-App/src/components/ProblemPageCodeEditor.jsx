import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Bookmark, ChevronUp, CodeXml, Copy, Maximize, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, } from "@/components/ui/dropdown-menu";
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipTrigger, } from "@/components/ui/tooltip";
export default function ProblemPageCodeEditor({ theme, selectedLanguage, setSelectedLanguage, setSelectedLanguageCode, sourceCode, setSourceCode }) {
    const [isFullScreen, setIsFullScreen] = useState(!document.fullscreenElement);
    const coddingLanguages = {
        "C": {
            "compilorId": "c",
            "apiId": 50
        },
        "C++": {
            "compilorId": "cpp",
            "apiId": 54
        },
        "Java": {
            "compilorId": "java",
            "apiId": 62
        },
        "Javascript": {
            "compilorId": "javascript",
            "apiId": 93
        },
        "Python": {
            "compilorId": "python",
            "apiId": 71
        }
    };
    useEffect(() => {
        const changeLanguageCode = () => {
            setSelectedLanguageCode(coddingLanguages[selectedLanguage].apiId);
            setSourceCode("");
        };
        changeLanguageCode();
    }, [selectedLanguage]);
    const handleResetCode = () => {
        setSourceCode("");
    };
    const handleFullScreen = () => {
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen();
            setIsFullScreen(!isFullScreen);
        }
    };
    const handleExitFullScreen = () => {
        if (document.fullscreenElement) {
            document.exitFullscreen();
            setIsFullScreen(!isFullScreen);
        }
    };
    const handleCopyToClipboard = () => {
        navigator.clipboard.writeText(sourceCode);
        toast.success("Copy to clipboard");
    };
    return (_jsxs("div", { className: "w-full h-full bg-[var(--sidebar-accent)]", children: [_jsxs("div", { className: "header", children: [_jsxs("div", { className: "w-full flex justify-between px-3 py-2", children: [_jsxs("div", { className: 'flex gap-2 items-center', children: [_jsx(CodeXml, { className: 'text-green-500' }), _jsx("h1", { className: '', children: "Code" })] }), _jsxs("div", { className: "flex items-center gap-4 px-2", children: [_jsxs(Tooltip, { children: [_jsx(TooltipTrigger, { children: isFullScreen ?
                                                    _jsx(Maximize, { onClick: handleFullScreen, className: 'resize-custom w-4 cursor-pointer' }) :
                                                    _jsx(Maximize, { onClick: handleExitFullScreen, className: 'resize-custom w-4 cursor-pointer' }) }), _jsx(TooltipContent, { className: `bg-[var(--sidebar-accent)] border ${theme === "dark" ? 'text-neutral-200 border-gray-600' : 'text-gray-600 border-gray-300'}`, children: isFullScreen ? 'Full screen' : 'Exit Full Screen' })] }), _jsx(ChevronUp, { className: 'resize-custom w-5 cursor-pointer' })] })] }), _jsxs("div", { style: { background: "var(--card)" }, className: `w-full h-6 px-3 py-4 flex items-center justify-between ${theme === "dark" ? 'text-neutral-400' : ''}`, children: [_jsxs(DropdownMenu, { children: [_jsxs(DropdownMenuTrigger, { className: 'flex items-center gap-2 outline-none transition-all duration-300 hover:bg-[var(--sidebar-accent)] px-1 rounded-sm cursor-pointer', children: [selectedLanguage, " ", _jsx(ChevronUp, { className: 'resize-custom w-4 rotate-180' })] }), _jsxs(DropdownMenuContent, { children: [_jsx(DropdownMenuItem, { onClickCapture: () => { setSelectedLanguage("C"); }, children: "C" }), _jsx(DropdownMenuItem, { onClickCapture: () => setSelectedLanguage("C++"), children: "C++" }), _jsx(DropdownMenuItem, { onClickCapture: () => setSelectedLanguage("Java"), children: "Java" }), _jsx(DropdownMenuItem, { onClickCapture: () => setSelectedLanguage("Javascript"), children: "Javascript" }), _jsx(DropdownMenuItem, { onClickCapture: () => setSelectedLanguage("Python"), children: "Python" })] })] }), _jsxs("div", { className: "flex gap-3", children: [_jsx(Bookmark, { className: 'resize-custom w-4' }), _jsxs(Tooltip, { children: [_jsx(TooltipTrigger, { children: _jsx(Copy, { onClick: handleCopyToClipboard, className: 'resize-custom w-4 cursor-pointer' }) }), _jsx(TooltipContent, { className: `bg-[var(--sidebar-accent)] border ${theme === "dark" ? 'text-neutral-200 border-gray-600' : 'text-gray-600 border-gray-300'}`, children: "Copy Code" })] }), _jsxs(Tooltip, { children: [_jsx(TooltipTrigger, { children: _jsx(RotateCcw, { onClick: handleResetCode, className: 'resize-custom w-4 cursor-pointer' }) }), _jsx(TooltipContent, { className: `bg-[var(--sidebar-accent)] border ${theme === "dark" ? 'text-neutral-200 border-gray-600' : 'text-gray-600 border-gray-300'}`, children: "Reset Editor" })] }), _jsxs(Tooltip, { children: [_jsx(TooltipTrigger, { children: isFullScreen ?
                                                    _jsx(Maximize2, { onClick: handleFullScreen, className: 'resize-custom w-4 ml-2 cursor-pointer' }) :
                                                    _jsx(Minimize2, { onClick: handleExitFullScreen, className: 'resize-custom w-4 ml-2 cursor-pointer' }) }), _jsx(TooltipContent, { className: `bg-[var(--sidebar-accent)] border ${theme === "dark" ? 'text-neutral-200 border-gray-600' : 'text-gray-600 border-gray-300'}`, children: isFullScreen ? 'Full screen' : 'Exit Full Screen' })] })] })] })] }), _jsx(Editor, { language: coddingLanguages[selectedLanguage].compilorId, value: sourceCode, onChange: (value) => setSourceCode(value ?? ""), theme: 'vs-dark', options: {
                    automaticLayout: true,
                    minimap: { enabled: false },
                    // optional, removes extra width
                    lineNumbers: "on",
                }, className: 'w-full h-[calc(100vh-8.7rem)]' })] }));
}
