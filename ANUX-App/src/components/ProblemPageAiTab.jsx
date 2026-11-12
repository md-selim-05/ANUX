"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { History, Loader2, Plus, SendHorizontal, Sparkles } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Button } from './ui/button';
import { ScrollArea } from "@/components/ui/scroll-area";
import ProblemPageInputOutputMessage from './ProblemPageInputOutputMessage';
import { chatOutputValidation } from '@/schemas/chatOutputSchema';
import { toast } from 'sonner';
import axios from 'axios';
export default function ProblemPageAiTab({ sourceCode, theme }) {
    const [chats, setChats] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState({
        input: "",
        output: ""
    });
    const scrollRef = useRef(null);
    const handleTextAreaChange = (e) => {
        setMessage({
            input: e.target.value,
            output: ""
        });
    };
    const handleChatOutput = async () => {
        const data = {
            inputMessage: message.input,
            sourceCode
        };
        setMessage({
            input: "",
            output: ""
        });
        const parsedData = chatOutputValidation.safeParse(data);
        if (!parsedData.success) {
            toast.error(parsedData.error.issues[0].message);
            console.log(parsedData.error.issues[0].message);
            return;
        }
        setChats(prev => [...prev, { input: data.inputMessage, output: "" }]);
        setIsSubmitting(true);
        try {
            const result = await axios.post("/api/code/chat-output", data);
            // add output into chats
            setChats(prev => {
                const newChats = [...prev];
                newChats[newChats.length - 1].output = result.data.output || "";
                return newChats;
            });
        }
        catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                toast.error("Chat output route error: ", error.response.data.message);
                console.log("Chat output route error: ", error.response.data.message);
            }
            else {
                toast.error("Error in chat output route");
                console.log("Error in chat output route: ", error);
            }
        }
        finally {
            setIsSubmitting(false);
        }
    };
    // since scrollArea is a shadcn element we have to change the scroll bottom code
    useEffect(() => {
        const scroll = scrollRef.current?.querySelector("[data-radix-scroll-area-viewport]");
        if (scroll) {
            scroll.scrollTop = scroll.scrollHeight;
        }
    }, [chats]);
    return (_jsxs("div", { style: { background: "var(--card)" }, className: 'w-full min-h-[calc(100vh-6.5rem)] flex flex-col', children: [_jsxs("div", { className: "w-full flex justify-between items-center border-b py-3 px-4", children: [_jsxs("h1", { className: 'flex items-center gap-3 font-semibold ', children: [_jsx(Sparkles, { className: 'resize-custom w-5 text-emerald-400' }), " ANUX Assistant"] }), _jsxs("div", { className: "flex gap-4 items-center", children: [_jsx(Plus, { className: `resize-custom w-5 ${theme === "dark" ? 'text-neutral-400' : ''}` }), _jsx(History, { className: `resize-custom w-5 ${theme === "dark" ? 'text-neutral-400' : ''}` })] })] }), _jsxs("div", { className: "w-full h-[calc(100vh-10rem)] pt-4 pb-8 px-2", children: [_jsxs(ScrollArea, { ref: scrollRef, className: "w-full h-[70%] pb-1 px-6", children: [chats.length === 0 &&
                                _jsxs("div", { className: "w-full h-[21rem] flex flex-col justify-center items-center", children: [_jsx("img", { src: "/emoji.png", alt: "", className: "w-20 mb-4" }), _jsx("h2", { className: "text-gray-500", children: "Stuck? ANUX can guide you through every line." }), _jsx("h2", { className: "text-gray-500", children: "Ask ANUX to explain any part of your code." }), _jsx("h2", { className: "text-gray-500", children: "Ask ANUX for a hint." }), _jsx("h2", { className: "text-orange-400", children: "Explore premium features" })] }), _jsx(ProblemPageInputOutputMessage, { chats: chats, isSubmitting: isSubmitting })] }), _jsx("div", { className: "w-full h-[30%] flex justify-center", children: _jsxs("div", { className: "w-[42rem] h-full flex justify-center items-start relative border-2 border-emerald-600 rounded-lg py-3", children: [_jsx("textarea", { onChange: handleTextAreaChange, className: 'w-[40rem] h-20 resize-none outline-none', placeholder: 'Ask the ANUX assistant for guidance\u2026 no need to send your code.', value: message.input }), _jsxs("div", { className: "w-full absolute bottom-0 left-0  flex justify-between items-center px-4 py-1", children: [_jsxs("div", { className: "w-30 border flex items-center justify-between py-1.5 px-3 rounded-full", children: [_jsx("img", { src: "/gemini logo.png", alt: "", className: "w-7 h-7 bg-white rounded-full p-0.5" }), _jsx("h3", { className: "", children: "Gemini" })] }), _jsx(Button, { onClick: handleChatOutput, disabled: isSubmitting, variant: "outline", className: 'w-9 h-9 rounded-full p-1 cursor-pointer', children: !isSubmitting ? _jsx(SendHorizontal, { className: 'resize-custom w-6 -rotate-90 text-gray-500' }) :
                                                _jsx(Loader2, { className: 'resize-custom w-6 -rotate-90 animate-spin text-gray-500' }) })] })] }) })] })] }));
}
