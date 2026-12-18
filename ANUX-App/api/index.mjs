import app, { ensureInitialized } from "../server.mjs";

export default async function handler(req, res) {
  try {
    if (!String(req.url || "").startsWith("/api/health")) {
      await ensureInitialized();
    }
    return app(req, res);
  } catch (error) {
    console.error("Server initialization failed", error);
    return res.status(503).json({
      message: "Database connection failed. Please check DATABASE_URL and try again.",
    });
  }
}
