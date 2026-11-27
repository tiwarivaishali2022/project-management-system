// MODULES //
import { createClient } from "@supabase/supabase-js";

/** Error with an HTTP status that is safe to show to the client */
export class ApiError extends Error {
	constructor(status, message, errors) {
		super(message);
		this.status = status;
		this.errors = errors;
	}
}

let client;
/** Server-only Supabase client (service role key; never import this in client code) */
const db = () => {
	if (!client) {
		const url = process.env.SUPABASE_URL;
		const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
		if (!url || !key) throw new Error("Supabase env vars are not set");
		client = createClient(url, key, { auth: { persistSession: false } });
	}
	return client;
};

/** Unwrap a Supabase response; DB errors are logged by `handle`, never sent to the client */
const check = ({ data, error }) => {
	if (error) throw new Error(`Database error: ${error.code || error.message}`);
	return data;
};

const projectSelect = "*, project_members(member_id)";

const toMember = (r) => ({
	id: r.id,
	name: r.name,
	email: r.email,
	role: r.role,
	color: r.color,
});
const toProject = (r) => ({
	id: r.id,
	name: r.name,
	description: r.description,
	status: r.status,
	priority: r.priority,
	startDate: r.start_date,
	dueDate: r.due_date,
	memberIds: (r.project_members || []).map((x) => x.member_id),
	createdAt: String(r.created_at).slice(0, 10),
});
const toTask = (r) => ({
	id: r.id,
	projectId: r.project_id,
	title: r.title,
	description: r.description,
	status: r.status,
	priority: r.priority,
	dueDate: r.due_date,
	assigneeId: r.assignee_id || "",
	createdAt: String(r.created_at).slice(0, 10),
});
const toSettings = (r) => ({
	userName: r?.user_name ?? "",
	userEmail: r?.user_email ?? "",
	theme: r?.theme ?? "light",
});

const config = {
	members: {
		table: "members",
		select: "*",
		out: toMember,
		row: (v, id) => ({ id, name: v.name, email: v.email, role: v.role }),
	},
	projects: {
		table: "projects",
		select: projectSelect,
		out: toProject,
		row: (v, id) => ({
			id,
			name: v.name,
			description: v.description,
			status: v.status,
			priority: v.priority,
			start_date: v.startDate,
			due_date: v.dueDate,
		}),
	},
	tasks: {
		table: "tasks",
		select: "*",
		out: toTask,
		row: (v, id) => ({
			id,
			project_id: v.projectId,
			title: v.title,
			description: v.description,
			status: v.status,
			priority: v.priority,
			due_date: v.dueDate,
			assignee_id: v.assigneeId || null,
		}),
	},
};

/** The whole workspace */
export const getAll = async () => {
	const [members, projects, tasks, settings] = await Promise.all([
		db().from("members").select("*").order("created_at", { ascending: true }),
		db().from("projects").select(projectSelect).order("created_at", { ascending: false }),
		db().from("tasks").select("*").order("created_at", { ascending: false }),
		db().from("settings").select("*").eq("id", 1).maybeSingle(),
	]);
	return {
		members: check(members).map(toMember),
		projects: check(projects).map(toProject),
		tasks: check(tasks).map(toTask),
		settings: toSettings(check(settings)),
	};
};

/** Minimal lookups the validators need for referential and uniqueness checks */
export const getRefs = async () => {
	const [members, projects] = await Promise.all([
		db().from("members").select("id, email"),
		db().from("projects").select("id"),
	]);
	return { members: check(members), projects: check(projects) };
};

export const getRecord = async (resource, id) => {
	const c = config[resource];
	const row = check(await db().from(c.table).select(c.select).eq("id", id).maybeSingle());
	return row ? c.out(row) : null;
};

const setProjectMembers = async (projectId, memberIds) => {
	check(await db().from("project_members").delete().eq("project_id", projectId));
	if (memberIds.length)
		check(
			await db()
				.from("project_members")
				.insert(memberIds.map((m) => ({ project_id: projectId, member_id: m }))),
		);
};

export const createRecord = async (resource, value, id, extra = {}) => {
	const c = config[resource];
	check(await db().from(c.table).insert({ ...c.row(value, id), ...extra }));
	if (resource === "projects") await setProjectMembers(id, value.memberIds);
	return getRecord(resource, id);
};

export const updateRecord = async (resource, id, value) => {
	const c = config[resource];
	const fields = c.row(value, id);
	delete fields.id;
	check(await db().from(c.table).update(fields).eq("id", id));
	if (resource === "projects") await setProjectMembers(id, value.memberIds);
	return getRecord(resource, id);
};

/** Foreign keys cascade: project -> tasks and links; member -> links, task assignee set null */
export const deleteRecord = async (resource, id) => {
	check(await db().from(config[resource].table).delete().eq("id", id));
};

export const updateSettings = async (patch) => {
	const row = { id: 1 };
	if ("userName" in patch) row.user_name = patch.userName;
	if ("userEmail" in patch) row.user_email = patch.userEmail;
	if ("theme" in patch) row.theme = patch.theme;
	check(await db().from("settings").upsert(row));
	return toSettings(check(await db().from("settings").select("*").eq("id", 1).single()));
};

export const clearAll = async () => {
	for (const table of ["tasks", "project_members", "projects", "members"]) {
		// Supabase requires a filter on delete; this matches every row
		check(await db().from(table).delete().not("created_at", "is", null));
	}
};
