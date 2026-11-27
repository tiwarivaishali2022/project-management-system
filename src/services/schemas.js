// UTILS //
import { emailField, nameField } from "@/utils/fields";
import {
	validateMember,
	validateProject,
	validateTask,
} from "@/utils/validation";
import { ApiError } from "@/services/store";

const isStr = (v) => typeof v === "string";

/** Writable fields per resource: anything else in a request body is ignored */
const WRITABLE = {
	members: { name: "s", email: "s", role: "s" },
	projects: {
		name: "s",
		description: "s",
		status: "s",
		priority: "s",
		startDate: "s",
		dueDate: "s",
		memberIds: "a",
	},
	tasks: {
		title: "s",
		description: "s",
		projectId: "s",
		status: "s",
		priority: "s",
		dueDate: "s",
		assigneeId: "s",
	},
};

const VALIDATORS = {
	members: validateMember,
	projects: validateProject,
	tasks: validateTask,
};

export const isResource = (name) => Object.hasOwn(WRITABLE, name);

/** Keep only allowed keys with the right primitive type; reject the rest */
const pick = (resource, body) => {
	if (!body || typeof body !== "object" || Array.isArray(body))
		throw new ApiError(400, "Invalid request body");
	const out = {};
	for (const [key, kind] of Object.entries(WRITABLE[resource])) {
		if (!(key in body)) continue;
		const v = body[key];
		if (kind === "s" && !isStr(v)) throw new ApiError(400, `Invalid ${key}`);
		if (kind === "a") {
			if (!Array.isArray(v) || v.length > 100 || !v.every(isStr))
				throw new ApiError(400, `Invalid ${key}`);
		}
		out[key] = v;
	}
	return out;
};

const DEFAULTS = {
	members: { name: "", email: "", role: "" },
	projects: {
		name: "",
		description: "",
		status: "",
		priority: "",
		startDate: "",
		dueDate: "",
		memberIds: [],
	},
	tasks: {
		title: "",
		description: "",
		projectId: "",
		status: "",
		priority: "",
		dueDate: "",
		assigneeId: "",
	},
};

/**
 * Validate a create/update body for a resource against the current db.
 * `existing` is the record being updated (its fields fill in omitted keys).
 */
export const parseInput = (resource, body, db, existing) => {
	const base = existing
		? Object.fromEntries(
				Object.keys(WRITABLE[resource]).map((k) => [k, existing[k]]),
			)
		: DEFAULTS[resource];
	const input = { ...base, ...pick(resource, body) };
	const result = VALIDATORS[resource](input);
	if (!result.ok) throw new ApiError(400, "Validation failed", result.errors);
	const value = result.value;
	const errors = {};

	// Ownership / referential checks: never trust client-supplied ids
	if (resource === "members") {
		const email = value.email.toLowerCase();
		if (
			db.members.some(
				(m) => m.id !== existing?.id && m.email.toLowerCase() === email,
			)
		)
			errors.email = "A member with this email already exists";
	}
	if (resource === "projects") {
		const ids = new Set(db.members.map((m) => m.id));
		if (!value.memberIds.every((id) => ids.has(id)))
			errors.memberIds = "Unknown team member";
		value.memberIds = [...new Set(value.memberIds)];
	}
	if (resource === "tasks") {
		if (!db.projects.some((p) => p.id === value.projectId))
			errors.projectId = "Unknown project";
		if (value.assigneeId && !db.members.some((m) => m.id === value.assigneeId))
			errors.assigneeId = "Unknown team member";
	}
	if (Object.keys(errors).length)
		throw new ApiError(400, "Validation failed", errors);
	return value;
};

const THEMES = ["light", "dark"];

/** Settings are optional text (blank until entered) plus a theme */
export const parseSettings = (body) => {
	if (!body || typeof body !== "object" || Array.isArray(body))
		throw new ApiError(400, "Invalid request body");
	const out = {};
	const errors = {};
	if ("userName" in body) {
		if (!isStr(body.userName)) errors.userName = "Invalid name";
		else if (body.userName.trim() === "") out.userName = "";
		else {
			const r = nameField(body.userName);
			if (r.ok) out.userName = r.value;
			else errors.userName = r.error;
		}
	}
	if ("userEmail" in body) {
		if (!isStr(body.userEmail)) errors.userEmail = "Invalid email";
		else if (body.userEmail.trim() === "") out.userEmail = "";
		else {
			const r = emailField(body.userEmail);
			if (r.ok) out.userEmail = r.value;
			else errors.userEmail = r.error;
		}
	}
	if ("theme" in body) {
		if (!THEMES.includes(body.theme)) errors.theme = "Invalid theme";
		else out.theme = body.theme;
	}
	if (Object.keys(errors).length)
		throw new ApiError(400, "Validation failed", errors);
	return out;
};
