import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import express from "express";
import jwt from "jsonwebtoken";
import pg from "pg";
import { Resend } from "resend";

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const isProduction = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT || 4173);
const databaseUrl = process.env.DATABASE_URL;
const authSecret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const pool = databaseUrl ? new Pool({
  connectionString: databaseUrl,
  ssl: databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1") ? false : { rejectUnauthorized: false },
}) : null;

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

function missingConfiguration(res) {
  if (!pool || !authSecret || !resend) {
    res.status(503).json({ message: "Authentication is not configured. Set DATABASE_URL, AUTH_SECRET, RESEND_API_KEY, and RESEND_FROM_EMAIL on Render." });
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

function setSession(res, user) {
  res.cookie("anux_session", sessionFor(user), {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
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
  if (process.env.SEED_DEMO_USER !== "true") return;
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

async function sendVerificationEmail(email, code) {
  const from = process.env.RESEND_FROM_EMAIL;
  if (!from) throw new Error("RESEND_FROM_EMAIL is not configured.");
  const { error } = await resend.emails.send({
    from,
    to: [email],
    subject: "Your ANUX verification code",
    html: `<div style="font-family:Arial,sans-serif;color:#1a1612"><h2>Verify your ANUX account</h2><p>Use this code to finish creating your account:</p><p style="font-size:30px;font-weight:700;letter-spacing:6px">${code}</p><p>This code expires in 10 minutes. If you did not request it, you can ignore this email.</p></div>`,
  });
  if (error) throw new Error(error.message || "Resend could not deliver the verification email.");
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

async function currentUser(req, res, next) {
  if (!authSecret || !pool) return res.status(503).json({ message: "Authentication is not configured." });
  try {
    const token = req.cookies.anux_session;
    if (!token) return res.status(401).json({ message: "Please log in to continue." });
    const payload = jwt.verify(token, authSecret, { issuer: "anux" });
    const { rows } = await pool.query(
      "SELECT id, name, email, verified_at, learning_plan, solved, activity FROM anux_users WHERE id = $1",
      [payload.sub],
    );
    const user = rows[0];
    if (!user || !user.verified_at) return res.status(401).json({ message: "Please log in to continue." });
    req.user = user;
    next();
  } catch {
    res.clearCookie("anux_session", { path: "/" });
    return res.status(401).json({ message: "Your session has expired. Please log in again." });
  }
}

app.post("/api/auth/signup", async (req, res) => {
  if (missingConfiguration(res)) return;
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
    return res.status(500).json({ message: "We could not create your account. Please try again." });
  }
});

app.post("/api/auth/resend-verification", async (req, res) => {
  if (missingConfiguration(res)) return;
  const email = cleanEmail(req.body.email);
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: "Enter a valid email address." });
  try {
    const { rows } = await pool.query("SELECT id, verified_at FROM anux_users WHERE email = $1", [email]);
    if (!rows[0] || rows[0].verified_at) return res.status(200).json({ message: "If an unverified account exists, a new code has been sent." });
    await issueCode(email);
    return res.json({ message: "A new verification code was sent." });
  } catch (issue) {
    console.error("Resend verification failed", issue);
    return res.status(500).json({ message: "We could not send another code. Please try again." });
  }
});

app.post("/api/auth/verify", async (req, res) => {
  if (missingConfiguration(res)) return;
  const email = cleanEmail(req.body.email);
  const code = String(req.body.code || "").replace(/\s/g, "");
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
    setSession(res, user);
    return res.json({ workspace: workspaceFromRow(user) });
  } catch (verification) {
    console.error("Verification failed", verification);
    return res.status(500).json({ message: "We could not verify your account. Please try again." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  if (missingConfiguration(res)) return;
  const email = cleanEmail(req.body.email);
  const password = String(req.body.password || "");
  if (!/^\S+@\S+\.\S+$/.test(email) || !password) return res.status(400).json({ message: "Enter your email and password." });
  try {
    const { rows } = await pool.query("SELECT id, name, email, password_hash, verified_at, learning_plan, solved, activity FROM anux_users WHERE email = $1", [email]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) return res.status(401).json({ message: "Email or password is incorrect." });
    if (!user.verified_at) return res.status(403).json({ message: "Verify your email before logging in.", needsVerification: true, email });
    setSession(res, user);
    return res.json({ workspace: workspaceFromRow(user) });
  } catch (login) {
    console.error("Login failed", login);
    return res.status(500).json({ message: "We could not log you in. Please try again." });
  }
});

app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("anux_session", { path: "/", httpOnly: true, sameSite: "lax", secure: isProduction });
  res.status(204).end();
});

app.get("/api/auth/me", currentUser, (req, res) => res.json({ workspace: workspaceFromRow(req.user) }));

app.put("/api/workspace", currentUser, async (req, res) => {
  const plan = req.body.plan && typeof req.body.plan === "object" ? req.body.plan : {};
  const solved = Array.isArray(req.body.solved) ? req.body.solved.filter((id) => typeof id === "string").slice(0, 1000) : [];
  const activity = req.body.activity && typeof req.body.activity === "object" ? req.body.activity : {};
  try {
    const { rows } = await pool.query(
      "UPDATE anux_users SET learning_plan = $1::jsonb, solved = $2::jsonb, activity = $3::jsonb, updated_at = NOW() WHERE id = $4 RETURNING id, name, email, learning_plan, solved, activity",
      [JSON.stringify(plan), JSON.stringify(solved), JSON.stringify(activity), req.user.id],
    );
    return res.json({ workspace: workspaceFromRow(rows[0]) });
  } catch (save) {
    console.error("Workspace save failed", save);
    return res.status(500).json({ message: "We could not save your progress. Please try again." });
  }
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use(express.static(path.join(__dirname, "dist"), { index: false, maxAge: isProduction ? "1h" : 0 }));

const protectedPages = ["/dashboard", "/practice", "/coach"];
app.get(protectedPages, currentUser, (_req, res) => res.sendFile(path.join(__dirname, "dist", "index.html")));
app.get("/practice/*splat", currentUser, (_req, res) => res.sendFile(path.join(__dirname, "dist", "index.html")));
app.get("/{*splat}", (_req, res) => res.sendFile(path.join(__dirname, "dist", "index.html")));

initDatabase()
  .then(seedDemoUserWhenEnabled)
  .then(() => app.listen(port, "0.0.0.0", () => console.log(`ANUX server listening on ${port}`)))
  .catch((error) => {
    console.error("Database initialization failed", error);
    process.exit(1);
  });
