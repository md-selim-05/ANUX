"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import MDEditor from '@uiw/react-md-editor';
import { Loader2, Send } from 'lucide-react';
import React, { Suspense, useEffect, useState } from 'react';
import { Form, FormControl, FormField, FormItem, FormMessage, } from "@/components/ui/form";
import { useForm } from 'react-hook-form';
import { solutionValidation } from '@/schemas/solutiionSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import { toast } from 'sonner';
import Link from 'next/link';
function AddSolutionPage() {
    const [mounted, setMounted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submission, setSubmission] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const searchParams = useSearchParams();
    const submissionId = searchParams.get("id");
    const router = useRouter();
    const form = useForm({
        resolver: zodResolver(solutionValidation),
        defaultValues: {
            problemId: "",
            title: "",
            tags: [""],
            explanation: `### Explanation:\n\n> Describe your first thoughts on how to solve this problem.\n\n### Intuition\n\n> Describe your approach to solving the problem.\n\n### Approach\n\n> Add your time complexity here, e.g. $$O(n)$$ \n\n### Complexity\n\n- #### Time complexity:\n\n- - > Add your time complexity here, e.g. $$O(n)$$\n\n- #### Space complexity:\n\n- - > Add your space complexity here, e.g. $$O(n)$$\n\n\n\n<br>\n\n### Code\n\n\`\`\`\n${""}\n\`\`\``,
            sourceCode: "",
        }
    });
    const onSubmit = async (data) => {
        setIsSubmitting(true);
        if (!submission) {
            toast.error("Submission information required");
            return;
        }
        try {
            const res = await axios.post("/api/solution/add-solution", data);
            toast.success("Solution added successfully");
            router.replace(`/problem/${submission?.problemId}`);
        }
        catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                toast.error(error.response.data.message || "Something went wrong while submitting solution");
                console.log(error.response.data.message || "Something went wrong while submitting solution");
            }
            else {
                console.log("Error while submitting solution: ", error);
                toast.error("Error while submitting solution");
            }
        }
        finally {
            setIsSubmitting(false);
        }
    };
    // const allValues = form.watch()
    const allTags = form.watch("tags");
    const explanationValue = form.watch("explanation");
    const fetchSubmissionDetails = async () => {
        if (!mounted)
            return;
        setIsLoading(true);
        try {
            const res = await axios.get(`/api/code/get-submission?submissionId=${submissionId}`);
            if (!res.data.success)
                return;
            setSubmission(res.data.submissionDetails);
            form.reset({
                problemId: res.data.submissionDetails.problemId,
                title: "",
                tags: [""],
                explanation: `### Explanation:\n\n> Describe your first thoughts on how to solve this problem.\n\n### Intuition\n\n> Describe your approach to solving the problem.\n\n### Approach\n\n> Add your time complexity here, e.g. $$O(n)$$ \n\n### Complexity\n\n- #### Time complexity:\n\n- - > Add your time complexity here, e.g. $$O(n)$$\n\n- #### Space complexity:\n\n- - > Add your space complexity here, e.g. $$O(n)$$\n\n\n\n<br>\n\n### Code\n\n\`\`\`\n${res.data.submissionDetails?.sourceCode || ""}\n\`\`\``,
                sourceCode: res.data.submissionDetails?.sourceCode || "",
            });
        }
        catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                toast.error(error.response.data.message || "Problem occur while fetching submission details");
                console.log(error.response.data.message || "Problem occur while fetching submission details");
            }
            else {
                console.log("Error in solution fetching route", error);
                toast.error("Error in solutiion fetching route");
            }
        }
        finally {
            setIsLoading(false);
        }
    };
    useEffect(() => {
        fetchSubmissionDetails();
    }, [mounted]);
    useEffect(() => {
        if (!mounted)
            return;
    }, [mounted]);
    useEffect(() => setMounted(true), []);
    if (!mounted)
        return null;
    return (_jsx("div", { className: 'w-full flex justify-center', children: _jsx("div", { style: { background: "var(--card)" }, className: "w-[90%] h-full px-4", children: _jsx(Form, { ...form, children: _jsxs("form", { onSubmit: form.handleSubmit(onSubmit), children: [_jsxs("div", { className: "flex items-center gap-4 mt-4 border-b-2", children: [_jsx(FormField, { name: "title", control: form.control, render: ({ field }) => (_jsxs(FormItem, { className: 'w-full', children: [_jsx(FormControl, { children: _jsx(Input, { placeholder: 'Enter your title', ...field, className: 'customTransparent text-2xl h-14 border-none focus-visible:ring-[0px]' }) }), _jsx(FormMessage, {})] })) }), _jsxs("div", { className: "flex w-[18%] justify-between", children: [_jsx(Link, { href: `/problem/${submission?.problemId}`, children: _jsx(Button, { type: 'button', variant: "outline", className: 'w-24 font-semibold h-10 cursor-pointer', children: "Cancel" }) }), _jsx(Button, { disabled: isSubmitting, className: 'w-24 bg-green-400 text-white font-semibold h-10 cursor-pointer hover:bg-green-500 disabled:bg-green-500', children: isSubmitting ? _jsxs(_Fragment, { children: [_jsx(Loader2, { className: 'animate-spin resize-custom w-5' }), " Wait"] }) : _jsxs(_Fragment, { children: [_jsx(Send, {}), " Post"] }) })] })] }), _jsxs("div", { className: "w-full", children: [_jsx("div", { className: "relative w-full h-10 flex items-center gap-2 px-2 truncate", children: allTags.length > 0 && allTags.filter((value) => value !== "").map((value, index) => _jsx("h2", { className: "bg-[var(--sidebar-accent)] px-6 h-8 rounded-full flex items-center justify-center border", children: value }, index)) }), _jsx(FormField, { name: "tags", control: form.control, render: ({ field }) => (_jsxs(FormItem, { className: 'w-full', children: [_jsx(FormControl, { children: _jsx(Input, { placeholder: 'Tags (add space seperated tags)', value: Array.isArray(field.value) ? field.value.join(" ") : field.value, onChange: (e) => {
                                                        const inputValue = e.target.value;
                                                        const tagsArray = inputValue.split(" ").map(tag => tag.trim());
                                                        form.setValue("tags", tagsArray);
                                                    }, className: 'customTransparent h-12 focus-visible:ring-[0px] border-none' }) }), _jsx(FormMessage, {})] })) })] }), _jsxs("div", { className: "w-full h-[calc(100vh-5.5rem)] flex gap-2 mt-4", children: [_jsx(ScrollArea, { className: "w-1/2 h-full rounded-md", children: _jsx(FormField, { name: "explanation", control: form.control, render: ({ field }) => (_jsxs(FormItem, { className: 'w-full', children: [_jsx(MDEditor, { value: field.value, onChange: (value) => field.onChange(value || ""), height: "100%", preview: 'edit', hideToolbar: true, className: 'p-2 w-full customTextWhite' }), _jsx(FormMessage, {})] })) }) }), _jsx(ScrollArea, { className: "w-1/2 h-full rounded-md", children: _jsx(MDEditor.Markdown, { source: explanationValue, className: 'markdown-body customTextWhite min-h-full p-4' }) })] })] }) }) }) }));
}
export default function Page() {
    return (_jsx(Suspense, { fallback: _jsx("div", { className: "flex min-h-[calc(100vh-3rem)] items-center justify-center text-sm text-neutral-500", children: "Loading solution editor..." }), children: _jsx(AddSolutionPage, {}) }));
}
