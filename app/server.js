const express = require("express");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;

// 60 requests per minute
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true, // RateLimit-* headers
  legacyHeaders: false,
  handler(_req, res) {
    res.status(429).json({ error: "Too many requests" });
  },
});

app.use(limiter);

app.get("/", (_req, res) => {
  res.json({
    message: "Rate limit demo — Express layer active (60 req/min)",
    paths: { data: "/api/data" },
  });
});

app.get("/api/data", (_req, res) => {
  res.json({
    ok: true,
    items: ["alpha", "beta", "gamma"],
    ts: new Date().toISOString(),
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server listening on ${PORT}`);
});
