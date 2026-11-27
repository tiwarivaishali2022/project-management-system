"use client";
// MODULES //
import { useMemo, useState } from "react";
// COMPONENTS //
import { TaskFormModal } from "@/components/pms/Forms";
import { useToast } from "@/components/pms/Toast";
import {
	Button,
	Card,
	IconButton,
	PageHeader,
	PriorityBadge,
	TaskStatusBadge,
} from "@/components/pms/Ui";
// CONTEXT //
import { useData } from "@/context/DataContext";
// UTILS //
import { formatDate, isOverdue, parseIso, toIsoDate, today } from "@/utils/pms";
// STYLES //
import styles from "@/styles/pages/Pms.module.scss";
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** Calendar Page: month view of task deadlines and project due dates */
export default function CalendarPage() {
	const { tasks, projects, members, addTask } = useData();
	const notify = useToast();
	const [cursor, setCursor] = useState(() => {
		const d = new Date();
		return new Date(d.getFullYear(), d.getMonth(), 1);
	});
	const [selected, setSelected] = useState(today());
	const [creating, setCreating] = useState(false);
	const todayIso = today();
	// 6 weeks starting on the Sunday on/before the 1st
	const days = useMemo(() => {
		const start = new Date(cursor);
		start.setDate(1 - start.getDay());
		return Array.from({ length: 42 }, (_, i) => {
			const d = new Date(start);
			d.setDate(start.getDate() + i);
			return {
				iso: toIsoDate(d),
				day: d.getDate(),
				inMonth: d.getMonth() === cursor.getMonth(),
			};
		});
	}, [cursor]);
	const eventsFor = (iso) => ({
		tasks: tasks.filter((t) => t.dueDate === iso),
		projects: projects.filter((p) => p.dueDate === iso),
	});
	const move = (delta) =>
		setCursor((c) => new Date(c.getFullYear(), c.getMonth() + delta, 1));
	const goToday = () => {
		const d = new Date();
		setCursor(new Date(d.getFullYear(), d.getMonth(), 1));
		setSelected(todayIso);
	};
	const monthLabel = cursor.toLocaleDateString("en-US", {
		month: "long",
		year: "numeric",
	});
	const selectedEvents = eventsFor(selected);
	const projectName = (id) =>
		projects.find((p) => p.id === id)?.name ?? "Deleted project";
	return (
		<div className={styles.stack}>
			<PageHeader
				title="Calendar"
				subtitle="Task deadlines and project due dates"
				action={
					<Button
						variant="primary"
						icon="plus"
						disabled={projects.length === 0}
						onClick={() => setCreating(true)}
					>
						New task
					</Button>
				}
			/>

			<div className={styles.cal_layout}>
				<Card>
					<div className={styles.cal_head}>
						<h2 className="fs_20 text_700">{monthLabel}</h2>
						<div className={styles.cal_nav}>
							<Button onClick={goToday}>Today</Button>
							<IconButton
								icon="chevronLeft"
								label="Previous month"
								onClick={() => move(-1)}
							/>
							<IconButton
								icon="chevronRight"
								label="Next month"
								onClick={() => move(1)}
							/>
						</div>
					</div>

					<div className={styles.cal_grid}>
						{weekdays.map((w) => (
							<div key={w} className={`${styles.cal_dow} fs_12 text_600`}>
								{w}
							</div>
						))}
						{days.map((d) => {
							const ev = eventsFor(d.iso);
							const total = ev.tasks.length + ev.projects.length;
							const shown = [
								...ev.projects.map((p) => ({
									key: p.id,
									label: `Due: ${p.name}`,
									kind: "project",
								})),
								...ev.tasks.map((t) => ({
									key: t.id,
									label: t.title,
									kind: t.status === "done" ? "done" : isOverdue(t) ? "overdue" : "task",
								})),
							];
							return (
								<button
									key={d.iso}
									type="button"
									aria-pressed={selected === d.iso}
									aria-label={`${formatDate(d.iso)}, ${total} items`}
									className={`${styles.cal_day} ${d.inMonth ? "" : styles.cal_day_muted} ${selected === d.iso ? styles.cal_day_selected : ""} fs_12`}
									onClick={() => setSelected(d.iso)}
								>
									<span
										className={`${styles.cal_num} ${d.iso === todayIso ? styles.cal_today : ""} text_600`}
									>
										{d.day}
									</span>
									{shown.slice(0, 2).map((s) => (
										<span
											key={s.key}
											className={`${styles.cal_chip} ${
												s.kind === "project"
													? styles.cal_chip_project
													: s.kind === "done"
														? styles.cal_chip_done
														: s.kind === "overdue"
															? styles.cal_chip_overdue
															: ""
											}`}
										>
											{s.label}
										</span>
									))}
									{total > 2 ? (
										<span className={styles.cal_more}>+{total - 2} more</span>
									) : null}
									{total > 0 ? (
										<span className={styles.cal_dots}>
											{shown.slice(0, 3).map((s) => (
												<span key={s.key} className={styles.cal_dot} />
											))}
										</span>
									) : null}
								</button>
							);
						})}
					</div>
				</Card>

				<Card
					title={formatDate(selected)}
					action={
						<Button
							icon="plus"
							disabled={projects.length === 0}
							onClick={() => setCreating(true)}
						>
							Add
						</Button>
					}
				>
					{selectedEvents.tasks.length + selectedEvents.projects.length === 0 ? (
						<p className={`${styles.list_sub} fs_14`}>
							Nothing scheduled for this day.
						</p>
					) : (
						<ul className={styles.list}>
							{selectedEvents.projects.map((p) => (
								<li key={p.id} className={styles.list_item}>
									<div className={styles.list_main}>
										<div className="fs_14 text_600">{p.name}</div>
										<div className={`${styles.list_sub} fs_12`}>Project due date</div>
									</div>
								</li>
							))}
							{selectedEvents.tasks.map((t) => (
								<li key={t.id} className={styles.list_item}>
									<div className={styles.list_main}>
										<div className="fs_14 text_600">{t.title}</div>
										<div className={`${styles.list_sub} ${styles.truncate} fs_12`}>
											{projectName(t.projectId)}
										</div>
										<div className={styles.card_badges}>
											<TaskStatusBadge status={t.status} />
											<PriorityBadge priority={t.priority} />
										</div>
									</div>
								</li>
							))}
						</ul>
					)}
				</Card>
			</div>

			{creating ? (
				<TaskFormModal
					projects={projects}
					members={members}
					defaultDueDate={selected}
					onClose={() => setCreating(false)}
					onSave={(input) => {
						addTask(input);
						// jump to the month the task landed in
						const due = parseIso(input.dueDate);
						setCursor(new Date(due.getFullYear(), due.getMonth(), 1));
						setSelected(input.dueDate);
						setCreating(false);
						notify("Task created");
					}}
				/>
			) : null}
		</div>
	);
}
