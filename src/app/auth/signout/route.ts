import { NextResponse } from "next/server";
import { supabaseAuth } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/env";

export async function POST() {
  const supabase = await supabaseAuth();
  await supabase.auth.signOut();
  return NextResponse.redirect(`${siteUrl}/`, 303);
}
