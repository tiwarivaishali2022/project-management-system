// COMPONENTS //
import Icon from "@/components/pms/Icon";
// STYLES //
import styles from "@/components/pms/Ui.module.scss";
// DATA //
import { priorities, projectStatuses, taskStatuses } from "@/data/pmsConstants";
// UTILS //
import { initials } from "@/utils/pms";
/** Button Component */
export function Button({
	variant = "ghost",
	icon,
	children,
	className = "",
	...rest
}) {
	return (
		<button
			type="button"
			className={`${styles.btn} ${styles[`btn_${variant}`]} fs_14 text_600 ${className}`}
			{...rest}
		>
			{icon ? <Icon name={icon} size={18} /> : null}
			{children}
		</button>
	);
}
/** Icon-only button; label is required for accessibility */
export function IconButton({ icon, label, danger, ...rest }) {
	return (
		<button
			type="button"
			aria-label={label}
			title={label}
			className={`${styles.btn_icon} ${danger ? styles.btn_icon_danger : ""}`}
			{...rest}
		>
			<Icon name={icon} size={18} />
		</button>
	);
}
/** Card Component */
export function Card({ title, action, children, className = "" }) {
	return (
		<section className={`${styles.card} ${className}`}>
			{title ? (
				<div className={styles.card_head}>
					<h2 className="fs_16 text_600">{title}</h2>
					{action}
				</div>
			) : null}
			{children}
		</section>
	);
}
/** PageHeader Component */
export function PageHeader({ title, subtitle, action }) {
	return (
		<header className={styles.page_head}>
			<div>
				<h1 className="fs_24 text_700">{title}</h1>
				{subtitle ? <p className={`${styles.muted} fs_14`}>{subtitle}</p> : null}
			</div>
			{action}
		</header>
	);
}
/** Badge Component */
export function Badge({ tone = "neutral", children }) {
	const toneClass = tone === "neutral" ? "" : styles[`tone_${tone}`];
	return (
		<span className={`${styles.badge} ${toneClass} fs_12 text_600`}>
			{children}
		</span>
	);
}
const projectTone = {
	planning: "info",
	active: "accent",
	on_hold: "warning",
	completed: "success",
};
const taskTone = {
	todo: "neutral",
	in_progress: "accent",
	review: "warning",
	done: "success",
};
const priorityTone = {
	low: "neutral",
	medium: "info",
	high: "warning",
	urgent: "danger",
};
export const ProjectStatusBadge = ({ status }) => (
	<Badge tone={projectTone[status]}>
		{projectStatuses.find((s) => s.value === status)?.label}
	</Badge>
);
export const TaskStatusBadge = ({ status }) => (
	<Badge tone={taskTone[status]}>
		{taskStatuses.find((s) => s.value === status)?.label}
	</Badge>
);
export const PriorityBadge = ({ priority }) => (
	<Badge tone={priorityTone[priority]}>
		{priorities.find((s) => s.value === priority)?.label}
	</Badge>
);
/** ProgressBar Component */
export function ProgressBar({ value }) {
	return (
		<div className={styles.progress_row}>
			<div
				className={styles.progress}
				role="progressbar"
				aria-valuenow={value}
				aria-valuemin={0}
				aria-valuemax={100}
			>
				<div
					className={`${styles.progress_bar} ${value === 100 ? styles.progress_done : ""}`}
					style={{ width: `${value}%` }}
				/>
			</div>
			<span className="fs_12 text_600">{value}%</span>
		</div>
	);
}
/** Avatar Component */
export function Avatar({ member, size = "md" }) {
	const sizeClass =
		size === "sm" ? styles.avatar_sm : size === "lg" ? styles.avatar_lg : "";
	const text = size === "lg" ? "fs_20" : "fs_12";
	if (!member) {
		return (
			<span
				className={`${styles.avatar} ${styles.avatar_muted} ${sizeClass} ${text} text_600`}
				title="Unassigned"
			>
				?
			</span>
		);
	}
	return (
		<span
			className={`${styles.avatar} ${sizeClass} ${text} text_600`}
			style={{ background: member.color }}
			title={member.name}
		>
			{initials(member.name)}
		</span>
	);
}
/** AvatarStack Component */
export function AvatarStack({ members, max = 4 }) {
	const shown = members.slice(0, max);
	const extra = members.length - shown.length;
	return (
		<div className={styles.avatar_stack}>
			{shown.map((m) => (
				<Avatar key={m.id} member={m} size="sm" />
			))}
			{extra > 0 ? (
				<span
					className={`${styles.avatar} ${styles.avatar_muted} ${styles.avatar_sm} fs_12 text_600`}
				>
					+{extra}
				</span>
			) : null}
		</div>
	);
}
/** EmptyState Component */
export function EmptyState({ title, text, action }) {
	return (
		<div className={styles.empty}>
			<h3 className={`${styles.empty_title} fs_18 text_600`}>{title}</h3>
			<p className="fs_14">{text}</p>
			{action}
		</div>
	);
}
/** Toolbar wrapper for search + filters */
export function Toolbar({ children }) {
	return <div className={styles.toolbar}>{children}</div>;
}
/** SearchInput Component (max 80 chars, per INPUT_VALIDATION.md) */
export function SearchInput({ value, onChange, placeholder }) {
	return (
		<div className={styles.search}>
			<Icon name="search" size={18} />
			<input
				type="search"
				className={`${styles.control} fs_14`}
				value={value}
				maxLength={80}
				placeholder={placeholder}
				aria-label={placeholder}
				onChange={(e) => onChange(e.target.value)}
			/>
		</div>
	);
}
/** FilterSelect: compact select used in toolbars */
export function FilterSelect({ value, onChange, label, options }) {
	return (
		<select
			className={`${styles.control} ${styles.control_auto} fs_14`}
			value={value}
			aria-label={label}
			onChange={(e) => onChange(e.target.value)}
		>
			<option value="all">{label}</option>
			{options.map((o) => (
				<option key={o.value} value={o.value}>
					{o.label}
				</option>
			))}
		</select>
	);
}
function Shell({ label, error, hint, wide, required, htmlFor, children }) {
	return (
		<div className={`${styles.field} ${wide ? styles.span_2 : ""}`}>
			<label htmlFor={htmlFor} className={`${styles.label} fs_14 text_600`}>
				{label}
				{required ? <span aria-hidden="true"> *</span> : null}
			</label>
			{children}
			{error ? (
				<span
					id={`${htmlFor}-err`}
					role="alert"
					className={`${styles.field_error} fs_12`}
				>
					{error}
				</span>
			) : hint ? (
				<span className={`${styles.field_hint} fs_12`}>{hint}</span>
			) : null}
		</div>
	);
}
const ctl = (error) =>
	`${styles.control} ${error ? styles.control_invalid : ""} fs_14`;
