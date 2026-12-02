// Proxy webhook Discord untuk Roblox (Vercel Serverless Function).
// Roblox memblokir request langsung ke discord.com, jadi game mengirim ke sini
// dan fungsi ini meneruskannya ke Discord.
//
// Opsional: set Environment Variable ALLOWED_WEBHOOK_ID di Vercel dengan ID webhook
// kamu supaya proxy ini tidak bisa dipakai orang lain.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST only" });
  }
  const { id, token } = req.query;
  if (!/^\d+$/.test(id || "") || !/^[\w-]+$/.test(token || "")) {
    return res.status(400).json({ error: "invalid webhook path" });
  }
  if (process.env.ALLOWED_WEBHOOK_ID && process.env.ALLOWED_WEBHOOK_ID !== id) {
    return res.status(403).json({ error: "webhook not allowed" });
  }
  try {
    const r = await fetch(`https://discord.com/api/webhooks/${id}/${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });
    const text = await r.text();
    res.status(r.status).send(text);
  } catch (e) {
    res.status(502).json({ error: String(e) });
  }
}
