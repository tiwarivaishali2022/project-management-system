// MODULES //
import { createServerClient } from "@supabase/ssr";
import { supabaseEnv } from "@/utils/supabase/env";
import { NextResponse } from "next/server";

/** Refresh the Supabase session and keep signed-out visitors out of the app and API */
export async function proxy(request) {
	let response = NextResponse.next({ request });
	const supabase = createServerClient(supabaseEnv().url, supabaseEnv().key,
		{
			cookies: {
				getAll: () => request.cookies.getAll(),
				setAll: (list) => {
					list.forEach(({ name, value }) => request.cookies.set(name, value));
					response = NextResponse.next({ request });
					list.forEach(({ name, value, options }) =>
						response.cookies.set(name, value, options),
					);
				},
			},
		},
	);
	// getUser() verifies the token with Supabase; getSession() alone is not trustworthy
	const {
		data: { user },
	} = await supabase.auth.getUser();
	const { pathname } = request.nextUrl;
	const copyCookies = (target) => {
		response.cookies.getAll().forEach((c) => target.cookies.set(c));
		return target;
	};

	if (!user && pathname.startsWith("/api/")) {
		return copyCookies(
			NextResponse.json({ error: "Not signed in" }, { status: 401 }),
		);
	}
	if (!user && pathname !== "/login" && !pathname.startsWith("/auth/")) {
		return copyCookies(NextResponse.redirect(new URL("/login", request.url)));
	}
	if (user && pathname === "/login") {
		return copyCookies(NextResponse.redirect(new URL("/dashboard", request.url)));
	}
	return response;
}

export const config = {
	matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|.*[.](?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
