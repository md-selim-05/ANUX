import CredentialsProvider from "next-auth/providers/credentials";
import { connectToDb, prisma } from "./prisma";
import bcrypt from "bcryptjs";
export const authOptions = {
    providers: [
        CredentialsProvider({
            id: "credentials",
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Email and password are required.");
                }
                try {
                    await connectToDb();
                    const user = await prisma.user.findUnique({
                        where: { email: String(credentials.email).trim().toLowerCase() },
                    });
                    if (!user) {
                        throw new Error("No user found through this email");
                    }
                    if (!user.isVerified) {
                        throw new Error("Please verify your account first");
                    }
                    const isPasswordCorrect = await bcrypt.compare(credentials.password, user.password);
                    if (isPasswordCorrect) {
                        return {
                            id: user.id,
                            username: user.username,
                            email: user.email,
                            avatar: user.avatar,
                            userType: user.userType,
                            isVerified: user.isVerified,
                        };
                    }
                    else {
                        throw new Error("Incorrect Password");
                    }
                }
                catch (error) {
                    if (error instanceof Error)
                        throw error;
                    throw new Error("Authentication failed.");
                }
            }
        })
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token._id = user.id,
                    token.isVerified = user.isVerified,
                    token.username = user.username,
                    token.email = user.email,
                    token.avatar = user.avatar,
                    token.userType = user.userType;
            }
            return token;
        },
        async session({ session, token }) {
            if (token) {
                session.user._id = token._id,
                    session.user.isVerified = token.isVerified;
                session.user.username = token.username;
                session.user.email = token.email;
                session.user.avatar = token.avatar;
                session.user.userType = token.userType;
            }
            return session;
        }
    },
    pages: {
        signIn: "/sign-in",
        error: "/sign-in"
    },
    session: {
        strategy: "jwt",
        maxAge: 1 * 24 * 60 * 60
    },
    secret: process.env.NEXTAUTH_SECRET
};
