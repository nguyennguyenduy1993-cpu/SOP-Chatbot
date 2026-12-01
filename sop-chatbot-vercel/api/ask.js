// Hàm API chạy trên Vercel: nhận prompt (và ảnh) từ trang, gọi Claude API, trả lại văn bản.
// Khóa API chỉ nằm trong biến môi trường ANTHROPIC_API_KEY của Vercel, không bao giờ xuống trình duyệt.
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Chỉ nhận POST" });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(500).json({ error: "Chưa khai báo ANTHROPIC_API_KEY trên Vercel" });

  // Chỉ nhận yêu cầu từ chính trang của mình
  const origin = req.headers.origin || "";
  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  if (origin && !origin.endsWith("//" + host)) return res.status(403).json({ error: "Không đúng nguồn gọi" });

  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  const prompt = String((b && b.prompt) || "");
  if (!prompt || prompt.length > 80000) return res.status(400).json({ error: "Câu hỏi rỗng hoặc quá dài" });
  const images = (Array.isArray(b.images) ? b.images : [])
    .slice(0, 5)
    .filter(i => i && /^image\/(jpeg|png|webp|gif)$/.test(i.media_type) && typeof i.data === "string");

  const content = [
    ...images.map(i => ({ type: "image", source: { type: "base64", media_type: i.media_type, data: i.data } })),
    { type: "text", text: prompt }
  ];

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
        max_tokens: 4000,
        messages: [{ role: "user", content }]
      })
    });
    const j = await r.json();
    if (!r.ok) return res.status(r.status === 429 ? 429 : 502).json({ error: (j.error && j.error.message) || "AI trả lỗi" });
    const text = (j.content || []).filter(c => c.type === "text").map(c => c.text).join("");
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: "Không gọi được AI" });
  }
};
