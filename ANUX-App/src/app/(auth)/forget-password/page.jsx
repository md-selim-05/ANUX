"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useRouter } from 'next/navigation';
import axios from "axios";
import { useForm } from "react-hook-form";
import { forgetPasswordValidation, emailValidation } from '@/schemas/forgetPasswordSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeClosed, Loader2, SendHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';
export default function Page() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [isShowingPassword, setIsShowingPassword] = useState(false);
    const [isSendingMail, setIsSendingMail] = useState(false);
    const [email, setEmail] = useState('');
    const router = useRouter();
    const { theme, systemTheme, setTheme } = useTheme();
    // zod validation + react hook form
    const form = useForm({
        resolver: zodResolver(forgetPasswordValidation),
        defaultValues: {
            email: '',
            password: '',
            code: ''
        }
    });
    const onSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            const res = await axios.post("/api/auth/forget-password", data);
            toast.success("Password updated successfully, please sign in");
            router.replace("/sign-in");
        }
        catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                console.log("Forget password route error: ", error.response.data.message);
                toast.error(error.response.data.message);
            }
            else {
                console.error("Error in forget password: ", error);
                toast.error("Password Updation Failed");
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
    const handleSendingMail = async (email) => {
        const parsedData = emailValidation.safeParse({ email });
        if (!parsedData.success) {
            toast.error(parsedData.error.issues[0].message);
            console.log(parsedData.error.issues[0].message);
            return;
        }
        try {
            setIsSendingMail(true);
            const res = await axios.post("/api/auth/forget-password-mail", { email });
            toast.success("Check your inbox! We’ve sent a password reset code");
        }
        catch (error) {
            if (axios.isAxiosError(error) && error.response) {
                console.log("Forget password mail route error: ", error.response.data.message);
                toast.error(error.response.data.message);
            }
            else {
                console.error("Error in forget password mail route: ", error);
                toast.error("Forget password mail failed");
            }
        }
        finally {
            setIsSendingMail(false);
        }
    };
    // this line help us to avoid theme hydration error
    if (!mounted) {
        return null;
    }
    return (_jsx("div", { className: 'w-full h-screen flex justify-center items-center', children: _jsxs("div", { className: "anux-auth-panel w-[32rem] py-6 px-8 flex flex-col items-center relative", children: [_jsx("div", { className: "logo", children: (theme === "dark") ? _jsx("img", { src: "/anux-logo.svg", alt: "" }) : _jsx("img", { src: "/anux-logo.svg", alt: "" }) }), _jsx("div", { className: "w-full", children: _jsx("h1", { className: 'text-3xl mt-8 mb-2 font-semibold', children: "Forgot Password" }) }), _jsx(Form, { ...form, children: _jsxs("form", { onSubmit: form.handleSubmit(onSubmit), className: "space-y-8 w-full mt-8 py-4", children: [_jsx(FormField, { name: "email", control: form.control, render: ({ field }) => (_jsxs(FormItem, { className: 'mb-4', children: [_jsx(FormLabel, { children: "Email" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Email", ...field, className: 'text-base p-4 h-11', onChange: (e) => {
                                                    field.onChange(e);
                                                    setEmail(e.target.value);
                                                } }) }), _jsx(FormMessage, {})] })) }), _jsx(Button, { onClick: () => handleSendingMail(email), type: "button", className: 'h-11 w-56 text-base font-semibold cursor-pointer', children: isSendingMail ? _jsxs(_Fragment, { children: [_jsx(Loader2, { className: 'resize-custom animate-spin w-7 h-7' }), " Please wait"] }) : _jsxs(_Fragment, { children: ["Send Veification Code ", _jsx(SendHorizontal, { className: 'resize-custom w-5' })] }) }), _jsx(FormField, { name: "password", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Password" }), _jsx(FormControl, { children: _jsxs("div", { className: "relative w-auto h-auto", children: [_jsx(Input, { type: isShowingPassword ? 'text' : 'password', placeholder: "Password", ...field, className: 'text-base p-4 h-11' }), isShowingPassword ? _jsx(Eye, { onClick: handlePasswordShow, className: `absolute right-0 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer ${theme === "dark" ? 'text-neutral-400' : ''}` }) : _jsx(EyeClosed, { onClick: handlePasswordShow, className: `absolute right-0 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer ${theme === "dark" ? 'text-neutral-400' : ''}` })] }) }), _jsx(FormMessage, {})] })) }), _jsx(FormField, { name: "code", control: form.control, render: ({ field }) => (_jsxs(FormItem, { children: [_jsx(FormLabel, { children: "Verification Code" }), _jsx(FormControl, { children: _jsx(Input, { placeholder: "Code", ...field, className: 'text-base p-4 h-11' }) }), _jsx(FormMessage, {})] })) }), _jsx(Button, { type: "submit", className: 'w-full h-11 text-base font-semibold cursor-pointer', children: isSubmitting ? _jsxs(_Fragment, { children: [_jsx(Loader2, { className: 'resize-custom animate-spin w-7 h-7' }), " Please wait"] }) : 'Submit' })] }) })] }) }));
}
