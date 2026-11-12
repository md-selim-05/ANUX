"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useRouter } from 'next/navigation';
import axios from "axios";
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from "react-hook-form";
import { verifyCodeValidation } from '@/schemas/verifyCodeSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';
export default function Page() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [mounted, setMounted] = useState(false);
    const router = useRouter();
    const { theme, systemTheme, setTheme } = useTheme();
    const { userId } = useParams();
    // zod validation + react hook form
    const form = useForm({
        resolver: zodResolver(verifyCodeValidation),
        defaultValues: {
            code: ''
        }
    });
    const onSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            const res = await axios.post("/api/auth/verify-code", {
                id: userId,
                code: data.code
            });
            toast.success("Account verified successfully");
            router.replace("/sign-in");
        }
        catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                console.log("Account verification error: ", error.response.data.message);
                toast.error(error.response.data.message);
            }
            else {
                console.error("Error while user verification: ", error);
                toast.error("User verification failed");
            }
        }
        finally {
            setIsSubmitting(false);
        }
    };
    useEffect(() => {
        setMounted(true);
    }, []);
    useEffect(() => {
        if (!mounted)
            return;
        if (theme && systemTheme) {
            setTheme(systemTheme);
        }
    }, [mounted]);
    // this line help us to avoid theme hydration error
    if (!mounted) {
        return null;
    }
    return (_jsx("div", { className: 'w-full h-[calc(100vh-4rem)] flex justify-center items-center', children: _jsxs("div", { className: "w-[32rem] border-2 py-8 px-8 rounded-2xl flex flex-col items-center", children: [_jsx("div", { className: "logo", children: (theme === "dark") ? _jsx("img", { src: "/anux-logo.svg", alt: "" }) : _jsx("img", { src: "/anux-logo.svg", alt: "" }) }), _jsx("div", { className: "w-full", children: _jsx("h1", { className: 'text-3xl mt-8 mb-2 font-semibold', children: "Verify Your Account" }) }), _jsx(Form, { ...form, children: _jsxs("form", { onSubmit: form.handleSubmit(onSubmit), className: "space-y-8 w-full mt-8", children: [_jsx(FormField, { name: "code", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Verification Code" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Code", ...field, className: 'text-base p-4 h-11' }) }), _jsx(FormMessage, {})] })) }), _jsx(Button, { type: "submit", className: 'w-full h-11 text-base font-semibold cursor-pointer', children: isSubmitting ? _jsxs(_Fragment, { children: [_jsx(Loader2, { className: 'resize-custom animate-spin w-7 h-7' }), " Please wait"] }) : 'Submit' })] }) }), _jsxs("div", { className: "w-full flex gap-2 items-center my-4", children: [_jsx("p", { children: "Verification issue?" }), _jsx(Link, { href: "/sign-up", className: 'font-semibold', children: "Sign up again" })] })] }) }));
}
