"use client";
// MODULES //
import Link from "next/link";
// COMPONENTS //
import { DonutChart } from "@/components/pms/Charts";
import Icon from "@/components/pms/Icon";
import {
	Card,
	EmptyState,
	PageHeader,
	PriorityBadge,
	ProgressBar,
} from "@/components/pms/Ui";
// CONTEXT //
import { useData } from "@/context/DataContext";
// UTILS //
import { formatDate, isOverdue, projectProgress, today } from "@/utils/pms";
// STYLES //
import styles from "@/styles/pages/Pms.module.scss";
// DATA //
import {
	priorityRank,
	taskStatusColors,
	taskStatuses,
} from "@/data/pmsConstants";
/** Dashboard Page */
export default function DashboardPage() {
	const { projects, tasks, members } = useData();
	const activeProjects = projects.filter((p) => p.status === "active").length;
	const openTasks = tasks.filter((t) => t.status !== "done");
	const overdue = tasks.filter(isOverdue);
	const doneCount = tasks.length - openTasks.length;
	const upcoming = [...openTasks]
		.filter((t) => t.dueDate)
		.sort(
			(a, b) =>
				a.dueDate.localeCompare(b.dueDate) ||
				priorityRank[b.priority] - priorityRank[a.priority],
		)
		.slice(0, 6);
	const topProjects = projects
		.filter((p) => p.status !== "completed")
		.map((p) => ({ project: p, progress: projectProgress(p.id, tasks) }))
		.sort((a, b) => a.project.dueDate.localeCompare(b.project.dueDate))
		.slice(0, 5);
	const projectName = (id) =>
		projects.find((p) => p.id === id)?.name ?? "Unknown project";
	const todayIso = today();
	const stats = [
		{
			label: "Total projects",
			value: projects.length,
			icon: "projects",
			tone: "",
		},
		{
			label: "Active projects",
			value: activeProjects,
			icon: "dashboard",
			tone: styles.stat_success,
		},
		{
			label: "Open tasks",
			value: openTasks.length,
			icon: "tasks",
			tone: styles.stat_warning,
		},
		{
			label: "Overdue tasks",
			value: overdue.length,
			icon: "alert",
			tone: styles.stat_danger,
		},
	];
	return (
		<div className={styles.stack}>
			<PageHeader
				title="Dashboard"
				subtitle={`${members.length} team members · ${doneCount} of ${tasks.length} tasks completed`}
			/>

			<div className={styles.stats}>
				{stats.map((s) => (
					<Card key={s.label}>
						<div className={styles.stat}>
							<span className={`${styles.stat_icon} ${s.tone}`}>
								<Icon name={s.icon} size={22} />
							</span>
							<div>
								<div className="fs_28 text_700">{s.value}</div>
								<div className={`${styles.stat_label} fs_14`}>{s.label}</div>
							</div>
						</div>
					</Card>
				))}
			</div>

			<div className={styles.two_col_wide}>
				<Card
					title="Project progress"
					action={
						<Link href="/projects" className={`${styles.link} fs_14 text_600`}>
							View all
						</Link>
					}
				>
					{topProjects.length === 0 ? (
						<EmptyState
							title="No active projects"
							text="Create a project to start tracking progress."
						/>
					) : (
						<ul className={styles.list}>
							{topProjects.map(({ project, progress }) => (
								<li key={project.id} className={styles.list_item}>
									<div className={styles.list_main}>
										<div className={`${styles.truncate} fs_14 text_600`}>
											{project.name}
										</div>
										<div className={`${styles.list_sub} fs_12`}>
											Due {formatDate(project.dueDate)}
										</div>
									</div>
									<div className={styles.list_progress}>
										<ProgressBar value={progress} />
									</div>
								</li>
							))}
						</ul>
					)}
				</Card>

				<Card title="Tasks by status">
					<DonutChart
						centerLabel="tasks"
						data={taskStatuses.map((s) => ({
							label: s.label,
							value: tasks.filter((t) => t.status === s.value).length,
							color: taskStatusColors[s.value],
						}))}
					/>
				</Card>
			</div>

			<Card
				title="Upcoming deadlines"
				action={
					<Link href="/tasks" className={`${styles.link} fs_14 text_600`}>
						All tasks
					</Link>
				}
			>
				{upcoming.length === 0 ? (
					<EmptyState
						title="Nothing due"
						text="You have no open tasks with deadlines."
					/>
				) : (
					<ul className={styles.list}>
						{upcoming.map((t) => {
							const late = t.dueDate < todayIso;
							return (
								<li key={t.id} className={styles.list_item}>
									<div className={styles.list_main}>
										<div className={`${styles.truncate} fs_14 text_600`}>{t.title}</div>
										<div className={`${styles.list_sub} ${styles.truncate} fs_12`}>
											{projectName(t.projectId)}
										</div>
									</div>
									<PriorityBadge priority={t.priority} />
									<span
										className={`${late ? styles.danger_text : styles.list_sub} fs_12 text_600`}
									>
										{late ? "Overdue · " : ""}
										{formatDate(t.dueDate)}
									</span>
								</li>
							);
						})}
					</ul>
				)}
			</Card>
		</div>
	);
}
