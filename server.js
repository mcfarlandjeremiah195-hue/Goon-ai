const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, "public");
const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.AI_API_KEY || "";
const API_BASE = (process.env.AI_API_BASE || "https://api.groq.com/openai/v1").replace(/\/+$/, "");
const MODEL = process.env.AI_MODEL || "openai/gpt-oss-120b";

const mime = {
  ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8",
  ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8",
  ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg",
  ".jpeg":"image/jpeg", ".webp":"image/webp", ".ico":"image/x-icon"
};
function send(res, status, data, type="application/json; charset=utf-8") {
  res.writeHead(status, {"Content-Type":type, "X-Content-Type-Options":"nosniff"});
  res.end(type.startsWith("application/json") ? JSON.stringify(data) : data);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => { body += chunk; if (body.length > 12 * 1024 * 1024) { reject(new Error("Request too large (12 MB limit).")); req.destroy(); } });
    req.on("end", () => { try { resolve(JSON.parse(body || "{}")); } catch { reject(new Error("Invalid JSON request.")); } });
    req.on("error", reject);
  });
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (req.method === "GET" && url.pathname === "/api/status") {
    return send(res, 200, {configured: Boolean(API_KEY), model: MODEL, provider: API_BASE.includes("groq.com") ? "Groq (OpenAI-compatible)" : (API_BASE.includes("openai.com") ? "OpenAI API" : "Custom OpenAI-compatible API")});
  }
  if (req.method === "POST" && url.pathname === "/api/chat") {
    if (!API_KEY) return send(res, 503, {error:"GOON AI needs an API key. Add AI_API_KEY to your environment, then restart the server."});
    try {
      const body = await readBody(req);
      if (!Array.isArray(body.messages) || body.messages.length === 0) return send(res, 400, {error:"Please send a message."});
      const messages = body.messages.slice(-30).map(m => {
        const role = ["user","assistant"].includes(m.role) ? m.role : "user";
        if (typeof m.content === "string") return {role, content:m.content.slice(0,30000)};
        if (Array.isArray(m.content)) return {role, content:m.content.slice(0,8)};
        return {role, content:String(m.content || "").slice(0,30000)};
      });
      const system = {
        role:"system",
        content:"You are GOON AI, a capable, friendly, practical personal AI assistant. Give accurate, clear answers. Be honest about uncertainty and never claim to have performed actions you cannot perform. For code, provide complete working solutions. Keep a helpful, confident tone. The user may be on a phone, so make instructions mobile-friendly."
      };
      const payload = {model: MODEL, messages:[system, ...messages], temperature:0.7};
      const upstream = await fetch(`${API_BASE}/chat/completions`, {
        method:"POST",
        headers:{"Authorization":`Bearer ${API_KEY}`, "Content-Type":"application/json"},
        body:JSON.stringify(payload),
        signal:AbortSignal.timeout(90000)
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) return send(res, upstream.status, {error:data.error?.message || `AI provider returned ${upstream.status}. Check your API settings.`});
      const answer = data.choices?.[0]?.message?.content;
      if (!answer) return send(res, 502, {error:"The AI provider returned an empty response."});
      return send(res, 200, {answer, model:data.model || MODEL});
    } catch (err) {
      return send(res, 500, {error:err.name === "TimeoutError" ? "The AI took too long. Try again." : err.message || "Unexpected server error."});
    }
  }
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, {error:"Method not allowed."});
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === "/") pathname = "/index.html";
  const target = path.resolve(PUBLIC, "." + pathname);
  if (!target.startsWith(PUBLIC + path.sep) && target !== path.join(PUBLIC,"index.html")) return send(res,404,{error:"Not found."});
  fs.readFile(target, (err, data) => {
    if (err) return send(res,404,{error:"File not found."});
    res.writeHead(200, {"Content-Type":mime[path.extname(target)] || "application/octet-stream", "X-Content-Type-Options":"nosniff"});
    res.end(req.method === "HEAD" ? undefined : data);
  });
});
server.listen(PORT, "0.0.0.0", () => console.log(`GOON AI running at http://localhost:${PORT}`));
