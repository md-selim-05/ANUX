"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import axios, { isAxiosError } from 'axios';
import { CreditCard, ExternalLink, FlaskConical, Loader2, Package, Settings, ShieldCheck } from 'lucide-react';
import { useParams } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { updateUserValidation } from '@/schemas/updateUserSchema';
import { zodResolver } from '@hookform/resolvers/zod';
export default function Page() {
    const { userId } = useParams();
    const [fullUserInfo, setFullUserInfo] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const form = useForm({
        resolver: zodResolver(updateUserValidation),
        defaultValues: {
            username: "",
            bio: "",
            country: "",
            university: "",
            github: "",
            linkdin: "",
            skills: []
        }
    });
    const allValues = form.watch();
    console.log(allValues);
    const fetchFullUserInfo = useCallback(async () => {
        try {
            const res = await axios.get(`/api/user/get-user?userId=${userId}`);
            setFullUserInfo(res.data.user || null);
            if (!res.data.user)
                return;
            form.reset({
                username: res.data.user.username,
                bio: res.data.user.bio ?? undefined,
                country: res.data.user.country ?? undefined,
                university: res.data.user.university ?? undefined,
                github: res.data.user.github ?? undefined,
                linkdin: res.data.user.linkdin,
                skills: res.data.user.skills || []
            });
        }
        catch (error) {
            if (isAxiosError(error) && error.response) {
                toast.error(error.response.data.message || "Problem occur while fetching userinfo");
                console.log("Problem occur while fetching userinfo: ", error.response.data.message);
            }
            else {
                toast.error("Error while fetching user info");
                console.log("Error while fetching user info: ", error);
            }
        }
    }, [userId, setFullUserInfo]);
    useEffect(() => {
        fetchFullUserInfo();
    }, [fetchFullUserInfo]);
    const onSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            const res = await axios.post("/api/user/update-user", data);
            toast.success("User info updated successfully");
        }
        catch (error) {
            if (isAxiosError(error) && error.response) {
                toast.error(error.response.data.message || "Problem occur while submitting info");
                console.log("Problem occur while submitting information: ", error.response.data.message);
            }
            else {
                toast.error("Error while submitting user info");
                console.log("Error while submitting user info: ", error);
            }
        }
        finally {
            setIsSubmitting(false);
        }
    };
    return (_jsxs("div", { className: 'w-full h-screen', children: [_jsxs("div", { className: "w-full h-[40%] flex items-center gap-12 mb-4 px-24", children: [_jsx("div", { className: "w-40 h-40 border-white border-4 rounded-lg overflow-hidden", children: _jsx("img", { src: fullUserInfo?.avatar, alt: "", className: "w-full h-full object-cover" }) }), _jsxs("div", { className: "", children: [_jsxs("h1", { className: "text-2xl font-semibold flex items-center gap-4", children: [fullUserInfo?.username, " ", _jsx(ExternalLink, { className: 'resize-custom w-5 text-emerald-500' })] }), _jsxs("p", { className: "text-gray-500", children: ["ANUX ID: ", (fullUserInfo?._id || "").toString()] })] })] }), _jsx("div", { className: "w-full h-[100%] relative customBackground", children: _jsxs("div", { className: "absolute top-[42%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-full h-full flex justify-center items-center", children: [_jsxs("div", { className: "w-[20%]", children: [_jsx("h2", { className: "w-full bg-emerald-400 py-4 px-8 text-lg rounded-md", children: "Basic Info" }), _jsxs("div", { className: "flex items-center gap-4 px-4 py-3 cursor-pointer text-gray-500", children: [_jsx(Settings, { className: 'resize-custom w-5' }), _jsx("h3", { className: "", children: "Account" })] }), _jsxs("div", { className: "flex items-center gap-4 px-4 py-3 cursor-pointer text-gray-500", children: [_jsx(FlaskConical, { className: 'resize-custom w-5' }), _jsx("h3", { className: "", children: "Labs" })] }), _jsxs("div", { className: "flex items-center gap-4 px-4 py-3 cursor-pointer text-gray-500", children: [_jsx(ShieldCheck, { className: 'resize-custom w-5' }), _jsx("h3", { className: "", children: "Privacy" })] }), _jsxs("div", { className: "flex items-center gap-4 px-4 py-3 cursor-pointer text-gray-500", children: [_jsx(CreditCard, { className: 'resize-custom w-5' }), _jsx("h3", { className: "", children: "Billing" })] }), _jsxs("div", { className: "flex items-center gap-4 px-4 py-3 cursor-pointer text-gray-500", children: [_jsx(Package, { className: 'resize-custom w-5' }), _jsx("h3", { className: "", children: "Orders" })] })] }), _jsx("div", { className: "w-[60%] h-[48rem] customBackground rounded-md py-4 px-8 border", children: _jsx(Form, { ...form, children: _jsxs("form", { onSubmit: form.handleSubmit(onSubmit), className: 'flex flex-col gap-4', children: [_jsx("h1", { className: "font-semibold pt-2 pb-4", children: "Basic Info" }), _jsx(FormField, { name: "username", control: form.control, render: ({ field }) => (_jsxs(FormItem, { className: 'flex gap-12', children: [_jsx(FormLabel, { className: 'w-32', children: "Username" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Username", ...field, className: 'text-base p-4 h-11 w-[60%]' }) }), _jsx(FormMessage, {})] })) }), _jsxs("div", { className: "flex items-center gap-12 mb-4", children: [_jsx("h2", { className: "w-32", children: "Email" }), _jsx("h2", { className: "w-[60%] dark:bg-[#212124] focus-visible:border-ring border border-input h-10 rounded-md px-4 py-2 cursor-not-allowed", children: fullUserInfo?.email })] }), _jsx(FormField, { name: "bio", control: form.control, render: ({ field }) => (_jsxs(FormItem, { className: 'flex gap-12', children: [_jsx(FormLabel, { className: 'w-32', children: "Bio" }), _jsx("textarea", { className: "w-[60%] h-24 rounded-md resize-none dark:bg-[#212124] border border-input focus-visible:border-ring px-4 py-2", onChange: (e) => field.onChange(e.target.value), value: allValues.bio }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "country", control: form.control, render: ({ field }) => (_jsxs(FormItem, { className: 'flex gap-12', children: [_jsx(FormLabel, { className: 'w-32', children: "Country" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Country", ...field, className: 'text-base p-4 h-11 w-[60%]' }) }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "university", control: form.control, render: ({ field }) => (_jsxs(FormItem, { className: 'flex gap-12', children: [_jsx(FormLabel, { className: 'w-32', children: "University" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "University", ...field, className: 'text-base p-4 h-11 w-[60%]' }) }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "github", control: form.control, render: ({ field }) => (_jsxs(FormItem, { className: 'flex gap-12', children: [_jsx(FormLabel, { className: 'w-32', children: "Github" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Github", ...field, className: 'text-base p-4 h-11 w-[60%]' }) }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "linkdin", control: form.control, render: ({ field }) => (_jsxs(FormItem, { className: 'flex gap-12', children: [_jsx(FormLabel, { className: 'w-32', children: "Linkdin" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Linkdin", ...field, className: 'text-base p-4 h-11 w-[60%]' }) }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "skills", control: form.control, render: ({ field }) => (_jsxs(FormItem, { className: 'flex gap-12', children: [_jsx(FormLabel, { className: 'w-32', children: "Skills" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Skills (add space seperated tags | Max 6)", value: Array.isArray(field.value) ? field.value.join(" ") : field.value, onChange: (e) => {
                                                                const inputValue = e.target.value;
                                                                const allSkills = inputValue.split(" ").map((ele) => ele.trim());
                                                                form.setValue("skills", allSkills);
                                                            }, className: 'text-base p-4 h-11 w-[60%]', autoComplete: 'off' }) }), _jsx(FormMessage, {})] })) }), _jsx("div", { className: "w-full flex justify-center", children: _jsx("div", { className: "w-[60%] flex gap-2", children: allValues.skills.map((skill, index) => _jsx("h3", { className: "px-4 py-1 bg-[var(--sidebar-accent)] rounded-full", children: skill }, index)) }) }), _jsx("div", { className: "w-full flex justify-center mt-3", children: _jsx(Button, { disabled: isSubmitting, type: 'submit', className: 'w-[60%] font-semibold cursor-pointer h-10 text-base', children: isSubmitting ? _jsxs(_Fragment, { children: [_jsx(Loader2, { className: 'resize-custom animate-spin w-7 h-7' }), " Please wait"] }) : 'Save' }) })] }) }) })] }) })] }));
}
