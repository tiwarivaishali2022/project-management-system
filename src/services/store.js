// MODULES //
import { createClient } from "@/utils/supabase/server";
import { nameField } from "@/utils/fields";

/** Error with an HTTP status that is safe to show to the client */
export class ApiError extends Error {
	constructor(status, message, errors) {
		super(message);
		this.status = status;
		this.errors = errors;
	}
}

/** Supabase client acting as the signed-in user; every query is limited by RLS to their rows */
const db = () => createClient();

/** The verified signed-in user, or a 401 */
const requireUser = async (sb) => {
	const {
		data: { user },
	} = await sb.auth.getUser();
	if (!user) throw new ApiError(401, "Not signed in");
	return user;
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
const toSettings = (r, user) => ({
	userName: r?.user_name ?? "",
	userEmail: r?.user_email || user?.email || "",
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

/** Create the user's profile row on first load, from their sign-up name and email */
const ensureProfile = async (sb, user) => {
	const existing = check(
		await sb.from("settings").select("owner_id").eq("owner_id", user.id).maybeSingle(),
	);
	if (existing) return;
	const named = nameField(String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? ""));
	check(
		await sb.from("settings").upsert(
			{
				owner_id: user.id,
				user_name: named.ok ? named.value : "",
				user_email: String(user.email ?? "").slice(0, 100),
			},
			{ onConflict: "owner_id", ignoreDuplicates: true },
		),
	);
};

/** The whole workspace */
export const getAll = async () => {
	const sb = await db();
	const user = await requireUser(sb);
	await ensureProfile(sb, user);
	const [members, projects, tasks, settings] = await Promise.all([
		sb.from("members").select("*").order("created_at", { ascending: true }),
		sb.from("projects").select(projectSelect).order("created_at", { ascending: false }),
		sb.from("tasks").select("*").order("created_at", { ascending: false }),
		sb.from("settings").select("*").eq("owner_id", user.id).maybeSingle(),
	]);
	return {
		members: check(members).map(toMember),
		projects: check(projects).map(toProject),
		tasks: check(tasks).map(toTask),
		settings: toSettings(check(settings), user),
	};
};

/** Minimal lookups the validators need for referential and uniqueness checks */
export const getRefs = async () => {
	const sb = await db();
	const [members, projects] = await Promise.all([
		sb.from("members").select("id, email"),
		sb.from("projects").select("id"),
	]);
	return { members: check(members), projects: check(projects) };
};

export const getRecord = async (resource, id) => {
	const sb = await db();
	const c = config[resource];
	const row = check(await sb.from(c.table).select(c.select).eq("id", id).maybeSingle());
	return row ? c.out(row) : null;
};

const setProjectMembers = async (sb, projectId, memberIds) => {
	check(await sb.from("project_members").delete().eq("project_id", projectId));
	if (memberIds.length)
		check(
			await sb
				.from("project_members")
				.insert(memberIds.map((m) => ({ project_id: projectId, member_id: m }))),
		);
};

export const createRecord = async (resource, value, id, extra = {}) => {
	const sb = await db();
	const c = config[resource];
	check(await sb.from(c.table).insert({ ...c.row(value, id), ...extra }));
	if (resource === "projects") await setProjectMembers(sb, id, value.memberIds);
	return getRecord(resource, id);
};

export const updateRecord = async (resource, id, value) => {
	const sb = await db();
	const c = config[resource];
	const fields = c.row(value, id);
	delete fields.id;
	check(await sb.from(c.table).update(fields).eq("id", id));
	if (resource === "projects") await setProjectMembers(sb, id, value.memberIds);
	return getRecord(resource, id);
};

/** Foreign keys cascade: project -> tasks and links; member -> links, task assignee set null */
export const deleteRecord = async (resource, id) => {
	const sb = await db();
	check(await sb.from(config[resource].table).delete().eq("id", id));
};

export const updateSettings = async (patch) => {
	const sb = await db();
	const user = await requireUser(sb);
	const row = { owner_id: user.id };
	if ("userName" in patch) row.user_name = patch.userName;
	if ("userEmail" in patch) row.user_email = patch.userEmail;
	if ("theme" in patch) row.theme = patch.theme;
	check(await sb.from("settings").upsert(row));
	const saved = await sb.from("settings").select("*").eq("owner_id", user.id).single();
	return toSettings(check(saved), user);
};

export const clearAll = async () => {
	const sb = await db();
	await requireUser(sb);
	for (const table of ["tasks", "project_members", "projects", "members"]) {
		// Supabase requires a filter on delete; this matches every row
		check(await sb.from(table).delete().not("created_at", "is", null));
	}
};
