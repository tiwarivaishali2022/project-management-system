// UTILS //
import { handle, json, readJson } from "@/services/http";
import { parseSettings } from "@/services/schemas";
import { updateSettings } from "@/services/store";

/** PATCH /api/settings: update profile name, email and theme */
export const PATCH = handle(async (request) => {
	const patch = parseSettings(await readJson(request));
	return json(await updateSettings(patch));
});
