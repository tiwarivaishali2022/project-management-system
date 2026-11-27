import { memberColors } from "@/data/pmsConstants";
/** Local date as YYYY-MM-DD (not UTC, so "today" matches the user's calendar) */
export const toIsoDate = (d) => {
	const m = String(d.getMonth() + 1).padStart(2, "0");
	const day = String(d.getDate()).padStart(2, "0");
	return `${d.getFullYear()}-${m}-${day}`;
};
export const today = () => toIsoDate(new Date());
export const addDays = (iso, days) => {
	const d = parseIso(iso);
	d.setDate(d.getDate() + days);
	return toIsoDate(d);
};
export const parseIso = (iso) => {
	const [y, m, d] = iso.split("-").map(Number);
	return new Date(y, m - 1, d);
};
export const isValidIsoDate = (value) => {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
	const d = parseIso(value);
	return (
		toIsoDate(d) === value && d.getFullYear() >= 2000 && d.getFullYear() <= 2100
	);
};
export const formatDate = (iso) =>
	iso
		? parseIso(iso).toLocaleDateString("en-US", {
				month: "short",
				day: "numeric",
				year: "numeric",
			})
		: "—";
export const newId = (prefix) =>
	`${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const initials = (name) =>
	name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((p) => p[0]?.toUpperCase())
		.join("");
export const pickColor = (seed) => memberColors[seed % memberColors.length];
export const isOverdue = (task) =>
	task.status !== "done" && !!task.dueDate && task.dueDate < today();
export const projectProgress = (projectId, tasks) => {
	const list = tasks.filter((t) => t.projectId === projectId);
	if (list.length === 0) return 0;
	return Math.round(
		(list.filter((t) => t.status === "done").length / list.length) * 100,
	);
};
