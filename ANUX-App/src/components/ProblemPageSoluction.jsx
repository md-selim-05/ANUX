import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Input } from './ui/input';
import { Eye, MessageCircle, Search, ThumbsUp } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import ProblemPageSolutionShow from './ProblemPageSolutionShow';
export default function ProblemPageSoluction({ problemId }) {
    const [allSolutions, setAllSolutions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedSolution, setSelectedSolution] = useState(null);
    const [isSolutionTapOpen, setIsSolutionTabOpen] = useState(false);
    const [filteredAllSolutions, setFilteredAllSolutions] = useState([]);
    console.log(filteredAllSolutions);
    const [likes, setLikes] = useState(Math.floor(Math.random() * (999 - 100 + 1)) + 100);
    const [views, setViews] = useState(((Math.random() * (99 - 10 + 1)) + 10).toFixed(1));
    const [comments, setComments] = useState(Math.floor(Math.random() * (99 - 10 + 1)) + 10);
    useEffect(() => {
        const fetchAllSolutions = async () => {
            setIsLoading(true);
            try {
                const res = await axios.get(`/api/solution/get-solutions?problemId=${problemId}`);
                setAllSolutions(res.data.solutions);
                setFilteredAllSolutions(res.data.solutions);
            }
            catch (error) {
                if (axios.isAxiosError(error) && error.response) {
                    toast.error(error.response.data.message || "Something went wrong while fetching solutions");
                    console.log("Problem fetching submissions: ", error.response.data.message);
                }
                else {
                    toast.error("Error while fetching all solutions");
                    console.log("Error while fetching all solutions: ", error);
                }
            }
            finally {
                setIsLoading(false);
            }
        };
        fetchAllSolutions();
    }, []);
    const handleSolutionTabOpen = (ele) => {
        if (!ele)
            return;
        setSelectedSolution(ele);
        setIsSolutionTabOpen(true);
    };
    const handleSearch = (e) => {
        const value = e.target.value;
        if (!value) {
            setFilteredAllSolutions(allSolutions);
            return;
        }
        const filteredSolutions = allSolutions.filter((solution) => solution.title.toLowerCase().includes(value.toLowerCase()));
        setFilteredAllSolutions(filteredSolutions);
    };
    return (_jsxs("div", { style: { background: "var(--card)" }, className: 'w-full min-h-[calc(100vh-6.5rem)] flex flex-col pb-12 relative', children: [(!isLoading && filteredAllSolutions.length === 0) &&
                _jsx("div", { className: "w-full min-h-[calc(100vh-7.5rem)] flex items-center justify-center", children: _jsxs("h2", { className: "text-lg text-center w-[80%] text-gray-500", children: ["Zero solutions shared! You have the chance to write history. Share your solution and become ", _jsx("span", { className: 'text-green-500 font-semibold', children: " Solution #1" }), "."] }) }), (!isLoading && filteredAllSolutions.length > 0) &&
                _jsxs("div", { className: "relative overflow-hidden", children: [_jsxs("div", { className: "w-full flex items-center border px-2 mb-4", children: [_jsx(Search, { className: 'resize-custom w-5 text-gray-500' }), _jsx(Input, { onChange: handleSearch, placeholder: 'Search', className: 'customTransparent border-none focus-visible:ring-[0px] text-sm' })] }), _jsx(ScrollArea, { className: "px-4 h-[calc(100vh-13rem)]", children: filteredAllSolutions.map((ele, index) => _jsxs("div", { onClick: () => handleSolutionTabOpen(ele), className: "flex gap-3 mb-4 cursor-pointer", children: [_jsx("div", { className: "left w-7 h-7 rounded-full bg-amber-200 overflow-hidden", children: _jsx("img", { src: ele.userId.avatar, alt: "", className: "w-full h-full object-cover" }) }), _jsxs("div", { className: "right w-[calc(100%-2rem)] border-b-2 pb-4", children: [_jsx("h1", { className: "text-gray-400 text-sm font-semibold", children: ele.userId.username }), _jsx("h1", { className: "font-semibold w-[90%] truncate", children: ele.title }), _jsx("div", { className: "flex gap-2 mb-3 pt-1.5", children: ele.tags.map((tag, tagIdx) => _jsx("div", { className: "px-3 rounded-full bg-[var(--sidebar-accent)] text-sm", children: tag }, tagIdx)) }), _jsxs("div", { className: "flex gap-4", children: [_jsxs("div", { className: "flex gap-2 text-sm items-center text-gray-500", children: [_jsx(ThumbsUp, { className: 'resize-custom w-4' }), " ", likes] }), _jsxs("div", { className: "flex gap-2 text-sm items-center text-gray-500", children: [_jsx(Eye, { className: 'resize-custom w-4' }), " ", views, "k"] }), _jsxs("div", { className: "flex gap-2 text-sm items-center text-gray-500", children: [_jsx(MessageCircle, { className: 'resize-custom w-4' }), " ", comments] })] })] })] }, index)) }), _jsx("div", { style: { background: "var(--card)" }, className: `absolute left-0 w-full min-h-screen text-white transition-all duration-400 ${isSolutionTapOpen ? 'top-0' : 'top-[100%]'}`, children: _jsx(ProblemPageSolutionShow, { setSelectedSolution: setSelectedSolution, setIsSolutionTabOpen: setIsSolutionTabOpen, selectedSolution: selectedSolution }) })] })] }));
}
