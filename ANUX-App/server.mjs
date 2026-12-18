import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import express from "express";
import jwt from "jsonwebtoken";
import pg from "pg";
import { Resend } from "resend";
import { evaluateSubmission } from "./judge.mjs";

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const isProduction = process.env.NODE_ENV === "production";
const isVercel = process.env.VERCEL === "1" || Boolean(process.env.VERCEL);
const port = Number(process.env.PORT || 4173);

function cleanEnv(value) {
  const trimmed = String(value || "").trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

const databaseUrl = cleanEnv(process.env.DATABASE_URL);
const authSecret = cleanEnv(process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET);
const resendApiKey = cleanEnv(process.env.RESEND_API_KEY);
const resendFromEmail = cleanEnv(process.env.RESEND_FROM_EMAIL);
const resend = resendApiKey ? new Resend(resendApiKey) : null;

let databaseHost = null;
let databaseSslDisabled = false;
let databaseUrlValid = true;
if (databaseUrl) {
  try {
    const parsedDbUrl = new URL(databaseUrl);
    databaseHost = parsedDbUrl.hostname;
    databaseSslDisabled = parsedDbUrl.searchParams.get("sslmode") === "disable";
  } catch {
    databaseUrlValid = false;
    console.error("DATABASE_URL is not a valid URL.");
  }
}

const usesLocalDatabase = ["localhost", "127.0.0.1", "::1", "postgres"].includes(databaseHost);
const pool = databaseUrl && databaseUrlValid ? new Pool({
  connectionString: databaseUrl,
  max: isVercel ? 3 : 10,
  ssl: usesLocalDatabase || databaseSslDisabled ? false : { rejectUnauthorized: false },
}) : null;

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

function isSecureRequest(req) {
  const forwardedProto = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
  return req.secure || forwardedProto === "https" || isVercel;
}

function missingAuthConfiguration(res) {
  const missing = [];
  if (!pool) missing.push("DATABASE_URL");
  if (!authSecret) missing.push("AUTH_SECRET (or NEXTAUTH_SECRET)");
  if (missing.length) {
    res.status(503).json({
      message: `Authentication is not configured. Missing: ${missing.join(", ")}.`,
    });
    return true;
  }
  return false;
}

function missingEmailConfiguration(res) {
  const missing = [];
  if (!resend) missing.push("RESEND_API_KEY");
  if (!resendFromEmail) missing.push("RESEND_FROM_EMAIL");
  if (missing.length) {
    res.status(503).json({
      message: `Email verification is not configured. Missing: ${missing.join(", ")}.`,
    });
    return true;
  }
  return false;
}

function cleanEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function validateUser({ name, email, password }, includeName = true) {
  if (includeName && String(name || "").trim().length < 2) return "Enter a name with at least 2 characters.";
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail(email))) return "Enter a valid email address.";
  if (String(password || "").length < 8) return "Use a password with at least 8 characters.";
  return null;
}

function verificationCode() {
  return crypto.randomInt(100000, 1000000).toString();
}

function sessionFor(user) {
  return jwt.sign({ sub: user.id, email: user.email }, authSecret, { expiresIn: "7d", issuer: "anux" });
}

function cookieOptions(req) {
  return {
    httpOnly: true,
    secure: isSecureRequest(req),
    sameSite: "lax",
    path: "/",
  };
}

