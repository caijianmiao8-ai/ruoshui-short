import { NextResponse, type NextRequest } from "next/server";
import { getSupabase } from "@/lib/supabase";

const SLUG_REGEX = /^[a-zA-Z0-9_-]{3,32}$/;

export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  const slug = params.slug;
  if (!SLUG_REGEX.test(slug)) {
    return new NextResponse("not found", { status: 404 });
  }

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("short_links")
    .select("url")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) {
    return new NextResponse("not found", { status: 404 });
  }

  void supabase.rpc("increment_short_link_clicks", { p_slug: slug });

  return NextResponse.redirect(data.url, { status: 302 });
}
