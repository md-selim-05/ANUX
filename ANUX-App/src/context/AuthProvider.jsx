"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { SessionProvider } from "next-auth/react";
export default function AuthProvider({ children }) {
    return (_jsx(SessionProvider, { children: children }));
}