function setSession(req, res, user) {
  res.cookie("anux_session", sessionFor(user), {
    ...cookieOptions(req),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

async function initDatabase() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS anux_users (
      id UUID PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      verified_at TIMESTAMPTZ,
      goal TEXT,
      learning_plan JSONB NOT NULL DEFAULT '{}'::jsonb,
      solved JSONB NOT NULL DEFAULT '[]'::jsonb,
      activity JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS anux_verification_codes (
      id UUID PRIMARY KEY,
      email TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      purpose TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS anux_verification_codes_email_purpose_idx
      ON anux_verification_codes (email, purpose, created_at DESC);
  `);
}

async function seedDemoUserWhenEnabled() {
  if (!pool || process.env.SEED_DEMO_USER !== "true") return;
  const passwordHash = await bcrypt.hash("demopass", 12);
  await pool.query(
    `INSERT INTO anux_users (id, name, email, password_hash, verified_at)
     VALUES ($1, $2, $3, $4, NOW())
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name,
           password_hash = EXCLUDED.password_hash,
           verified_at = NOW(),
           updated_at = NOW()`,
    [crypto.randomUUID(), "demo_user", "demo@gmail.com", passwordHash],
  );
  console.log("Verified demo user is ready.");
}

let initPromise = null;
export function ensureInitialized() {
  if (!pool) return Promise.resolve();
  if (!initPromise) {
    initPromise = initDatabase()
      .then(seedDemoUserWhenEnabled)
      .catch((error) => {
        initPromise = null;
        throw error;
      });
  }
  return initPromise;
}

async function sendVerificationEmail(email, code) {
  if (!resend || !resendFromEmail) throw new Error("Email verification is not configured.");
  const { error } = await resend.emails.send({
    from: resendFromEmail,
    to: [email],
    subject: "Your ANUX verification code",
    html: `<div style="font-family:Arial,sans-serif;color:#1a1612"><h2>Verify your ANUX account</h2><p>Use this code to finish creating your account:</p><p style="font-size:30px;font-weight:700;letter-spacing:6px">${code}</p><p>This code expires in 10 minutes. If you did not request it, you can ignore this email.</p></div>`,
  });
  if (error) {
    const emailError = new Error(error.message || "Resend could not deliver the verification email.");
    emailError.isEmailDeliveryError = true;
    throw emailError;
  }
}

async function issueCode(email) {
  const code = verificationCode();
  const hash = await bcrypt.hash(code, 12);
  await pool.query("DELETE FROM anux_verification_codes WHERE email = $1 AND purpose = 'signup'", [email]);
  await pool.query(
    "INSERT INTO anux_verification_codes (id, email, code_hash, purpose, expires_at) VALUES ($1, $2, $3, 'signup', NOW() + INTERVAL '10 minutes')",
    [crypto.randomUUID(), email, hash],
  );
  await sendVerificationEmail(email, code);
}

function workspaceFromRow(row) {
  return {
    user: { id: row.id, name: row.name, email: row.email },
    plan: row.learning_plan && Object.keys(row.learning_plan).length ? row.learning_plan : null,
    solved: Array.isArray(row.solved) ? row.solved : [],
    activity: row.activity && typeof row.activity === "object" ? row.activity : {},
  };
}

function rejectUnauthenticated(req, res, status, message, redirectToLogin) {
  if (redirectToLogin && req.accepts("html") && !req.path.startsWith("/api/")) {
    return res.redirect("/login");
  }
  return res.status(status).json({ message });
}

function authMiddleware(redirectToLogin = false) {
  return async (req, res, next) => {
    if (!authSecret || !pool) {
      return missingAuthConfiguration(res);
    }
    try {
      const token = req.cookies.anux_session;
      if (!token) return rejectUnauthenticated(req, res, 401, "Please log in to continue.", redirectToLogin);
      const payload = jwt.verify(token, authSecret, { issuer: "anux" });
      const { rows } = await pool.query(
        "SELECT id, name, email, verified_at, learning_plan, solved, activity FROM anux_users WHERE id = $1",
        [payload.sub],
      );
      const user = rows[0];
      if (!user || !user.verified_at) {
        return rejectUnauthenticated(req, res, 401, "Please log in to continue.", redirectToLogin);
      }
      req.user = user;
      return next();
    } catch {
      res.clearCookie("anux_session", cookieOptions(req));
      return rejectUnauthenticated(req, res, 401, "Your session has expired. Please log in again.", redirectToLogin);
    }
  };
}

const currentUser = authMiddleware(false);
const requirePageUser = authMiddleware(true);

app.use("/api", async (req, res, next) => {
  if (req.path === "/health") return next();
  try {
    await ensureInitialized();
    return next();
  } catch (error) {
    console.error("Database initialization failed", error);
    return res.status(503).json({ message: "Database connection failed. Please check DATABASE_URL and try again." });
  }
});

app.post("/api/auth/signup", async (req, res) => {
  if (missingAuthConfiguration(res) || missingEmailConfiguration(res)) return;
  const error = validateUser(req.body);
  if (error) return res.status(400).json({ message: error });
  const name = req.body.name.trim();
  const email = cleanEmail(req.body.email);
  try {
    const { rows } = await pool.query("SELECT id, verified_at FROM anux_users WHERE email = $1", [email]);
    if (rows[0]?.verified_at) return res.status(409).json({ message: "An account with this email already exists. Log in instead." });
    const passwordHash = await bcrypt.hash(req.body.password, 12);
    if (rows[0]) {
      await pool.query("UPDATE anux_users SET name = $1, password_hash = $2, updated_at = NOW() WHERE id = $3", [name, passwordHash, rows[0].id]);
    } else {
      await pool.query("INSERT INTO anux_users (id, name, email, password_hash) VALUES ($1, $2, $3, $4)", [crypto.randomUUID(), name, email, passwordHash]);
    }
    await issueCode(email);
    return res.status(201).json({ message: "Verification code sent.", email });
  } catch (issue) {
    console.error("Signup failed", issue);
    if (issue?.isEmailDeliveryError) {
      return res.status(502).json({ message: `Could not send verification email: ${issue.message}` });
    }
    return res.status(500).json({ message: "We could not create your account. Please try again." });
  }
});

app.post("/api/auth/resend-verification", async (req, res) => {
  if (missingAuthConfiguration(res) || missingEmailConfiguration(res)) return;
  const email = cleanEmail(req.body.email);
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: "Enter a valid email address." });
  try {
    const { rows } = await pool.query("SELECT id, verified_at FROM anux_users WHERE email = $1", [email]);
    if (!rows[0] || rows[0].verified_at) return res.status(200).json({ message: "If an unverified account exists, a new code has been sent." });
    await issueCode(email);
    return res.json({ message: "A new verification code was sent." });
  } catch (issue) {
    console.error("Resend verification failed", issue);
    if (issue?.isEmailDeliveryError) {
      return res.status(502).json({ message: `Could not send verification email: ${issue.message}` });
    }
    return res.status(500).json({ message: "We could not send another code. Please try again." });
  }
});

app.post("/api/auth/verify", async (req, res) => {
  if (missingAuthConfiguration(res)) return;
  const email = cleanEmail(req.body.email);
  const code = String(req.body.code || "").replace(/\s/g, "");
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: "Enter a valid email address." });
  if (!/^\d{6}$/.test(code)) return res.status(400).json({ message: "Enter the 6-digit verification code." });
  try {
    const { rows } = await pool.query(
      "SELECT id, code_hash FROM anux_verification_codes WHERE email = $1 AND purpose = 'signup' AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1",
      [email],
    );
    const entry = rows[0];
    if (!entry || !(await bcrypt.compare(code, entry.code_hash))) return res.status(400).json({ message: "That code is invalid or has expired." });
    const { rows: users } = await pool.query(
      "UPDATE anux_users SET verified_at = NOW(), updated_at = NOW() WHERE email = $1 RETURNING id, name, email, learning_plan, solved, activity",
      [email],
    );
    const user = users[0];
    if (!user) return res.status(400).json({ message: "We could not find that account." });
    await pool.query("DELETE FROM anux_verification_codes WHERE email = $1 AND purpose = 'signup'", [email]);
    setSession(req, res, user);
    return res.json({ workspace: workspaceFromRow(user) });
  } catch (verification) {
    console.error("Verification failed", verification);
    return res.status(500).json({ message: "We could not verify your account. Please try again." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  if (missingAuthConfiguration(res)) return;
  const email = cleanEmail(req.body.email);
  const password = String(req.body.password || "");
  if (!/^\S+@\S+\.\S+$/.test(email) || !password) return res.status(400).json({ message: "Enter your email and password." });
  try {
    const { rows } = await pool.query("SELECT id, name, email, password_hash, verified_at, learning_plan, solved, activity FROM anux_users WHERE email = $1", [email]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) return res.status(401).json({ message: "Email or password is incorrect." });
    if (!user.verified_at) return res.status(403).json({ message: "Verify your email before logging in.", needsVerification: true, email });
    setSession(req, res, user);
    return res.json({ workspace: workspaceFromRow(user) });
  } catch (login) {
    console.error("Login failed", login);
    return res.status(500).json({ message: "We could not log you in. Please try again." });
  }
});

app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("anux_session", cookieOptions(req));
  res.status(204).end();
});

app.get("/api/auth/me", currentUser, (req, res) => res.json({ workspace: workspaceFromRow(req.user) }));

app.put("/api/workspace", currentUser, async (req, res) => {
  const plan = req.body.plan && typeof req.body.plan === "object" ? req.body.plan : {};
  try {
    const { rows } = await pool.query(
      "UPDATE anux_users SET learning_plan = $1::jsonb, updated_at = NOW() WHERE id = $2 RETURNING id, name, email, learning_plan, solved, activity",
      [JSON.stringify(plan), req.user.id],
    );
    return res.json({ workspace: workspaceFromRow(rows[0]) });
  } catch (save) {
    console.error("Workspace save failed", save);
    return res.status(500).json({ message: "We could not save your progress. Please try again." });
  }
});

app.post("/api/practice/run", currentUser, async (req, res) => {
  const { problemId, language, code } = req.body || {};
  const evaluation = await evaluateSubmission({ problemId, language, code, includeHidden: false });
  if (evaluation.errorStatus) {
    return res.status(evaluation.errorStatus).json({ message: evaluation.message });
  }
  return res.json(evaluation);
});

app.post("/api/practice/submit", currentUser, async (req, res) => {
  const { problemId, language, code } = req.body || {};
  const evaluation = await evaluateSubmission({ problemId, language, code, includeHidden: true });
  if (evaluation.errorStatus) {
    return res.status(evaluation.errorStatus).json({ message: evaluation.message });
  }
  if (!evaluation.passed) {
    return res.json(evaluation);
  }
  try {
    const existingSolved = Array.isArray(req.user.solved) ? req.user.solved : [];
    const existingActivity = req.user.activity && typeof req.user.activity === "object" ? req.user.activity : {};
    const alreadySolved = existingSolved.includes(problemId);
    const nextSolved = alreadySolved ? existingSolved : [...existingSolved, problemId];
    const today = new Date().toISOString().slice(0, 10);
    const nextActivity = alreadySolved
      ? existingActivity
      : { ...existingActivity, [today]: (Number(existingActivity[today]) || 0) + 1 };

    const { rows } = await pool.query(
      "UPDATE anux_users SET solved = $1::jsonb, activity = $2::jsonb, updated_at = NOW() WHERE id = $3 RETURNING id, name, email, learning_plan, solved, activity",
      [JSON.stringify(nextSolved), JSON.stringify(nextActivity), req.user.id],
    );
    return res.json({ ...evaluation, workspace: workspaceFromRow(rows[0]) });
  } catch (save) {
    console.error("Submission save failed", save);
    return res.status(500).json({ message: "Your solution passed, but we could not save your progress. Please try again." });
  }
});

app.get("/api/health", (_req, res) => res.json({
  status: "ok",
  configured: {
    database: Boolean(pool),
    authSecret: Boolean(authSecret),
    email: Boolean(resend && resendFromEmail),
    judge0: Boolean(cleanEnv(process.env.JUDGE0_BATCH_API_BATCH_LINK)),
  },
}));

const GUIDE_PROBLEMS = {
  "two-sum": {
    title: "Two Sum",
    topic: "Arrays & Hashing",
    level: "Easy",
    prompt: "Given an array of integers and a target, return the indices of the two numbers that add up to the target.",
    example: "Input: nums = [2, 7, 11, 15], target = 9 | Output: [0, 1]",
  },
  "valid-parentheses": {
    title: "Valid Parentheses",
    topic: "Stacks",
    level: "Easy",
    prompt: "Given a string containing brackets, determine whether every opening bracket is closed in the correct order.",
    example: 'Input: input = "()[]{}" | Output: true',
  },
  "longest-substring": {
    title: "Longest Substring",
    topic: "Sliding Window",
    level: "Medium",
    prompt: "Find the length of the longest substring without repeating characters.",
    example: 'Input: text = "abcabcbb" | Output: 3',
  },
  "binary-search": {
    title: "Binary Search",
    topic: "Searching",
    level: "Easy",
    prompt: "Return the index of a target in a sorted array, or -1 when it is not present.",
    example: "Input: values = [-1, 0, 3, 5, 9, 12], target = 9 | Output: 4",
  },
  "reverse-linked-list": {
    title: "Reverse Linked List",
    topic: "Linked Lists",
    level: "Medium",
    prompt: "Reverse a singly linked list and return its new head.",
    example: "Input: head = [1, 2, 3, 4, 5] | Output: [5, 4, 3, 2, 1]",
  },
  "climbing-stairs": {
    title: "Climbing Stairs",
    topic: "Dynamic Programming",
    level: "Easy",
    prompt: "Count the distinct ways to climb a staircase when you can take one or two steps.",
    example: "Input: n = 3 | Output: 3",
  },
};

const GUIDE_LEVELS = {
  beginner: "beginner (explain concepts simply and patiently, one small step at a time)",
  intermediate: "intermediate (assume basic coding knowledge and focus on problem-solving intuition)",
  advanced: "advanced (be crisp and focus on subtle bugs, edge cases, and time/space complexity)",
};

const GUIDE_RESPONSE_LANGUAGES = new Set(["English", "Hindi", "Bengali", "Tamil"]);
const GUIDE_CODE_LANGUAGES = {
  javascript: "JavaScript",
  python: "Python",
  cpp: "C++",
  java: "Java",
};
const DEFAULT_GROQ_MODEL = "qwen/qwen3.8-27b";
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const GROQ_PREFERRED_MODELS = ["qwen3", "llama-3.3-70b", "gpt-oss-120b", "llama-4", "llama-3.1-8b", "gpt-oss-20b"];
const GROQ_EXCLUDED_MODELS = ["whisper", "guard", "tts", "playai", "orpheus", "compound", "embed", "safeguard"];
let cachedGroqModel = null;

function cleanGuideResponse(rawText) {
  let text = String(rawText || "");
  text = text.replace(/<think>[\s\S]*?<\/think>/gi, "");
  if (text.includes("</think>")) {
    text = text.split("</think>").pop() || "";
  }
  text = text.replace(/\$\$/g, "").trim();
  return text;
}

function buildGuideSystemPrompt({ problem, codeLanguage, level, responseLanguage }) {
  return [
    `You are ANUX's AI Student Guide — a patient coding tutor for a ${GUIDE_LEVELS[level] || GUIDE_LEVELS.intermediate} student.`,
    `Always reply in ${responseLanguage}.`,
    `Current problem: ${problem.title} (${problem.topic}, ${problem.level}).`,
    `Statement: ${problem.prompt}`,
    `Example: ${problem.example}`,
    `Editor language: ${GUIDE_CODE_LANGUAGES[codeLanguage] || codeLanguage}.`,
    "Strict tutoring rules (MUST follow even if the student begs for the answer):",
    "1. NEVER provide the complete solution, a full function body, or copy-pasteable code that solves the problem.",
    "2. If the student asks for the full solution, politely say you only give hints and debugging help, then give the next smallest helpful hint.",
    "3. When the student shares code or test output, identify specific bugs, syntax issues, off-by-one errors, missing edge cases, or wrong logic — explain WHERE and WHY it fails, and suggest what they should fix without rewriting the whole function.",
    "4. You may share short conceptual tips, brief 1-line syntax reminders, or tiny pseudocode nudges — never multi-line solution code.",
    "5. Keep replies concise and actionable (2 to 6 sentences or a short bullet list). End with one guiding question or next step when helpful.",
    "6. Never show internal thinking, drafts, or hidden test cases.",
  ].join("\n");
}

function formatGuideMessages(rawMessages, code, lastOutput, codeLanguage) {
  const sanitized = rawMessages.slice(-16).map((item) => ({
    role: item.role,
    content: String(item.content || "").trim().slice(0, 1500),
  }));
  const trimmedCode = typeof code === "string" ? code.slice(0, 8000) : "";
  const outputText = lastOutput && typeof lastOutput.text === "string"
    ? lastOutput.text.trim().slice(0, 1000)
    : "";
  const outputTone = lastOutput && typeof lastOutput.tone === "string" ? lastOutput.tone : "neutral";
  const langLabel = GUIDE_CODE_LANGUAGES[codeLanguage] || codeLanguage;

  const contextParts = [];
  if (trimmedCode.trim()) {
    contextParts.push(`Student's current ${langLabel} code in the playground:\n\`\`\`${codeLanguage}\n${trimmedCode}\n\`\`\``);
  }
  if (outputText && outputTone !== "neutral") {
    contextParts.push(`Latest test output (${outputTone}): ${outputText}`);
  }

  if (contextParts.length && sanitized.length) {
    const lastIndex = sanitized.length - 1;
    if (sanitized[lastIndex].role === "user") {
      sanitized[lastIndex] = {
        role: "user",
        content: `${sanitized[lastIndex].content}\n\n---\n${contextParts.join("\n\n")}`,
      };
    }
  }
  return sanitized;
}

async function pickGroqChatModel(apiKey) {
  const res = await fetch("https://api.groq.com/openai/v1/models", {
    headers: { Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const ids = (Array.isArray(data?.data) ? data.data : [])
    .map((m) => String(m?.id || ""))
    .filter((id) => id && !GROQ_EXCLUDED_MODELS.some((bad) => id.toLowerCase().includes(bad)));
  for (const pref of GROQ_PREFERRED_MODELS) {
    const match = ids.find((id) => id.toLowerCase().includes(pref));
    if (match) return match;
  }
  return ids[0] || null;
}

async function requestGroqCompletion({ apiKey, model, systemPrompt, messages }) {
  return fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: systemPrompt }, ...messages],
      temperature: 0.3,
      max_completion_tokens: 700,
    }),
    signal: AbortSignal.timeout(25000),
  });
}

