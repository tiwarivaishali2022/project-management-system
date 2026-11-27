"use client";
// MODULES //
import { useMemo, useState } from "react";
import Link from "next/link";
// COMPONENTS //
import { ProjectFormModal } from "@/components/pms/Forms";
import { ConfirmDialog } from "@/components/pms/Modal";
import { useToast } from "@/components/pms/Toast";
import {
	AvatarStack,
	Button,
	Card,
	EmptyState,
	FilterSelect,
	IconButton,
	PageHeader,
	PriorityBadge,
	ProgressBar,
	ProjectStatusBadge,
	SearchInput,
	Toolbar,
} from "@/components/pms/Ui";
// CONTEXT //
import { useData } from "@/context/DataContext";
// UTILS //
import { formatDate, projectProgress } from "@/utils/pms";
import { cleanSearch } from "@/utils/validation";
// STYLES //
import styles from "@/styles/pages/Pms.module.scss";
// DATA //
import { priorities, projectStatuses } from "@/data/pmsConstants";
/** Projects Page */
export default function ProjectsPage() {
	const { projects, tasks, members, addProject, updateProject, deleteProject } =
		useData();
	const notify = useToast();
	const [query, setQuery] = useState("");
	const [status, setStatus] = useState("all");
	const [priority, setPriority] = useState("all");
	const [editing, setEditing] = useState(null);
	const [removing, setRemoving] = useState(null);
	const filtered = useMemo(() => {
		const q = cleanSearch(query).toLowerCase();
		return projects.filter(
			(p) =>
				(status === "all" || p.status === status) &&
				(priority === "all" || p.priority === priority) &&
				(!q ||
					p.name.toLowerCase().includes(q) ||
					p.description.toLowerCase().includes(q)),
		);
	}, [projects, query, status, priority]);
	const hasFilters = query !== "" || status !== "all" || priority !== "all";
	return (
		<div className={styles.stack}>
			<PageHeader
				title="Projects"
				subtitle={`${projects.length} total · ${filtered.length} shown`}
				action={
					<Button variant="primary" icon="plus" onClick={() => setEditing("new")}>
						New project
					</Button>
				}
			/>

			<Toolbar>
				<SearchInput
					value={query}
					onChange={setQuery}
					placeholder="Search projects"
				/>
				<FilterSelect
					value={status}
					onChange={setStatus}
					label="All statuses"
					options={projectStatuses}
				/>
				<FilterSelect
					value={priority}
					onChange={setPriority}
					label="All priorities"
					options={priorities}
				/>
				{hasFilters ? (
					<Button
						onClick={() => {
							setQuery("");
							setStatus("all");
							setPriority("all");
						}}
					>
						Clear filters
					</Button>
				) : null}
			</Toolbar>

			{filtered.length === 0 ? (
				<EmptyState
					title={
						projects.length === 0
							? "No projects yet"
							: "No projects match your filters"
					}
					text={
						projects.length === 0
							? "Create your first project to get started."
							: "Try a different search or clear the filters."
					}
					action={
						projects.length === 0 ? (
							<Button variant="primary" icon="plus" onClick={() => setEditing("new")}>
								New project
							</Button>
						) : undefined
					}
				/>
			) : (
				<div className={styles.cards}>
					{filtered.map((p) => {
						const projectTasks = tasks.filter((t) => t.projectId === p.id);
						const team = members.filter((m) => p.memberIds.includes(m.id));
						return (
							<Card key={p.id}>
								<div className={styles.project_card}>
									<div className={styles.card_top}>
										<div className={styles.list_main}>
											<Link
												href={`/tasks?project=${encodeURIComponent(p.id)}`}
												className={`${styles.link} fs_18 text_700`}
											>
												{p.name}
											</Link>
										</div>
										<div className={styles.card_badges}>
											<IconButton
												icon="edit"
												label={`Edit ${p.name}`}
												onClick={() => setEditing(p)}
											/>
											<IconButton
												icon="trash"
												danger
												label={`Delete ${p.name}`}
												onClick={() => setRemoving(p)}
											/>
										</div>
									</div>
									<p className={`${styles.card_desc} fs_14`}>
										{p.description || "No description"}
									</p>
									<div className={styles.card_badges}>
										<ProjectStatusBadge status={p.status} />
										<PriorityBadge priority={p.priority} />
									</div>
									<ProgressBar value={projectProgress(p.id, tasks)} />
									<div className={`${styles.card_meta} fs_12`}>
										<span>{projectTasks.length} tasks</span>
										<span>Due {formatDate(p.dueDate)}</span>
									</div>
									<div className={styles.card_foot}>
										{team.length > 0 ? (
											<AvatarStack members={team} />
										) : (
											<span className={`${styles.list_sub} fs_12`}>No team assigned</span>
										)}
										<span className={`${styles.list_sub} fs_12`}>
											Started {formatDate(p.startDate)}
										</span>
									</div>
								</div>
							</Card>
						);
					})}
				</div>
			)}

			{editing ? (
				<ProjectFormModal
					project={editing === "new" ? undefined : editing}
					members={members}
					onClose={() => setEditing(null)}
					onSave={(input) => {
						if (editing === "new") {
							addProject(input);
							notify("Project created");
						} else {
							updateProject(editing.id, input);
							notify("Project updated");
						}
						setEditing(null);
					}}
				/>
			) : null}

			{removing ? (
				<ConfirmDialog
					title="Delete project"
					message={`Delete "${removing.name}" and its ${tasks.filter((t) => t.projectId === removing.id).length} tasks? This cannot be undone.`}
					onCancel={() => setRemoving(null)}
					onConfirm={() => {
						deleteProject(removing.id);
						setRemoving(null);
						notify("Project deleted");
					}}
				/>
			) : null}
		</div>
	);
}
