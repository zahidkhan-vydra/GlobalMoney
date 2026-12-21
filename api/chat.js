// api/chat.js - SAFE backend for Meta AI API (Meta Model API)
// Put your key in Vercel Environment Variable: MODEL_API_KEY
// NEVER put the real key in GitHub code, HTML, or JavaScript.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  const key = process.env.MODEL_API_KEY;
  if (!key) return res.status(500).json({ error: "MODEL_API_KEY not set on server" });
  let body = req.body || {}; if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const message = String(body.message || "").slice(0, 1000).trim();
  if (!message) return res.status(400).json({ error: "Message is empty" });
  try {
    const r = await fetch("https://api.meta.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + key
      },
      body: JSON.stringify({
        model: "muse-spark-1.3",
        messages: [
          { role: "system", content: "You are GlobalMoney Assistant by VYDRA TECHNOLOGIES. Tagline: Think Rich, Grow Rich. Answer in simple English, short and helpful. Topics: make money, save money, invest for beginners, freelancing, crypto risk, scam safety, calculators. Education only, not financial advice. Never ask for OTP, password, or seed phrase." },
          { role: "user", content: message }
        ]
      })
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: "Meta AI API error", detail: data });
    const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!reply) return res.status(502).json({ error: "No reply from Meta AI API" });
    return res.status(200).json({ reply });
  } catch (e) {
    return res.status(500).json({ error: "Server error" });
  }
}