export function TextField({
	label,
	error,
	hint,
	wide,
	required,
	id,
	action,
	...rest
}) {
	return (
		<Shell
			label={label}
			error={error}
			hint={hint}
			wide={wide}
			required={required}
			htmlFor={id}
		>
			<span className={styles.control_wrap}>
				<input
					id={id}
					className={`${ctl(error)} ${action ? styles.control_with_action : ""}`}
					aria-invalid={!!error}
					aria-describedby={error ? `${id}-err` : undefined}
					{...rest}
				/>
				{action ? <span className={styles.control_action}>{action}</span> : null}
			</span>
		</Shell>
	);
}
export function TextAreaField({
	label,
	error,
	wide,
	required,
	id,
	value,
	maxLength,
	...rest
}) {
	return (
		<Shell
			label={label}
			error={error}
			hint={maxLength ? `${value.length}/${maxLength}` : undefined}
			wide={wide}
			required={required}
			htmlFor={id}
		>
			<textarea
				id={id}
				className={ctl(error)}
				value={value}
				maxLength={maxLength}
				aria-invalid={!!error}
				aria-describedby={error ? `${id}-err` : undefined}
				{...rest}
			/>
		</Shell>
	);
}
export function SelectField({
	label,
	error,
	wide,
	required,
	id,
	options,
	placeholder,
	...rest
}) {
	return (
		<Shell
			label={label}
			error={error}
			wide={wide}
			required={required}
			htmlFor={id}
		>
			<select
				id={id}
				className={ctl(error)}
				aria-invalid={!!error}
				aria-describedby={error ? `${id}-err` : undefined}
				{...rest}
			>
				{placeholder ? <option value="">{placeholder}</option> : null}
				{options.map((o) => (
					<option key={o.value} value={o.value}>
						{o.label}
					</option>
				))}
			</select>
		</Shell>
	);
}
export { styles as uiStyles };
