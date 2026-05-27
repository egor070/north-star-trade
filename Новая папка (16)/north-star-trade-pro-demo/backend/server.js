import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.ALLOWED_ORIGIN || "*" }));
app.use(express.json({ limit: "64kb" }));
app.use(express.static("."));

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "North Star Trade PRO backend template" });
});

app.post("/api/lead", async (req, res) => {
  const lead = req.body || {};

  if (!lead.product || !lead.phone) {
    return res.status(400).json({ ok: false, error: "product and phone are required" });
  }

  // Production plan:
  // 1. Validate lead.
  // 2. Save lead to database.
  // 3. Send Telegram notification.
  // 4. Send Google Sheets row.
  // 5. Send CRM webhook.
  // 6. Return saved lead.

  res.json({
    ok: true,
    demo: true,
    saved: false,
    message: "Backend template received lead. Connect DB/Telegram/Sheets/CRM for production.",
    lead
  });
});

app.listen(PORT, () => {
  console.log(`North Star Trade PRO backend template: http://localhost:${PORT}`);
});
