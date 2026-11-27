// UTILS //
import { handle, json, readJson } from "@/services/http";
import { isResource, parseInput } from "@/services/schemas";
import { ApiError, createRecord, getRefs } from "@/services/store";
import { newId, pickColor } from "@/utils/pms";

const prefix = { members: "m", projects: "p", tasks: "t" };

/** POST /api/{members|projects|tasks}: create a record. Ids and colors are server-made */
export const POST = handle(async (request, { params }) => {
	const { resource } = await params;
	if (!isResource(resource)) throw new ApiError(404, "Not found");
	const body = await readJson(request);
	const refs = await getRefs();
	const value = parseInput(resource, body, refs);
	const extra =
		resource === "members" ? { color: pickColor(refs.members.length) } : {};
	const record = await createRecord(resource, value, newId(prefix[resource]), extra);
	return json(record, 201);
});
