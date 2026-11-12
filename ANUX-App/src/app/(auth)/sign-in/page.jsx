"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from "react-hook-form";
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeClosed, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';
import { signInValidation } from '@/schemas/signInSchema';
import { signIn } from 'next-auth/react';
export default function Page() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [isShowingPassword, setIsShowingPassword] = useState(false);
    const router = useRouter();
    const { theme, systemTheme, setTheme } = useTheme();
    // zod validation + react hook form
    const form = useForm({
        resolver: zodResolver(signInValidation),
        defaultValues: {
            email: '',
            password: ''
        }
    });
    const onSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            const res = await signIn('credentials', {
                redirect: false,
                email: data.email,
                password: data.password
            });
            if (res?.error) {
                if (res.error === "CredentialsSignin") {
                    console.log("Login failded incorrect username or password: ", res.error);
                    toast.error("Login failded incorrect username or password");
                }
                else {
                    console.log(`Error: ${res.error}`);
                    toast.error(`Error: ${res.error}`);
                }
            }
            if (res?.ok && res?.url) {
                toast.success("Login Successfull");
                router.replace('/coach');
            }
        }
        catch (error) {
            toast.error("Something went wrong. Please try again.");
            console.error("Sign in error:", error);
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
    useEffect(() => {
        setMounted(true);
    }, []);
    const handlePasswordShow = () => {
        setIsShowingPassword(!isShowingPassword);
    };
    // this line help us to avoid theme hydration error
    if (!mounted) {
        return null;
    }
    return (_jsx("div", { className: 'w-full h-[calc(100vh-4rem)] flex justify-center items-center', children: _jsxs("div", { className: "anux-auth-panel w-[32rem] py-6 px-8 flex flex-col items-center relative", children: [_jsx("div", { className: "logo", children: (theme === "dark") ? _jsx("img", { src: "/anux-logo.svg", alt: "" }) : _jsx("img", { src: "/anux-logo.svg", alt: "" }) }), _jsxs("div", { className: "w-full", children: [_jsx("h1", { className: 'text-3xl mt-8 mb-2 font-semibold', children: "Sign in" }), _jsx("p", { className: "text-sm w-[90%]", children: "Welcome back! Continue solving challenges and track your coding progress." })] }), _jsx(Form, { ...form, children: _jsxs("form", { onSubmit: form.handleSubmit(onSubmit), className: "space-y-8 w-full mt-8", children: [_jsx(FormField, { name: "email", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Email" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Email", ...field, className: 'text-base p-4 h-11' }) }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "password", control: form.control, render: ({ field }) => (_jsxs(FormItem, { className: 'mb-3', children: [_jsx(FormLabel, { children: "Password" }), _jsx(FormControl, { children: _jsxs("div", { className: "relative w-auto h-auto", children: [_jsx(Input, { type: isShowingPassword ? 'text' : 'password', placeholder: "Password", ...field, className: 'text-base p-4 h-11' }), isShowingPassword ? _jsx(Eye, { onClick: handlePasswordShow, className: `absolute right-0 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer ${theme === "dark" ? 'text-neutral-400' : ''}` }) : _jsx(EyeClosed, { onClick: handlePasswordShow, className: `absolute right-0 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer ${theme === "dark" ? 'text-neutral-400' : ''}` })] }) }), _jsx(FormMessage, {})] })) }), _jsxs("div", { className: "w-full flex gap-2 items-center", children: [_jsx("p", { children: "Forget password?" }), _jsx(Link, { href: "/forget-password", className: 'font-semibold', children: "Click here" })] }), _jsx(Button, { type: "submit", className: 'w-full h-11 text-base font-semibold cursor-pointer', children: isSubmitting ? _jsxs(_Fragment, { children: [_jsx(Loader2, { className: 'resize-custom animate-spin w-7 h-7' }), " Please wait"] }) : 'Sign in' })] }) }), _jsxs("div", { className: "w-full flex gap-2 items-center my-4", children: [_jsx("p", { children: "Don't have an account?" }), _jsx(Link, { href: "/sign-up", className: 'font-semibold', children: "Sign up" })] })] }) }));
}
