// UTILS //
import { checkOrigin, handle, json } from "@/services/http";
import { clearAll, getAll } from "@/services/store";

/** GET /api/data: the whole workspace */
export const GET = handle(async () => json(await getAll()));

/** DELETE /api/data: remove every project, task and member (settings are kept) */
export const DELETE = handle(async (request) => {
	checkOrigin(request);
	await clearAll();
	return json(await getAll());
});
