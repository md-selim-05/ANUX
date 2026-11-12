"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from "axios";
import { useForm } from "react-hook-form";
import { signUpValidation } from '@/schemas/signUpSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeClosed, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';
export default function Page() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [isShowingPassword, setIsShowingPassword] = useState(false);
    const router = useRouter();
    const { theme, systemTheme, setTheme } = useTheme();
    // zod validation + react hook form
    const form = useForm({
        resolver: zodResolver(signUpValidation),
        defaultValues: {
            username: '',
            email: '',
            password: ''
        }
    });
    const onSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            const res = await axios.post("/api/auth/sign-up", data);
            // if status code is 400 or greater then axios treat it as error so it goes to catch block
            // if (res.data.success === false) {
            //   return;
            // }
            toast.success("User is registerd, please verify your account");
            router.replace(`/verify/${res.data.userId}`);
        }
        catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                console.log("Sign up route error: ", error.response.data.message);
                toast.error(error.response.data.message);
            }
            else {
                console.error("Error in signup of user: ", error);
                toast.error("Sign up failed");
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
    const handlePasswordShow = () => {
        setIsShowingPassword(!isShowingPassword);
    };
    // this line help us to avoid theme hydration error
    if (!mounted) {
        return null;
    }
    return (_jsx("div", { className: 'w-full h-screen flex justify-center items-center', children: _jsxs("div", { className: "anux-auth-panel w-[32rem] py-6 px-8 flex flex-col items-center relative", children: [_jsx("div", { className: "logo", children: (theme === "dark") ? _jsx("img", { src: "/anux-logo.svg", alt: "" }) : _jsx("img", { src: "/anux-logo.svg", alt: "" }) }), _jsxs("div", { className: "w-full", children: [_jsx("h1", { className: 'text-3xl mt-8 mb-2 font-semibold', children: "Create Account" }), _jsx("p", { className: "text-sm w-[90%]", children: "Join our community to start solving coding challenges and improving your skills." })] }), _jsx(Form, { ...form, children: _jsxs("form", { onSubmit: form.handleSubmit(onSubmit), className: "space-y-8 w-full mt-8", children: [_jsx(FormField, { name: "username", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Username" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Username", ...field, className: 'text-base p-4 h-11' }) }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "email", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Email" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Email", ...field, className: 'text-base p-4 h-11' }) }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "password", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Password" }), _jsx(FormControl, { children: _jsxs("div", { className: "relative w-auto h-auto", children: [_jsx(Input, { type: isShowingPassword ? 'text' : 'password', placeholder: "Password", ...field, className: 'text-base p-4 h-11 focus-visible:ring-0' }), isShowingPassword ? _jsx(Eye, { onClick: handlePasswordShow, className: `absolute right-0 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer ${theme === "dark" ? 'text-neutral-400' : ''}` }) : _jsx(EyeClosed, { onClick: handlePasswordShow, className: `absolute right-0 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer ${theme === "dark" ? 'text-neutral-400' : ''}` })] }) }), _jsx(FormMessage, {})] })) }), _jsx(Button, { type: "submit", className: 'w-full h-11 text-base font-semibold cursor-pointer', children: isSubmitting ? _jsxs(_Fragment, { children: [_jsx(Loader2, { className: 'resize-custom animate-spin w-7 h-7' }), " Please wait"] }) : 'Submit' })] }) }), _jsxs("div", { className: "w-full flex gap-2 items-center my-4", children: [_jsx("p", { children: "Already have an account?" }), _jsx(Link, { href: "/sign-in", className: 'font-semibold', children: "Sign in" })] })] }) }));
}