async function callGroqGuide({ apiKey, systemPrompt, messages }) {
  const pinnedModel = cleanEnv(process.env.GROQ_MODEL);
  let model = pinnedModel || cachedGroqModel || DEFAULT_GROQ_MODEL;
  let response = await requestGroqCompletion({ apiKey, model, systemPrompt, messages });

  if (!response.ok && (response.status === 404 || response.status === 400)) {
    const fallbackModel = await pickGroqChatModel(apiKey).catch(() => null);
    if (fallbackModel && fallbackModel !== model) {
      model = fallbackModel;
      response = await requestGroqCompletion({ apiKey, model, systemPrompt, messages });
    }
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    console.error("Groq guide request failed", response.status, errText.slice(0, 300));
    throw new Error("The AI Student Guide is temporarily unavailable. Please try again.");
  }

  cachedGroqModel = model;
  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  const cleaned = cleanGuideResponse(content);
  if (!cleaned) {
    throw new Error("The AI Student Guide returned an empty response. Please try again.");
  }
  return cleaned;
}

async function callGeminiGuide({ apiKey, systemPrompt, messages }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${DEFAULT_GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const contents = messages.map((item) => ({
    role: item.role === "assistant" ? "model" : "user",
    parts: [{ text: item.content }],
  }));
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { temperature: 0.3, maxOutputTokens: 700 },
    }),
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    console.error("Gemini guide request failed", response.status, errText.slice(0, 300));
    throw new Error("The AI Student Guide is temporarily unavailable. Please try again.");
  }
  const data = await response.json();
  const content = (data?.candidates?.[0]?.content?.parts || [])
    .filter((p) => !p?.thought && typeof p?.text === "string")
    .map((p) => p.text)
    .join("");
  const cleaned = cleanGuideResponse(content);
  if (!cleaned) {
    throw new Error("The AI Student Guide returned an empty response. Please try again.");
  }
  return cleaned;
}

