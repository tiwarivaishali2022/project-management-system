/** Supabase connection settings, read from the environment (nothing is hardcoded) */
export const supabaseEnv = () => {
	const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
	const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
	if (!raw || !key)
		throw new Error(
			"Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local. Add them and restart the dev server.",
		);
	// Accept a URL pasted with a path such as /rest/v1/: only the origin is the project URL
	return { url: new URL(raw).origin, key };
};
