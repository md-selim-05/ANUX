"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import CustomRadialChart from '@/components/CustomRadialChart';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowDownUp, Barcode, Check, ExternalLink, Funnel, GitFork, GraduationCap, LibraryBig, Play, Plus, RotateCcw, Search, Shuffle, Star } from 'lucide-react';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, } from "@/components/ui/dropdown-menu";
import axios from 'axios';
import { toast } from 'sonner';
import { useSession } from 'next-auth/react';
import { Skeleton } from '@/components/ui/skeleton';
import { levelWiseProblemSeperate } from '@/helpers/levelWiseProblemSeparate';
export default function Page() {
    const [allProblems, setAllProblems] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingUserInfo, setLoadingUserInfo] = useState(false);
    const [fullUserInfo, setFullUserInfo] = useState(null);
    const { data: session, status } = useSession();
    const [totalLevelWiseProblem, setTotalLevelWiseProblem] = useState({
        easy: 0,
        medium: 0,
        hard: 0
    });
    const [userTotalLevelProblem, setUserTotalLevelProblem] = useState({
        easy: 0,
        medium: 0,
        hard: 0
    });
    const [filteredProblems, setFilteredProblems] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [filter, setFilter] = useState("");
    const problemColors = {
        "Easy": "text-green-500",
        "Medium": "text-yellow-400",
        "Hard": "text-red-500"
    };
    useEffect(() => {
        const fetchAllProblems = async () => {
            setIsLoading(true);
            try {
                const res = await axios.get("/api/problem/all-problems");
                setAllProblems(res.data.allProblems || []);
                setFilteredProblems(res.data.allProblems || []);
                if (!res.data.success)
                    return;
                const data = levelWiseProblemSeperate(res.data.allProblems);
                setTotalLevelWiseProblem({
                    easy: data.e, medium: data.m, hard: data.h
                });
            }
            catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    console.log("Problem fetching route error: ", error.response.data.message);
                    toast.error(error.response.data.message);
                }
                else {
                    console.error("Error while fetching problem: ", error);
                    toast.error("Error while fetch Problems");
                }
            }
            finally {
                setIsLoading(false);
            }
        };
        fetchAllProblems();
    }, []);
    useEffect(() => {
        const fetchUserInfo = async () => {
            setLoadingUserInfo(true);
            if (!session)
                return;
            try {
                const res = await axios.get(`/api/user/get-user?userId=${session?.user._id}`);
                setFullUserInfo(res.data.user || null);
                if (!res.data.success)
                    return;
                const data = levelWiseProblemSeperate(res.data.user?.solvedQuestions);
                setUserTotalLevelProblem({
                    easy: data.e, medium: data.m, hard: data.h
                });
            }
            catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    console.log("Problem while fetching user info: ", error.response.data.message);
                    toast.error(error.response.data.message || "Problem while fetching user info");
                }
                else {
                    console.error("Error while fetching user info: ", error);
                    toast.error("Error while fetching user info");
                }
            }
            finally {
                setLoadingUserInfo(false);
            }
        };
        fetchUserInfo();
    }, [session]);
    const checkIsProblemSolvedOrnot = (problemId) => {
        if (!fullUserInfo)
            return false;
        for (let i = 0; i < fullUserInfo.solvedQuestions.length; i++) {
            const solvedQuestion = fullUserInfo.solvedQuestions[i];
            const solvedId = solvedQuestion._id;
            if (solvedId === problemId)
                return true;
        }
        return false;
    };
    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchQuery(value);
        if (!value) {
            setFilteredProblems(allProblems);
            return;
        }
        const filtered = allProblems.filter(problem => problem.title.toLowerCase().includes(value.toLowerCase()));
        setFilteredProblems(filtered);
    };
    const handleFilterBtn = (level) => {
        const temp = filter === level ? "" : level;
        setFilter(temp);
        if (!temp) {
            setFilteredProblems(allProblems);
        }
        else {
            const filtered = allProblems.filter((problem) => problem.level === temp);
            setFilteredProblems(filtered);
        }
    };
    const handleReverseArray = () => {
        const temp = [];
        for (let i = filteredProblems.length - 1; i >= 0; i--) {
            temp.push(filteredProblems[i]);
        }
        setFilteredProblems(temp);
    };
    return (_jsxs("div", { className: 'w-full h-[calc(100vh-3rem)] flex', children: [_jsxs("div", { className: "w-[15%] h-full py-6 px-4 border-r-4", children: [_jsxs("div", { className: "w-full p-2 rounded mb-3 flex items-center gap-4 hover:bg-[var(--sidebar-accent)] transition-all duration-300 cursor-pointer", children: [_jsx(LibraryBig, { className: 'resize-custom w-6' }), " Library"] }), _jsxs(Link, { href: "/learning", className: "w-full p-2 rounded mb-3 flex items-center gap-4 hover:bg-[var(--sidebar-accent)] transition-all duration-300 cursor-pointer", children: [_jsx(GraduationCap, { className: 'resize-custom w-6' }), " Study Plan"] }), _jsx("div", { className: 'w-full border-2 mb-4 mt-8' }), _jsxs("div", { className: "w-full p-2 rounded mb-3 flex items-center justify-between hover:bg-[var(--sidebar-accent)] transition-all duration-300 cursor-pointer text-gray-500", children: ["My List ", _jsx(Plus, { className: 'resize-custom w-6 text-gray-500' })] }), _jsxs("div", { className: "w-full p-2 rounded mb-3 flex items-center gap-4 hover:bg-[var(--sidebar-accent)] transition-all duration-300 cursor-pointer", children: [_jsx(Star, { className: 'resize-custom w-5' }), " Favorite"] })] }), _jsx("div", { className: "w-[35%] h-full py-4 px-12", children: _jsxs("div", { className: "w-full h-full bg-[var(--sidebar-accent)] rounded-md p-6 flex flex-col gap-2", children: [_jsx("img", { src: "/anux-logo.svg", alt: "", className: "w-22 rounded-md" }), _jsx("h2", { className: "text-2xl font-semibold", children: "All Problems" }), _jsxs("p", { className: "text-gray-500 text-sm mb-2", children: ["ANUX- ", allProblems.length, " questioins - ", fullUserInfo?.solvedQuestions.length || 0, " solved"] }), _jsxs("div", { className: "flex items-center gap-3 mb-2", children: [_jsxs(Button, { className: 'rounded-full font-semibold w-32 text-base flex items-center h-10 cursor-pointer', children: [_jsx(Play, { className: 'resize-custom w-5' }), " Practice"] }), _jsx(Button, { variant: "outline", className: 'rounded-full w-10 h-10 cursor-pointer', children: _jsx(Star, { className: 'resize-custom w-5 text-gray-400' }) }), _jsx(Button, { variant: "outline", className: 'rounded-full w-10 h-10 cursor-pointer', children: _jsx(ExternalLink, { className: 'resize-custom w-5 text-gray-400' }) }), _jsx(Button, { variant: "outline", className: 'rounded-full w-10 h-10 cursor-pointer', children: _jsx(GitFork, { className: 'text-gray-400' }) })] }), _jsx("p", { className: "text-gray-500 text-sm border-b-2 pb-4", children: "Updated 15 days ago" }), _jsxs("div", { className: "w-full flex items-center justify-between", children: [_jsx("h2", { className: "font-semibold mb-4", children: "Progress" }), _jsx(RotateCcw, { className: 'resize-custom w-5 text-gray-400' })] }), _jsxs("div", { className: "w-full h-60 flex gap-2", children: [_jsx("div", { className: "w-[70%] h-full bg-[var(--popover)] rounded-md overflow-hidden", children: (!loadingUserInfo && !isLoading) && _jsx(CustomRadialChart, { totalLevelWiseProblem: totalLevelWiseProblem, userTotalLevelProblem: userTotalLevelProblem }) }), _jsxs("div", { className: "w-[30%] h-full flex flex-col gap-2", children: [_jsxs("div", { className: "w-full h-[33.3%] bg-[var(--popover)] rounded-md flex justify-center items-center flex-col font-semibold", children: [_jsx("h3", { className: "text-green-500", children: "Easy" }), _jsxs("h3", { className: "", children: [userTotalLevelProblem.easy, "/", totalLevelWiseProblem.easy] })] }), _jsxs("div", { className: "w-full h-[33.3%] bg-[var(--popover)] rounded-md flex justify-center items-center flex-col font-semibold", children: [_jsx("h3", { className: "text-yellow-500", children: "Med." }), _jsxs("h3", { className: "", children: [userTotalLevelProblem.medium, "/", totalLevelWiseProblem.medium] })] }), _jsxs("div", { className: "w-full h-[33.3%] bg-[var(--popover)] rounded-md flex justify-center items-center flex-col font-semibold", children: [_jsx("h3", { className: "text-red-500", children: "Hard" }), _jsxs("h3", { className: "", children: [userTotalLevelProblem.hard, "/", totalLevelWiseProblem.hard] })] })] })] })] }) }), _jsxs("div", { className: "w-1/2 h-full", children: [_jsxs("div", { className: "w-full h-18 py-2 flex justify-between items-center pl-4 pr-8", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsxs("div", { className: "w-[20rem] rounded-full overflow-hidden flex gap-1 items-center px-4 bg-input", children: [_jsx(Search, { className: 'resize-custom w-5 text-gray-400' }), _jsx(Input, { onChange: handleSearch, placeholder: 'Search questions', className: 'customTransparent border-none outline-none focus-visible:ring-[0px]', value: searchQuery })] }), _jsx(Button, { onClick: handleReverseArray, variant: "outline", className: 'rounded-full w-9 h-9 cursor-pointer', children: _jsx(ArrowDownUp, { className: 'resize-custom w-4 text-gray-400' }) }), _jsxs(DropdownMenu, { children: [_jsx(DropdownMenuTrigger, { asChild: true, children: _jsx(Button, { variant: "outline", className: 'rounded-full w-9 h-9 cursor-pointer', children: _jsx(Funnel, { className: 'resize-custom w-4 text-gray-400' }) }) }), _jsxs(DropdownMenuContent, { children: [_jsxs(DropdownMenuItem, { onClick: () => handleFilterBtn("Easy"), className: 'justify-between', children: ["Easy ", filter === "Easy" && _jsx(Check, { className: 'text-orange-300' })] }), _jsxs(DropdownMenuItem, { onClick: () => handleFilterBtn("Medium"), className: 'justify-between', children: ["Medium ", filter === "Medium" && _jsx(Check, { className: 'text-orange-300' })] }), _jsxs(DropdownMenuItem, { className: 'justify-between', onClick: () => handleFilterBtn("Hard"), children: ["Hard  ", filter === "Hard" && _jsx(Check, { className: 'text-orange-300' })] })] })] })] }), _jsx(Shuffle, { className: 'resize-custom w-5 text-gray-400' })] }), _jsxs(ScrollArea, { className: "w-full h-[calc(100%-4.5rem)] flex flex-col px-4 pb-4", children: [isLoading &&
                                _jsxs("div", { className: "w-full", children: [_jsx(Skeleton, { className: "w-full h-12 flex items-center gap-2 px-4 rounded-md mb-2" }), _jsx(Skeleton, { className: "w-full h-12 flex items-center gap-2 px-4 rounded-md mb-2" }), _jsx(Skeleton, { className: "w-full h-12 flex items-center gap-2 px-4 rounded-md mb-2" })] }), (filteredProblems.length > 0 && !isLoading) && filteredProblems.map((problem, index) => _jsx(Link, { href: `/problem/${problem._id}`, children: _jsxs("div", { className: `w-full h-12 flex items-center gap-2 px-4 rounded-md ${index % 2 === 0 ? 'bg-[var(--sidebar-accent)]' : ''}`, children: [_jsx("h2", { className: "w-[5%] flex justify-center", children: checkIsProblemSolvedOrnot(problem._id.toString()) && _jsx(Check, { className: 'resize-custom w-5 text-orange-400' }) }), _jsx("h2", { className: "w-[70%] font-semibold", children: problem.title }), _jsx("h2", { className: `w-[15%] text-green-500 text-sm ${problemColors[problem.level]}`, children: problem.level }), _jsxs("h2", { className: "flex w-[10%]", children: [_jsx(Barcode, { className: 'resize-custom w-4 text-gray-500' }), _jsx(Barcode, { className: 'resize-custom w-4 text-gray-500' })] })] }) }, index))] })] })] }));
}