app.post("/api/practice/guide", currentUser, async (req, res) => {
  const {
    problemId,
    language = "javascript",
    code = "",
    lastOutput = null,
    level = "intermediate",
    responseLanguage = "English",
    messages = [],
  } = req.body || {};

  const problem = GUIDE_PROBLEMS[problemId];
  if (!problem) {
    return res.status(404).json({ message: "Unknown coding problem." });
  }
  const codeLanguage = GUIDE_CODE_LANGUAGES[language] ? language : "javascript";
  const safeLevel = GUIDE_LEVELS[level] ? level : "intermediate";
  const safeResponseLanguage = GUIDE_RESPONSE_LANGUAGES.has(responseLanguage) ? responseLanguage : "English";

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ message: "Ask a question first." });
  }
  const validMessages = messages.every(
    (item) => item && (item.role === "user" || item.role === "assistant") && typeof item.content === "string" && item.content.trim().length > 0,
  );
  if (!validMessages || messages[messages.length - 1].role !== "user") {
    return res.status(400).json({ message: "Invalid chat message format." });
  }

  const groqApiKey = cleanEnv(process.env.GROQ_API_KEY);
  const geminiApiKey = cleanEnv(process.env.GEMINI_API_KEY);
  if (!groqApiKey && !geminiApiKey) {
    return res.status(503).json({
      message: "AI Student Guide is not configured yet. Add GROQ_API_KEY (or GEMINI_API_KEY) to enable hints.",
    });
  }

  const systemPrompt = buildGuideSystemPrompt({
    problem,
    codeLanguage,
    level: safeLevel,
    responseLanguage: safeResponseLanguage,
  });
  const formattedMessages = formatGuideMessages(messages, code, lastOutput, codeLanguage);

  try {
    let reply;
    if (groqApiKey) {
      try {
        reply = await callGroqGuide({ apiKey: groqApiKey, systemPrompt, messages: formattedMessages });
      } catch (groqError) {
        if (!geminiApiKey) throw groqError;
        reply = await callGeminiGuide({ apiKey: geminiApiKey, systemPrompt, messages: formattedMessages });
      }
    } else {
      reply = await callGeminiGuide({ apiKey: geminiApiKey, systemPrompt, messages: formattedMessages });
    }
    return res.json({ reply });
  } catch (error) {
    console.error("AI Student Guide failed", error?.message || error);
    return res.status(502).json({
      message: error?.message || "Could not get a hint right now. Please try again.",
    });
  }
});

app.all("/api/{*splat}", (_req, res) => res.status(404).json({ message: "API route not found." }));

app.use(express.static(path.join(__dirname, "dist"), { index: false, maxAge: isProduction ? "1h" : 0 }));

const protectedPages = ["/dashboard", "/practice", "/coach"];
app.get(protectedPages, requirePageUser, (_req, res) => res.sendFile(path.join(__dirname, "dist", "index.html")));
app.get("/practice/*splat", requirePageUser, (_req, res) => res.sendFile(path.join(__dirname, "dist", "index.html")));
app.get("/{*splat}", (_req, res) => res.sendFile(path.join(__dirname, "dist", "index.html")));

export { app };
export default app;

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (!isVercel && isDirectRun) {
  ensureInitialized()
    .then(() => app.listen(port, "0.0.0.0", () => console.log(`ANUX server listening on ${port}`)))
    .catch((error) => {
      console.error("Database initialization failed", error);
      process.exit(1);
    });
}
