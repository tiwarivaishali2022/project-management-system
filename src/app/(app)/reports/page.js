"use client";
// COMPONENTS //
import { ColumnChart, DonutChart, HBarChart } from "@/components/pms/Charts";
import { useToast } from "@/components/pms/Toast";
import { Button, Card, PageHeader, uiStyles } from "@/components/pms/Ui";
// CONTEXT //
import { useData } from "@/context/DataContext";
// UTILS //
import { downloadFile, toCsv } from "@/utils/download";
import { formatDate, isOverdue, projectProgress } from "@/utils/pms";
// STYLES //
import styles from "@/styles/pages/Pms.module.scss";
// DATA //
import {
	priorities,
	priorityColors,
	projectStatuses,
	taskStatusColors,
	taskStatuses,
} from "@/data/pmsConstants";
/** Reports Page: analytics over projects, tasks and workload */
export default function ReportsPage() {
	const { projects, tasks, members } = useData();
	const notify = useToast();
	const done = tasks.filter((t) => t.status === "done").length;
	const completion = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
	const overdue = tasks.filter(isOverdue).length;
	const avgProgress = projects.length
		? Math.round(
				projects.reduce((sum, p) => sum + projectProgress(p.id, tasks), 0) /
					projects.length,
			)
		: 0;
	const exportTasks = () => {
		const rows = [
			["Title", "Project", "Assignee", "Status", "Priority", "Deadline"],
			...tasks.map((t) => [
				t.title,
				projects.find((p) => p.id === t.projectId)?.name ?? "",
				members.find((m) => m.id === t.assigneeId)?.name ?? "Unassigned",
				taskStatuses.find((s) => s.value === t.status)?.label ?? t.status,
				priorities.find((p) => p.value === t.priority)?.label ?? t.priority,
				t.dueDate,
			]),
		];
		downloadFile("tasks-report.csv", toCsv(rows), "text/csv");
		notify("Report downloaded");
	};
	const summary = [
		{ label: "Task completion", value: `${completion}%` },
		{ label: "Average project progress", value: `${avgProgress}%` },
		{ label: "Overdue tasks", value: String(overdue) },
		{
			label: "Completed projects",
			value: String(projects.filter((p) => p.status === "completed").length),
		},
	];
	return (
		<div className={styles.stack}>
			<PageHeader
				title="Reports"
				subtitle="Analytics across your workspace"
				action={
					<Button icon="reports" disabled={tasks.length === 0} onClick={exportTasks}>
						Export tasks (CSV)
					</Button>
				}
			/>

			<div className={styles.stats}>
				{summary.map((s) => (
					<Card key={s.label}>
						<div className="fs_28 text_700">{s.value}</div>
						<div className={`${styles.stat_label} fs_14`}>{s.label}</div>
					</Card>
				))}
			</div>

			<div className={styles.two_col}>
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
				<Card title="Tasks by priority">
					<ColumnChart
						data={priorities.map((p) => ({
							label: p.label,
							value: tasks.filter((t) => t.priority === p.value).length,
							color: priorityColors[p.value],
						}))}
					/>
				</Card>
			</div>

			<div className={styles.two_col}>
				<Card title="Project progress">
					<HBarChart
						max={100}
						format={(v) => `${v}%`}
						data={projects.map((p) => ({
							label: p.name,
							value: projectProgress(p.id, tasks),
						}))}
					/>
				</Card>
				<Card title="Open tasks per team member">
					<HBarChart
						data={[
							...members.map((m) => ({
								label: m.name,
								value: tasks.filter((t) => t.assigneeId === m.id && t.status !== "done")
									.length,
								color: m.color,
							})),
							{
								label: "Unassigned",
								value: tasks.filter((t) => !t.assigneeId && t.status !== "done").length,
								color: "var(--pms_muted)",
							},
						]}
					/>
				</Card>
			</div>

			<Card title="Project summary">
				{projects.length === 0 ? (
					<p className={`${styles.list_sub} fs_14`}>No projects to report on.</p>
				) : (
					<div className={uiStyles.table_wrap}>
						<table className={`${uiStyles.table} fs_14`}>
							<thead>
								<tr>
									<th scope="col">Project</th>
									<th scope="col">Status</th>
									<th scope="col">Tasks</th>
									<th scope="col">Done</th>
									<th scope="col">Progress</th>
									<th scope="col">Due</th>
								</tr>
							</thead>
							<tbody>
								{projects.map((p) => {
									const list = tasks.filter((t) => t.projectId === p.id);
									return (
										<tr key={p.id}>
											<td className="text_600">{p.name}</td>
											<td>{projectStatuses.find((s) => s.value === p.status)?.label}</td>
											<td>{list.length}</td>
											<td>{list.filter((t) => t.status === "done").length}</td>
											<td>{projectProgress(p.id, tasks)}%</td>
											<td>{formatDate(p.dueDate)}</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				)}
			</Card>
		</div>
	);
}
