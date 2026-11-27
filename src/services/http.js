// UTILS //
import { ApiError } from "@/services/store";

const maxBodyBytes = 10 * 1024;

/** JSON response that is never cached */
export const json = (data, status = 200) =>
	Response.json(data, { status, headers: { "Cache-Control": "no-store" } });

/**
 * Guard for state-changing requests: JSON content type only, same-origin only
 * (CSRF), and a hard body-size limit. Returns the parsed body.
 */
export const readJson = async (request) => {
	const origin = request.headers.get("origin");
	if (origin && origin !== request.nextUrl.origin)
		throw new ApiError(403, "Forbidden");
	if (!(request.headers.get("content-type") || "").startsWith("application/json"))
		throw new ApiError(415, "Expected application/json");
	const text = await request.text();
	if (new TextEncoder().encode(text).length > maxBodyBytes)
		throw new ApiError(413, "Request too large");
	try {
		return JSON.parse(text);
	} catch {
		throw new ApiError(400, "Invalid JSON");
	}
};

/** Same-origin check for body-less state-changing requests (DELETE) */
export const checkOrigin = (request) => {
	const origin = request.headers.get("origin");
	if (origin && origin !== request.nextUrl.origin)
		throw new ApiError(403, "Forbidden");
};

/** Wrap a handler: known ApiErrors become safe responses, anything else is a generic 500 */
export const handle = (fn) => async (request, ctx) => {
	try {
		return await fn(request, ctx);
	} catch (err) {
		if (err instanceof ApiError)
			return json({ error: err.message, errors: err.errors }, err.status);
		console.error("API error:", err instanceof Error ? err.message : "unknown");
		return json({ error: "Something went wrong" }, 500);
	}
};
