"use client";
// MODULES //
import { useState } from "react";
// COMPONENTS //
import Modal from "@/components/pms/Modal";
import {
	Button,
	SelectField,
	TextAreaField,
	TextField,
	uiStyles,
} from "@/components/pms/Ui";
// UTILS //
import { addDays, today } from "@/utils/pms";
import {
	validateMember,
	validateProject,
	validateTask,
} from "@/utils/validation";
// DATA //
import { priorities, projectStatuses, taskStatuses } from "@/data/pmsConstants";
/** Shared footer buttons */
const Footer = ({ onClose, label }) => (
	<>
		<Button onClick={onClose}>Cancel</Button>
		<Button variant="primary" type="submit">
			{label}
		</Button>
	</>
);
/** ProjectFormModal Component */
export function ProjectFormModal({ project, members, onSave, onClose }) {
	const [form, setForm] = useState(
		project
			? {
					name: project.name,
					description: project.description,
					status: project.status,
					priority: project.priority,
					startDate: project.startDate,
					dueDate: project.dueDate,
					memberIds: project.memberIds,
				}
			: {
					name: "",
					description: "",
					status: "planning",
					priority: "medium",
					startDate: today(),
					dueDate: addDays(today(), 30),
					memberIds: [],
				},
	);
	const [errors, setErrors] = useState({});
	const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
	const submit = (e) => {
		e.preventDefault();
		const known = new Set(members.map((m) => m.id));
		const result = validateProject({
			...form,
			memberIds: form.memberIds.filter((id) => known.has(id)),
		});
		if (!result.ok || !result.value) return setErrors(result.errors);
		onSave(result.value);
	};
	const toggleMember = (id) =>
		set(
			"memberIds",
			form.memberIds.includes(id)
				? form.memberIds.filter((m) => m !== id)
				: [...form.memberIds, id],
		);
	return (
		<Modal
			title={project ? "Edit project" : "New project"}
			onClose={onClose}
			onSubmit={submit}
			footer={
				<Footer
					onClose={onClose}
					label={project ? "Save changes" : "Create project"}
				/>
			}
		>
			<div className={uiStyles.form_grid}>
				<TextField
					id="pf-name"
					label="Project name"
					required
					wide
					maxLength={50}
					value={form.name}
					error={errors.name}
					onChange={(e) => set("name", e.target.value)}
				/>
				<TextAreaField
					id="pf-desc"
					label="Description"
					wide
					maxLength={250}
					value={form.description}
					error={errors.description}
					onChange={(e) => set("description", e.target.value)}
				/>
				<SelectField
					id="pf-status"
					label="Status"
					value={form.status}
					error={errors.status}
					options={projectStatuses}
					onChange={(e) => set("status", e.target.value)}
				/>
				<SelectField
					id="pf-priority"
					label="Priority"
					value={form.priority}
					error={errors.priority}
					options={priorities}
					onChange={(e) => set("priority", e.target.value)}
				/>
				<TextField
					id="pf-start"
					type="date"
					label="Start date"
					required
					value={form.startDate}
					error={errors.startDate}
					onChange={(e) => set("startDate", e.target.value)}
				/>
				<TextField
					id="pf-due"
					type="date"
					label="Due date"
					required
					value={form.dueDate}
					error={errors.dueDate}
					onChange={(e) => set("dueDate", e.target.value)}
				/>
				<div className={`${uiStyles.field} ${uiStyles.span_2}`}>
					<span className={`${uiStyles.label} fs_14 text_600`}>Team</span>
					{members.length === 0 ? (
						<span className="fs_14">Add team members first to assign them.</span>
					) : (
						<div className={uiStyles.chips}>
							{members.map((m) => (
								<label key={m.id} className={`${uiStyles.chip} fs_14`}>
									<input
										type="checkbox"
										checked={form.memberIds.includes(m.id)}
										onChange={() => toggleMember(m.id)}
									/>
									{m.name}
								</label>
							))}
						</div>
					)}
				</div>
			</div>
		</Modal>
	);
}
/** TaskFormModal Component */
export function TaskFormModal({
	task,
	defaultProjectId,
	defaultDueDate,
	projects,
	members,
	onSave,
	onClose,
}) {
	const [form, setForm] = useState(
		task
			? {
					projectId: task.projectId,
					title: task.title,
					description: task.description,
					status: task.status,
					priority: task.priority,
					dueDate: task.dueDate,
					assigneeId: task.assigneeId,
				}
			: {
					projectId: defaultProjectId ?? projects[0]?.id ?? "",
					title: "",
					description: "",
					status: "todo",
					priority: "medium",
					dueDate: defaultDueDate ?? addDays(today(), 7),
					assigneeId: "",
				},
	);
	const [errors, setErrors] = useState({});
	const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
	const submit = (e) => {
		e.preventDefault();
		const result = validateTask(form);
		if (!result.ok || !result.value) return setErrors(result.errors);
		// Only accept references that exist
		if (!projects.some((p) => p.id === result.value?.projectId))
			return setErrors({ projectId: "Choose a project" });
		const assignee = members.some((m) => m.id === result.value?.assigneeId)
			? result.value.assigneeId
			: "";
		onSave({ ...result.value, assigneeId: assignee });
	};
	return (
		<Modal
			title={task ? "Edit task" : "New task"}
			onClose={onClose}
			onSubmit={submit}
			footer={
				<Footer onClose={onClose} label={task ? "Save changes" : "Create task"} />
			}
		>
			<div className={uiStyles.form_grid}>
				<TextField
					id="tf-title"
					label="Title"
					required
					wide
					maxLength={50}
					value={form.title}
					error={errors.title}
					onChange={(e) => set("title", e.target.value)}
				/>
				<TextAreaField
					id="tf-desc"
					label="Description"
					wide
					maxLength={250}
					value={form.description}
					error={errors.description}
					onChange={(e) => set("description", e.target.value)}
				/>
				<SelectField
					id="tf-project"
					label="Project"
					required
					value={form.projectId}
					error={errors.projectId}
					placeholder="Select a project"
					options={projects.map((p) => ({ value: p.id, label: p.name }))}
					onChange={(e) => set("projectId", e.target.value)}
				/>
				<SelectField
					id="tf-assignee"
					label="Assignee"
					value={form.assigneeId}
					placeholder="Unassigned"
					options={members.map((m) => ({ value: m.id, label: m.name }))}
					onChange={(e) => set("assigneeId", e.target.value)}
				/>
				<SelectField
					id="tf-status"
					label="Status"
					value={form.status}
					error={errors.status}
					options={taskStatuses}
					onChange={(e) => set("status", e.target.value)}
				/>
				<SelectField
					id="tf-priority"
					label="Priority"
					value={form.priority}
					error={errors.priority}
					options={priorities}
					onChange={(e) => set("priority", e.target.value)}
				/>
				<TextField
					id="tf-due"
					type="date"
					label="Deadline"
					required
					value={form.dueDate}
					error={errors.dueDate}
					onChange={(e) => set("dueDate", e.target.value)}
				/>
			</div>
		</Modal>
	);
}
/** MemberFormModal Component */
export function MemberFormModal({ member, existingEmails, onSave, onClose }) {
	const [form, setForm] = useState({
		name: member?.name ?? "",
		email: member?.email ?? "",
		role: member?.role ?? "",
	});
	const [errors, setErrors] = useState({});
	const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
	const submit = (e) => {
		e.preventDefault();
		const result = validateMember(form);
		if (!result.ok || !result.value) return setErrors(result.errors);
		const dup = existingEmails.some(
			(x) => x.toLowerCase() === result.value?.email.toLowerCase(),
		);
		if (dup)
			return setErrors({ email: "A member with this email already exists" });
		onSave(result.value);
	};
	return (
		<Modal
			title={member ? "Edit team member" : "Add team member"}
			onClose={onClose}
			onSubmit={submit}
			footer={
				<Footer onClose={onClose} label={member ? "Save changes" : "Add member"} />
			}
		>
			<div className={uiStyles.form_grid}>
				<TextField
					id="mf-name"
					label="Full name"
					required
					wide
					maxLength={32}
					value={form.name}
					error={errors.name}
					onChange={(e) => set("name", e.target.value)}
				/>
				<TextField
					id="mf-email"
					type="email"
					label="Email"
					required
					wide
					maxLength={100}
					value={form.email}
					error={errors.email}
					onChange={(e) => set("email", e.target.value)}
				/>
				<TextField
					id="mf-role"
					label="Role"
					required
					wide
					maxLength={50}
					value={form.role}
					error={errors.role}
					onChange={(e) => set("role", e.target.value)}
				/>
			</div>
		</Modal>
	);
}
