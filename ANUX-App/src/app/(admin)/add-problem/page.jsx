"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import MDEditor from '@uiw/react-md-editor';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, } from "@/components/ui/form";
import { useTheme } from 'next-themes';
import { Input } from '@/components/ui/input';
import { Loader2, Trash2 } from 'lucide-react';
import { createProblemValidation } from '@/schemas/createProblemSchema';
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
export default function Page() {
    const [mounted, setMounted] = useState(false);
    const { theme, systemTheme, setTheme } = useTheme();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();
    // zod validation + react hook form
    const form = useForm({
        resolver: zodResolver(createProblemValidation),
        defaultValues: {
            title: "",
            level: "",
            description: "\nGiven an array of integers `nums` and an integer `target`, return the indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\n### Input format\n\n- The program takes two lines of input\n\n- The first line contains all the elements of the array, separated by commas.\n\n-  The second line contains the target value.\n\n```javascrip\n2,7,11,15\n9\n```\n\n### Output format\n\n- Space separated vlaues\n\n```javascrip\n0 1\n```\n<br>\n\nYou can return the answer in any order.\n\n",
            examples: "#### Example 1\n- **Input:**\n```javascript\nnums = [2, 7, 11, 15]\ntarget = 9\n```\n- **Output:**\n```javascript\n[0, 1]\n```\n- **Explanation:**\n```javascript\nBecause nums[0] + nums[1] == 9, we return [0, 1].\n```\n\n<br>\n\n#### Example 2\n- **Input:**\n```javascript\nnums = [3, 2, 4]\ntarget = 6\n```\n- **Output:**\n```javascript\n[1, 2]\n```\n- **Explanation:**\n```javascript\nBecause nums[1] + nums[2] == 6, we return [1, 2].\n```\n\n<br>\n\n#### Example 3\n- **Input:**\n```javascript\nnums = [3, 3]\ntarget = 6\n```\n- **Output:**\n```javascript\n[0, 1]\n```\n- **Explanation:**\n```javascript\nBecause nums[0] + nums[1] == 6, we return [0, 1].\n```\n\n<br>\n\n",
            constraints: "#### Constraints\n\n- `2 <= nums.length <= 10^4`\n- `-10^9 <= nums[i] <= 10^9`\n- `-10^9 <= target <= 10^9`\n\n- Only one valid answer exists.\n\n<br>\n\n#### Follow-up\n Can you come up with an algorithm that is less than **O(n²)** time complexity?",
            testCases: [],
            topics: "",
            companies: ""
        }
    });
    // const allValues = form.watch(); // returns all form values
    // console.log("Form values:", allValues);
    const descriptionValue = form.watch("description");
    const examplesValue = form.watch("examples");
    const constraintsValue = form.watch("constraints");
    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "testCases",
    });
    const onSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            const res = await axios.post("/api/problem/add-problem", data);
            toast.success("Problem added successfully");
            router.replace(`/problem/${res.data.problemId}`);
        }
        catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                console.log("Add problem route error: ", error.response.data.message);
                toast.error(error.response.data.message || "Something went wrong");
            }
            else {
                console.log("Error while coding problem creation: ", error);
                toast.error("Error while coding problem creation ");
            }
        }
        finally {
            setIsSubmitting(false);
        }
    };
    useEffect(() => {
        if (!mounted)
            return;
        if (theme && systemTheme) {
            setTheme(systemTheme);
        }
    }, [mounted]);
    useEffect(() => setMounted(true), []);
    if (!mounted)
        return null;
    return (_jsxs("div", { className: "container w-full h-[calc(100vh-3rem)] flex", children: [_jsx(ScrollArea, { className: 'relative w-1/2 h-[calc(100vh-3rem)] px-4 py-2', children: _jsxs("div", { className: "w-full border-2 py-8 px-8 rounded-2xl flex flex-col items-center relative", children: [_jsx("div", { className: "logo", children: (theme === "dark") ? _jsx("img", { src: "/anux-logo.svg", alt: "" }) : _jsx("img", { src: "/anux-logo.svg", alt: "" }) }), _jsxs("div", { className: "w-full", children: [_jsx("h1", { className: 'text-3xl mt-8 mb-2 font-semibold', children: "Add Problem" }), _jsx("p", { className: "text-sm w-[90%]", children: "Join our community to start solving coding challenges and improving your skills." })] }), _jsx(Form, { ...form, children: _jsxs("form", { onSubmit: form.handleSubmit(onSubmit), className: "space-y-8 w-full mt-8", children: [_jsx(FormField, { name: "title", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Title" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Title", ...field, className: 'text-base p-4 h-11' }) }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "level", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Level" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Level", ...field, className: 'text-base p-4 h-11' }) }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "description", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Description (udpate the bellow template)" }), _jsx(MDEditor, { value: field.value, onChange: (value) => field.onChange(value || ""), height: "calc(100vh-3rem)", preview: 'edit', hideToolbar: true, className: 'p-2 w-full' }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "examples", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Examples" }), _jsx(MDEditor, { value: field.value, onChange: (value) => field.onChange(value || ""), height: "calc(100vh-3rem)", preview: 'edit', hideToolbar: true, className: 'p-2 w-full' }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "constraints", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Constraints" }), _jsx(MDEditor, { value: field.value, onChange: (value) => field.onChange(value || ""), height: "calc(100vh-3rem)", preview: 'edit', hideToolbar: true, className: 'p-2 w-full' }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "testCases", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Test Cases" }), _jsxs("div", { className: "flex flex-col gap-4", children: [fields.map((field, index) => (_jsxs("div", { className: "flex gap-2 items-start", children: [_jsx(FormControl, { className: "flex-1", children: _jsx("textarea", { placeholder: "Input", ...form.register(`testCases.${index}.input`), className: "border rounded-md p-2 w-full h-20 resize-none bg-transparent" }) }), _jsx(FormControl, { className: "flex-1", children: _jsx("textarea", { placeholder: "Output", ...form.register(`testCases.${index}.output`), className: "border rounded-md p-2 w-full h-20 resize-none bg-transparent" }) }), _jsx(Button, { type: "button", variant: "destructive", className: 'cursor-pointer font-semibold', onClick: () => remove(index), children: _jsx(Trash2, { className: 'resize-custom w-5' }) })] }, field.id))), _jsx(Button, { variant: "outline", type: "button", className: 'w-full h-11 text-base font-semibold cursor-pointer', onClick: () => append({ input: "", output: "" }), children: "Add Test Case" })] }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "topics", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Topics" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Topics", ...field, className: 'text-base p-4 h-11' }) }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "companies", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Companies" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Companies", ...field, className: 'text-base p-4 h-11' }) }), _jsx(FormMessage, {})] })) }), _jsx(Button, { type: "submit", className: 'w-full h-11 text-base font-semibold cursor-pointer', children: isSubmitting ? _jsxs(_Fragment, { children: [_jsx(Loader2, { className: 'resize-custom animate-spin w-7 h-7' }), " Please wait"] }) : 'Submit' })] }) })] }) }), _jsxs(ScrollArea, { className: 'relative w-1/2 h-[calc(100vh-3rem)] border-l-2 py-4', children: [_jsxs(_Fragment, { children: [_jsx("h2", { className: "mb-2 pl-3 font-semibold text-lg", children: "Description View" }), _jsx(MDEditor.Markdown, { source: descriptionValue, className: 'markdown-body customTextWhite py-4 px-4 mb-6' })] }), _jsxs(_Fragment, { children: [_jsx("h2", { className: "mb-2 pl-3 font-semibold text-lg", children: "Examples View" }), _jsx(MDEditor.Markdown, { source: examplesValue, className: 'markdown-body customTextWhite py-4 px-4 mb-6' })] }), _jsxs(_Fragment, { children: [_jsx("h2", { className: "mb-2 pl-3 font-semibold text-lg", children: "Constraints View" }), _jsx(MDEditor.Markdown, { source: constraintsValue, className: 'markdown-body customTextWhite py-4 px-4' })] })] })] }));
}
