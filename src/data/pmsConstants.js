export const projectStatuses = [
	{ value: "planning", label: "Planning" },
	{ value: "active", label: "Active" },
	{ value: "on_hold", label: "On hold" },
	{ value: "completed", label: "Completed" },
];
export const taskStatuses = [
	{ value: "todo", label: "To do" },
	{ value: "in_progress", label: "In progress" },
	{ value: "review", label: "In review" },
	{ value: "done", label: "Done" },
];
export const priorities = [
	{ value: "low", label: "Low" },
	{ value: "medium", label: "Medium" },
	{ value: "high", label: "High" },
	{ value: "urgent", label: "Urgent" },
];
export const priorityRank = {
	low: 0,
	medium: 1,
	high: 2,
	urgent: 3,
};
export const taskStatusColors = {
	todo: "var(--pms_muted)",
	in_progress: "var(--pms_accent)",
	review: "var(--pms_warning)",
	done: "var(--pms_success)",
};
export const priorityColors = {
	low: "var(--pms_muted)",
	medium: "var(--pms_info)",
	high: "var(--pms_warning)",
	urgent: "var(--pms_danger)",
};
export const memberColors = [
	"#111111",
	"#404040",
	"#a16207",
	"#059669",
	"#be123c",
	"#0f766e",
	"#6b7280",
	"#92400e",
];
export const navItems = [
	{ href: "/dashboard", label: "Dashboard", icon: "dashboard" },
	{ href: "/projects", label: "Projects", icon: "projects" },
	{ href: "/tasks", label: "Tasks", icon: "tasks" },
	{ href: "/team", label: "Team Members", icon: "team" },
	{ href: "/calendar", label: "Calendar", icon: "calendar" },
	{ href: "/reports", label: "Reports", icon: "reports" },
	{ href: "/settings", label: "Settings", icon: "settings" },
];
