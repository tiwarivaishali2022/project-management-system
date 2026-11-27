// UTILS //
import { checkOrigin, handle, json, readJson } from "@/services/http";
import { isResource, parseInput } from "@/services/schemas";
import {
	ApiError,
	deleteRecord,
	getRecord,
	getRefs,
	updateRecord,
} from "@/services/store";

const locate = async (params) => {
	const { resource, id } = await params;
	if (!isResource(resource)) throw new ApiError(404, "Not found");
	return { resource, id: String(id) };
};

/** PATCH /api/{resource}/{id}: update writable fields; omitted fields keep their value */
export const PATCH = handle(async (request, { params }) => {
	const { resource, id } = await locate(params);
	const body = await readJson(request);
	const existing = await getRecord(resource, id);
	if (!existing) throw new ApiError(404, "Not found");
	const value = parseInput(resource, body, await getRefs(), existing);
	return json(await updateRecord(resource, id, value));
});

/** DELETE /api/{resource}/{id}: remove a record (database foreign keys cascade) */
export const DELETE = handle(async (request, { params }) => {
	const { resource, id } = await locate(params);
	checkOrigin(request);
	if (!(await getRecord(resource, id))) throw new ApiError(404, "Not found");
	await deleteRecord(resource, id);
	return json({ ok: true });
});
