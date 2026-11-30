// MODULES //
import { createServerClient } from "@supabase/ssr";
import { supabaseEnv } from "@/utils/supabase/env";
import { cookies } from "next/headers";

/** Server Supabase client acting as the signed-in user (row-level security applies) */
export const createClient = async () => {
	const cookieStore = await cookies();
	return createServerClient(supabaseEnv().url, supabaseEnv().key,
		{
			cookies: {
				getAll: () => cookieStore.getAll(),
				setAll: (list) => {
					try {
						list.forEach(({ name, value, options }) =>
							cookieStore.set(name, value, options),
						);
					} catch {
						/* called from a Server Component: the proxy refreshes the session */
					}
				},
			},
		},
	);
};
