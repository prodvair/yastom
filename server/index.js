import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import rateLimit from "express-rate-limit";
import { createMailer } from "./mail.js";
import { validateLead } from "./validate.js";

const PORT = Number(process.env.PORT || 3001);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(__dirname, "../dist");

const mailer = createMailer(process.env);
const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1); // сервер стоит за nginx/прокси — берём реальный IP для лимитов
app.use(express.json({ limit: "10kb" }));

// CORS нужен, только если фронтенд лежит на другом домене (см. VITE_API_URL).
if (process.env.CORS_ORIGIN) {
  app.use("/api", (req, res, next) => {
    res.set({
      "Access-Control-Allow-Origin": process.env.CORS_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
  });
}

const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5, // не больше 5 заявок за 10 минут с одного IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: "Слишком много заявок. Попробуйте позже или позвоните нам." },
});

app.post("/api/lead", limiter, async (req, res) => {
  if (req.body?.website) return res.json({ ok: true }); // honeypot: бот, молча «успех»

  const { value, error } = validateLead(req.body);
  if (error) return res.status(400).json({ ok: false, error });

  if (!mailer.ready) {
    console.error("[mail] не заданы переменные:", mailer.missing.join(", "));
    return res.status(503).json({ ok: false, error: "Приём заявок временно недоступен. Позвоните нам." });
  }

  try {
    await mailer.sendLead(value);
    res.json({ ok: true });
  } catch (e) {
    console.error("[mail] ошибка отправки:", e.message);
    res.status(502).json({ ok: false, error: "Не удалось отправить заявку. Позвоните нам." });
  }
});

// В продакшене этот же сервер отдаёт собранный сайт.
if (fs.existsSync(dist)) {
  app.use(express.static(dist, { maxAge: "1h" }));
  app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.listen(PORT, () => {
  console.log(`Сервер: http://localhost:${PORT}`);
  if (!mailer.ready) {
    console.warn(`[mail] почта НЕ настроена, не хватает: ${mailer.missing.join(", ")}`);
  } else {
    mailer.verify().then(
      () => console.log("[mail] SMTP подключён"),
      (e) => console.warn("[mail] SMTP не отвечает:", e.message)
    );
  }
});
