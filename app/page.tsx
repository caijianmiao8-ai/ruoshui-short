"use client";

import { useState, type CSSProperties, type FormEvent } from "react";

export default function Home() {
  const [url, setUrl] = useState("");
  const [slug, setSlug] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setCopied(false);
    try {
      const res = await fetch("/api/shorten", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url, slug: slug || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "请求失败");
      setResult(data.short);
    } catch (err) {
      setError(err instanceof Error ? err.message : "未知错误");
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("复制失败,请手动复制");
    }
  }

  return (
    <main style={mainStyle}>
      <h1 style={{ fontSize: "2.5rem", margin: 0 }}>短链接</h1>
      <p style={{ color: "#888", marginTop: ".25rem" }}>把长链接变短</p>

      <form onSubmit={submit} style={{ marginTop: "2rem", display: "grid", gap: ".75rem" }}>
        <input
          required
          type="url"
          placeholder="https://example.com/some/long/url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          style={inputStyle}
        />
        <input
          type="text"
          placeholder="自定义短码(可选,1-4位字母数字 _-)"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          pattern="[a-zA-Z0-9_-]{1,4}"
          style={inputStyle}
        />
        <button type="submit" disabled={loading || !url} style={buttonStyle}>
          {loading ? "处理中..." : "生成短链接"}
        </button>
      </form>

      {result && (
        <div style={resultBoxStyle}>
          <div style={{ color: "#888", fontSize: ".85rem" }}>短链接已生成</div>
          <div style={resultRowStyle}>
            <a href={result} target="_blank" rel="noreferrer" style={linkStyle}>
              {result.replace(/^https?:\/\//, "")}
            </a>
            <button onClick={copy} style={smallBtnStyle}>
              {copied ? "已复制" : "复制"}
            </button>
          </div>
          <div style={{ color: "#666", fontSize: ".75rem", marginTop: ".5rem" }}>
            复制内容包含 https:// 前缀,粘贴到任何场景都能识别。
          </div>
        </div>
      )}

      {error && <div style={errorBoxStyle}>{error}</div>}
    </main>
  );
}

const mainStyle: CSSProperties = {
  padding: "4rem 1.5rem",
  maxWidth: 640,
  margin: "0 auto",
};

const inputStyle: CSSProperties = {
  padding: ".75rem 1rem",
  fontSize: "1rem",
  background: "#111",
  border: "1px solid #333",
  borderRadius: 8,
  color: "#ededed",
  outline: "none",
};

const buttonStyle: CSSProperties = {
  padding: ".75rem 1rem",
  fontSize: "1rem",
  background: "#79c0ff",
  border: "none",
  borderRadius: 8,
  color: "#000",
  cursor: "pointer",
  fontWeight: 600,
};

const smallBtnStyle: CSSProperties = {
  padding: ".4rem .75rem",
  fontSize: ".85rem",
  background: "#222",
  border: "1px solid #444",
  borderRadius: 6,
  color: "#ededed",
  cursor: "pointer",
  whiteSpace: "nowrap",
};

const resultBoxStyle: CSSProperties = {
  marginTop: "1.5rem",
  padding: "1rem",
  border: "1px solid #333",
  borderRadius: 8,
  background: "#0f0f0f",
};

const resultRowStyle: CSSProperties = {
  display: "flex",
  gap: ".5rem",
  alignItems: "center",
  marginTop: ".5rem",
};

const linkStyle: CSSProperties = {
  color: "#79c0ff",
  flex: 1,
  wordBreak: "break-all",
  textDecoration: "none",
};

const errorBoxStyle: CSSProperties = {
  marginTop: "1.5rem",
  padding: "1rem",
  border: "1px solid #5a2030",
  borderRadius: 8,
  color: "#ff8a8a",
  background: "#1a0a10",
};
