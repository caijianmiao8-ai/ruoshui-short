import { NextResponse, type NextRequest } from "next/server";
import { customAlphabet } from "nanoid";
import { getSupabase } from "@/lib/supabase";

const SLUG_ALPHABET = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const generateSlug = customAlphabet(SLUG_ALPHABET, 4);

const RESERVED = new Set([
  "api",
  "_next",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  "admin",
  "static",
]);

const SLUG_REGEX = /^[a-zA-Z0-9_-]{1,4}$/;

function validateUrl(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  return parsed.toString();
}

function buildShort(req: NextRequest, slug: string): string {
  const shortDomain = process.env.SHORT_DOMAIN?.trim();
  if (shortDomain) {
    return `https://${shortDomain}/${slug}`;
  }
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "ruoshui.fun";
  const proto = req.headers.get("x-forwarded-proto") || "https";
  return `${proto}://${host}/${slug}`;
}

export async function POST(req: NextRequest) {
  let body: { url?: unknown; slug?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "无效请求" }, { status: 400 });
  }

  const url = validateUrl(body.url);
  if (!url) {
    return NextResponse.json({ error: "请输入有效的 http(s) 链接" }, { status: 400 });
  }

  const rawSlug = typeof body.slug === "string" ? body.slug.trim() : "";

  if (rawSlug) {
    if (!SLUG_REGEX.test(rawSlug)) {
      return NextResponse.json(
        { error: "短码只能包含字母数字 _-,长度 1-4" },
        { status: 400 }
      );
    }
    if (RESERVED.has(rawSlug.toLowerCase())) {
      return NextResponse.json({ error: "该短码被保留,请换一个" }, { status: 400 });
    }
    const { error } = await getSupabase().from("short_links").insert({ slug: rawSlug, url });
    if (error) {
      if (error.code === "23505") {
        return NextResponse.json({ error: "该短码已被使用" }, { status: 409 });
      }
      console.error("supabase insert error", error);
      return NextResponse.json({ error: "服务器错误" }, { status: 500 });
    }
    return NextResponse.json({ slug: rawSlug, short: buildShort(req, rawSlug) });
  }

  for (let i = 0; i < 5; i++) {
    const slug = generateSlug();
    if (RESERVED.has(slug.toLowerCase())) continue;
    const { error } = await getSupabase().from("short_links").insert({ slug, url });
    if (!error) {
      return NextResponse.json({ slug, short: buildShort(req, slug) });
    }
    if (error.code !== "23505") {
      console.error("supabase insert error", error);
      return NextResponse.json({ error: "服务器错误" }, { status: 500 });
    }
  }

  return NextResponse.json({ error: "生成失败,请重试" }, { status: 500 });
}
