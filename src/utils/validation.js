import {
	emailField,
	messageField,
	nameField,
	searchField,
	titleField,
} from "@/utils/fields";
import { priorities, projectStatuses, taskStatuses } from "@/data/pmsConstants";
import { isValidIsoDate } from "@/utils/pms";
const run = (r, label) =>
	r.ok ? undefined : `${label}: ${r.error ?? "invalid value"}`;
const oneOf = (value, allowed) => allowed.some((a) => a.value === value);
/** Search input is data, capped at 80 chars. Returns a safe string */
export const cleanSearch = (raw) => {
	const r = searchField(raw);
	return r.ok ? String(r.value) : raw.slice(0, 80);
};
const checkDates = (start, due, errors) => {
	if (start !== null) {
		if (!isValidIsoDate(start)) errors.startDate = "Enter a valid start date";
	}
	if (!isValidIsoDate(due)) errors.dueDate = "Enter a valid due date";
	else if (start && !errors.startDate && due < start)
		errors.dueDate = "Due date must be after the start date";
};
export function validateProject(input) {
	const errors = {};
	const name = titleField(input.name.trim());
	if (!input.name.trim()) errors.name = "Project name is required";
	else
		errors.name =
			run(name, "Name") && "Name must be 1-50 characters, no control characters";
	if (input.description.trim()) {
		errors.description =
			run(messageField(input.description), "Description") &&
			"Description must be up to 250 characters";
	}
	if (!oneOf(input.status, projectStatuses)) errors.status = "Choose a status";
	if (!oneOf(input.priority, priorities)) errors.priority = "Choose a priority";
	checkDates(input.startDate, input.dueDate, errors);
	return finish(input, errors, (v) => ({
		...v,
		name: v.name.trim(),
		description: v.description.trim(),
	}));
}
export function validateTask(input) {
	const errors = {};
	if (!input.title.trim()) errors.title = "Title is required";
	else if (!titleField(input.title).ok)
		errors.title = "Title must be 1-50 characters, no control characters";
	if (input.description.trim() && !messageField(input.description).ok)
		errors.description = "Description must be up to 250 characters";
	if (!input.projectId) errors.projectId = "Choose a project";
	if (!oneOf(input.status, taskStatuses)) errors.status = "Choose a status";
	if (!oneOf(input.priority, priorities)) errors.priority = "Choose a priority";
	checkDates(null, input.dueDate, errors);
	return finish(input, errors, (v) => ({
		...v,
		title: v.title.trim(),
		description: v.description.trim(),
	}));
}
export function validateMember(input) {
	const errors = {};
	if (!nameField(input.name).ok)
		errors.name = "Name: up to 32 letters, spaces, apostrophes or hyphens";
	if (!emailField(input.email).ok)
		errors.email = "Enter a valid email (max 100 characters)";
	if (!input.role.trim()) errors.role = "Role is required";
	else if (!titleField(input.role).ok)
		errors.role = "Role must be up to 50 characters";
	return finish(input, errors, (v) => ({
		name: v.name.trim(),
		email: v.email.trim(),
		role: v.role.trim(),
	}));
}
function finish(input, errors, clean) {
	const real = Object.fromEntries(Object.entries(errors).filter(([, v]) => v));
	if (Object.keys(real).length > 0) return { ok: false, errors: real };
	return { ok: true, value: clean(input), errors: {} };
}
