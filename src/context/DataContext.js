"use client";
// MODULES //
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";

const DataContext = createContext(null);

const emptyData = () => ({
	projects: [],
	tasks: [],
	members: [],
	settings: { userName: "", userEmail: "", theme: "light" },
});

/** Call the API. Resolves to the parsed JSON or throws an Error with a safe message */
const api = async (url, options = {}) => {
	const res = await fetch(url, {
		...options,
		headers: options.body ? { "Content-Type": "application/json" } : undefined,
		cache: "no-store",
	});
	let body = null;
	try {
		body = await res.json();
	} catch {
		/* empty or non-JSON body */
	}
	if (!res.ok) {
		const err = new Error(body?.error || "Request failed");
		err.errors = body?.errors;
		throw err;
	}
	return body;
};

const send = (method, url, payload) =>
	api(url, {
		method,
		...(payload === undefined ? {} : { body: JSON.stringify(payload) }),
	});

/** Data Provider: the server is the source of truth; state mirrors its responses */
export function DataProvider({ children }) {
	const [data, setData] = useState(emptyData);
	const [ready, setReady] = useState(false);
	const [error, setError] = useState("");

	const reload = useCallback(async () => {
		const fresh = await api("/api/data");
		setData(fresh);
		return fresh;
	}, []);

	useEffect(() => {
		reload()
			.catch(() => setError("Could not load your workspace. Please refresh."))
			.finally(() => setReady(true));
	}, [reload]);

	useEffect(() => {
		document.documentElement.dataset.theme = data.settings.theme;
	}, [data.settings.theme]);

	/** Run a mutation; on failure show a message and re-sync with the server */
	const run = useCallback(
		async (job) => {
			setError("");
			try {
				await job();
				return true;
			} catch (err) {
				setError(err.message || "Request failed");
				reload().catch(() => {});
				return false;
			}
		},
		[reload],
	);

	const upsert = (key, record) =>
		setData((d) => ({
			...d,
			[key]: d[key].some((r) => r.id === record.id)
				? d[key].map((r) => (r.id === record.id ? record : r))
				: [record, ...d[key]],
		}));

	const create = useCallback(
		(key, input) =>
			run(async () => {
				const record = await send("POST", `/api/${key}`, input);
				setData((d) => ({
					...d,
					[key]: key === "members" ? [...d[key], record] : [record, ...d[key]],
				}));
			}),
		[run],
	);
	const update = useCallback(
		(key, id, input) =>
			run(async () => {
				upsert(key, await send("PATCH", `/api/${key}/${encodeURIComponent(id)}`, input));
			}),
		[run],
	);
	// Deleting cascades on the server (tasks of a project, assignee/member links)
	const remove = useCallback(
		(key, id) =>
			run(async () => {
				await send("DELETE", `/api/${key}/${encodeURIComponent(id)}`);
				await reload();
			}),
		[run, reload],
	);

	const addProject = useCallback((input) => create("projects", input), [create]);
	const updateProject = useCallback(
		(id, input) => update("projects", id, input),
		[update],
	);
	const deleteProject = useCallback((id) => remove("projects", id), [remove]);

	const addTask = useCallback((input) => create("tasks", input), [create]);
	const updateTask = useCallback((id, input) => update("tasks", id, input), [update]);
	const deleteTask = useCallback((id) => remove("tasks", id), [remove]);
	const setTaskStatus = useCallback(
		(id, status) => update("tasks", id, { status }),
		[update],
	);

	const addMember = useCallback((input) => create("members", input), [create]);
	const updateMember = useCallback(
		(id, input) => update("members", id, input),
		[update],
	);
	const deleteMember = useCallback((id) => remove("members", id), [remove]);

	const updateSettings = useCallback(
		(patch) =>
			run(async () => {
				const settings = await send("PATCH", "/api/settings", patch);
				setData((d) => ({ ...d, settings }));
			}),
		[run],
	);
	const clearData = useCallback(
		() =>
			run(async () => {
				setData(await send("DELETE", "/api/data"));
			}),
		[run],
	);

	const value = useMemo(
		() => ({
			...data,
			ready,
			error,
			addProject,
			updateProject,
			deleteProject,
			addTask,
			updateTask,
			deleteTask,
			setTaskStatus,
			addMember,
			updateMember,
			deleteMember,
			updateSettings,
			clearData,
		}),
		[
			data,
			ready,
			error,
			addProject,
			updateProject,
			deleteProject,
			addTask,
			updateTask,
			deleteTask,
			setTaskStatus,
			addMember,
			updateMember,
			deleteMember,
			updateSettings,
			clearData,
		],
	);

	return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
	const ctx = useContext(DataContext);
	if (!ctx) throw new Error("useData must be used inside DataProvider");
	return ctx;
}
