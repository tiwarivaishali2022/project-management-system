// MODULES //
import { createBrowserClient } from "@supabase/ssr";
// UTILS //
import { supabaseEnv } from "@/utils/supabase/env";

/** Browser Supabase client. Uses only the public anon key; the session lives in cookies */
export const createClient = () => {
	const { url, key } = supabaseEnv();
	return createBrowserClient(url, key);
};
