require("dotenv").config();

const express = require("express");
const { Telegraf } = require("telegraf");
const path = require("path");

const BOT_TOKEN = process.env.BOT_TOKEN;
const ADMIN_ID = Number(process.env.ADMIN_ID);
const PORT = Number(process.env.PORT) || 3000;

if (!BOT_TOKEN || !ADMIN_ID) {
  console.error(" .env faylida BOT_TOKEN va ADMIN_ID qiymatlarini kiriting.");
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);
const app = express();

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

bot.start(async (ctx) => {
  if (ctx.from.id !== ADMIN_ID) {
    return ctx.reply("Salom! Bu bot sayt xabarlarini yetkazish uchun ishlaydi.");
  }
  return ctx.reply("Bot tayyor! Saytdan kelgan javoblar shu chatga yuboriladi. ❤️");
});

app.post("/api/answer", async (req, res) => {
  try {
    const { type, details } = req.body || {};
    if (typeof type !== "string" || typeof details !== "string" ||
        !type.trim() || !details.trim()) {
      return res.status(400).json({ ok: false, message: "Noto‘g‘ri ma’lumot." });
    }

    const safeType = type.trim().slice(0, 100);
    const safeDetails = details.trim().slice(0, 3500);
    const message =
      `💌 SAYTDAN YANGI JAVOB\\n\\n` +
      `📌 Turi: ${safeType}\\n` +
      `📝 Javob:\\n${safeDetails}\\n\\n` +
      `🕒 Vaqt: ${new Date().toLocaleString("uz-UZ", { timeZone: "Asia/Tashkent" })}`;

    await bot.telegram.sendMessage(ADMIN_ID, message);
    return res.json({ ok: true });
  } catch (error) {
    console.error("Telegramga yuborishda xatolik:", error.message);
    return res.status(500).json({ ok: false, message: "Xabar yuborilmadi." });
  }
});

app.listen(PORT, () => {
  console.log(`Sayt serveri ishga tushdi: http://localhost:${PORT}`);
});

bot.launch().then(() => {
  console.log("Telegram bot ishga tushdi.");
}).catch((error) => {
  console.error("Botni ishga tushirib bo‘lmadi:", error.message);
});

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
