// MODULES //
import { NextResponse } from "next/server";
// UTILS //
import { createClient } from "@/utils/supabase/server";

/** OAuth return point: swap the one-time code for a session, then open the app */
export async function GET(request) {
	const { searchParams, origin } = new URL(request.url);
	const code = searchParams.get("code");
	if (code) {
		const supabase = await createClient();
		const { error } = await supabase.auth.exchangeCodeForSession(code);
		// Always the fixed dashboard path: never redirect to a client-supplied URL
		if (!error) return NextResponse.redirect(`${origin}/dashboard`);
	}
	return NextResponse.redirect(`${origin}/login?error=oauth`);
}
