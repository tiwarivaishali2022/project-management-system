"use client";
// MODULES //
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
// COMPONENTS //
import { TaskFormModal } from "@/components/pms/Forms";
import { ConfirmDialog } from "@/components/pms/Modal";
import { useToast } from "@/components/pms/Toast";
import {
	Avatar,
	Button,
	EmptyState,
	FilterSelect,
	IconButton,
	PageHeader,
	PriorityBadge,
	SearchInput,
	Toolbar,
	uiStyles,
} from "@/components/pms/Ui";
// CONTEXT //
import { useData } from "@/context/DataContext";
// UTILS //
import { formatDate, isOverdue } from "@/utils/pms";
import { cleanSearch } from "@/utils/validation";
// STYLES //
import styles from "@/styles/pages/Pms.module.scss";
// DATA //
import { priorities, priorityRank, taskStatuses } from "@/data/pmsConstants";
/** Tasks Page (wrapped in Suspense because it reads the URL query) */
export default function TasksPage() {
	return (
		<Suspense fallback={null}>
			<TasksView />
		</Suspense>
	);
}
function TasksView() {
	const {
		tasks,
		projects,
		members,
		addTask,
		updateTask,
		deleteTask,
		setTaskStatus,
	} = useData();
	const notify = useToast();
	const params = useSearchParams();
	const initialProject = params.get("project") ?? "all";
	const [query, setQuery] = useState("");
	const [status, setStatus] = useState("all");
	const [priority, setPriority] = useState("all");
	const [projectId, setProjectId] = useState(
		projects.some((p) => p.id === initialProject) ? initialProject : "all",
	);
	const [assignee, setAssignee] = useState("all");
	const [sort, setSort] = useState("due");
	const [editing, setEditing] = useState(null);
	const [removing, setRemoving] = useState(null);
	const rows = useMemo(() => {
		const q = cleanSearch(query).toLowerCase();
		const list = tasks.filter(
			(t) =>
				(status === "all" || t.status === status) &&
				(priority === "all" || t.priority === priority) &&
				(projectId === "all" || t.projectId === projectId) &&
				(assignee === "all" ||
					(assignee === "none" ? !t.assigneeId : t.assigneeId === assignee)) &&
				(!q ||
					t.title.toLowerCase().includes(q) ||
					t.description.toLowerCase().includes(q)),
		);
		return list.sort((a, b) => {
			if (sort === "priority")
				return priorityRank[b.priority] - priorityRank[a.priority];
			if (sort === "newest") return b.createdAt.localeCompare(a.createdAt);
			return a.dueDate.localeCompare(b.dueDate);
		});
	}, [tasks, query, status, priority, projectId, assignee, sort]);
	const hasFilters =
		query !== "" ||
		status !== "all" ||
		priority !== "all" ||
		projectId !== "all" ||
		assignee !== "all";
	const projectName = (id) =>
		projects.find((p) => p.id === id)?.name ?? "Deleted project";
	return (
		<div className={styles.stack}>
			<PageHeader
				title="Tasks"
				subtitle={`${tasks.length} total · ${rows.length} shown`}
				action={
					<Button
						variant="primary"
						icon="plus"
						disabled={projects.length === 0}
						title={projects.length === 0 ? "Create a project first" : undefined}
						onClick={() => setEditing("new")}
					>
						New task
					</Button>
				}
			/>

			<Toolbar>
				<SearchInput value={query} onChange={setQuery} placeholder="Search tasks" />
				<FilterSelect
					value={status}
					onChange={setStatus}
					label="All statuses"
					options={taskStatuses}
				/>
				<FilterSelect
					value={priority}
					onChange={setPriority}
					label="All priorities"
					options={priorities}
				/>
				<FilterSelect
					value={projectId}
					onChange={setProjectId}
					label="All projects"
					options={projects.map((p) => ({ value: p.id, label: p.name }))}
				/>
				<FilterSelect
					value={assignee}
					onChange={setAssignee}
					label="All assignees"
					options={[
						{ value: "none", label: "Unassigned" },
						...members.map((m) => ({ value: m.id, label: m.name })),
					]}
				/>
				<select
					className={`${uiStyles.control} ${uiStyles.control_auto} fs_14`}
					value={sort}
					aria-label="Sort tasks"
					onChange={(e) => setSort(e.target.value)}
				>
					<option value="due">Sort: Deadline</option>
					<option value="priority">Sort: Priority</option>
					<option value="newest">Sort: Newest</option>
				</select>
				{hasFilters ? (
					<Button
						onClick={() => {
							setQuery("");
							setStatus("all");
							setPriority("all");
							setProjectId("all");
							setAssignee("all");
						}}
					>
						Clear filters
					</Button>
				) : null}
			</Toolbar>

			{rows.length === 0 ? (
				<EmptyState
					title={tasks.length === 0 ? "No tasks yet" : "No tasks match your filters"}
					text={
						tasks.length === 0
							? "Create a task to start tracking work."
							: "Try a different search or clear the filters."
					}
				/>
			) : (
				<div className={uiStyles.table_wrap}>
					<table className={`${uiStyles.table} fs_14`}>
						<thead>
							<tr>
								<th scope="col">Task</th>
								<th scope="col">Project</th>
								<th scope="col">Assignee</th>
								<th scope="col">Priority</th>
								<th scope="col">Deadline</th>
								<th scope="col">Status</th>
								<th scope="col">
									<span className="sr_only">Actions</span>
								</th>
							</tr>
						</thead>
						<tbody>
							{rows.map((t) => (
								<tr key={t.id}>
									<td className={uiStyles.cell_title}>
										<div className={`${uiStyles.truncate} text_600`}>{t.title}</div>
										{t.description ? (
											<div className={`${uiStyles.truncate} ${uiStyles.muted} fs_12`}>
												{t.description}
											</div>
										) : null}
									</td>
									<td>{projectName(t.projectId)}</td>
									<td>
										<Avatar
											member={members.find((m) => m.id === t.assigneeId)}
											size="sm"
										/>
									</td>
									<td>
										<PriorityBadge priority={t.priority} />
									</td>
									<td className={isOverdue(t) ? uiStyles.overdue : ""}>
										{formatDate(t.dueDate)}
										{isOverdue(t) ? " · overdue" : ""}
									</td>
									<td>
										<select
											className={`${uiStyles.control} ${uiStyles.control_auto} fs_12`}
											value={t.status}
											aria-label={`Status of ${t.title}`}
											onChange={(e) => {
												setTaskStatus(t.id, e.target.value);
												notify("Status updated");
											}}
										>
											{taskStatuses.map((s) => (
												<option key={s.value} value={s.value}>
													{s.label}
												</option>
											))}
										</select>
									</td>
									<td>
										<div className={uiStyles.row_actions}>
											<IconButton
												icon="edit"
												label={`Edit ${t.title}`}
												onClick={() => setEditing(t)}
											/>
											<IconButton
												icon="trash"
												danger
												label={`Delete ${t.title}`}
												onClick={() => setRemoving(t)}
											/>
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}

			{editing ? (
				<TaskFormModal
					task={editing === "new" ? undefined : editing}
					defaultProjectId={projectId !== "all" ? projectId : undefined}
					projects={projects}
					members={members}
					onClose={() => setEditing(null)}
					onSave={(input) => {
						if (editing === "new") {
							addTask(input);
							notify("Task created");
						} else {
							updateTask(editing.id, input);
							notify("Task updated");
						}
						setEditing(null);
					}}
				/>
			) : null}

			{removing ? (
				<ConfirmDialog
					title="Delete task"
					message={`Delete "${removing.title}"? This cannot be undone.`}
					onCancel={() => setRemoving(null)}
					onConfirm={() => {
						deleteTask(removing.id);
						setRemoving(null);
						notify("Task deleted");
					}}
				/>
			) : null}
		</div>
	);
}
