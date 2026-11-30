"use client";
// MODULES //
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
// COMPONENTS //
import Icon from "../../components/pms/Icon";
import { Avatar, Button, IconButton } from "../../components/pms/Ui";
// UTILS //
import { createClient } from "@/utils/supabase/client";
// CONTEXT //
import { useData } from "../../context/DataContext";
// STYLES //
import styles from "@/components/pms/AppShell.module.scss";
// DATA //
import { navItems } from "../../data/pmsConstants";
/** AppShell Component: sidebar + header + content area */
export default function AppShell({ children }) {
	const pathname = usePathname();
	const router = useRouter();
	const [open, setOpen] = useState(false);
	const { ready, error, settings, updateSettings, projects, tasks } = useData();
	// Close the mobile drawer after navigating
	useEffect(() => setOpen(false), [pathname]);
	useEffect(() => {
		if (!open) return;
		const onKey = (e) => e.key === "Escape" && setOpen(false);
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [open]);
	const current = navItems.find(
		(n) => pathname === n.href || pathname.startsWith(`${n.href}/`),
	);
	const signOut = async () => {
		await createClient().auth.signOut();
		router.replace("/login");
		router.refresh();
	};
	const dark = settings.theme === "dark";
	const openTasks = tasks.filter((t) => t.status !== "done").length;
	return (
		<div className={styles.app_shell}>
			{open ? (
				<div className={styles.backdrop} onClick={() => setOpen(false)} />
			) : null}

			<aside
				className={`${styles.sidebar} ${open ? styles.sidebar_open : ""}`}
				aria-label="Sidebar"
			>
				<div className={styles.brand}>
					<span className={styles.brand_mark}>
						<Icon name="check" size={20} />
					</span>
					<span className="fs_18 text_700">TaskFlow</span>
				</div>
				<nav className={styles.nav} aria-label="Main">
					{navItems.map((item) => {
						const active = current?.href === item.href;
						return (
							<Link
								key={item.href}
								href={item.href}
								aria-current={active ? "page" : undefined}
								className={`${styles.nav_link} ${active ? styles.nav_active : ""} fs_14 text_600`}
							>
								<Icon name={item.icon} />
								{item.label}
							</Link>
						);
					})}
				</nav>
				<div className={`${styles.sidebar_foot} fs_12`}>
					<strong className="text_600">{projects.length} projects</strong>
					<br />
					{openTasks} open tasks
				</div>
			</aside>

			<div className={styles.main}>
				<header className={styles.header}>
					<span className={styles.menu_btn}>
						<IconButton
							icon="menu"
							label="Open navigation"
							onClick={() => setOpen(true)}
						/>
					</span>
					<h2 className={`${styles.header_title} fs_18 text_700`}>
						{current?.label ?? "TaskFlow"}
					</h2>
					<IconButton
						icon={dark ? "sun" : "moon"}
						label={dark ? "Switch to light theme" : "Switch to dark theme"}
						onClick={() => updateSettings({ theme: dark ? "light" : "dark" })}
					/>
					<div className={styles.user}>
						<Avatar
							member={{
								id: "me",
								name: settings.userName || "User",
								email: "",
								role: "",
								color: "var(--pms_ink)",
							}}
						/>
						<div className={styles.user_text}>
							<span className="fs_14 text_600">{settings.userName}</span>
							<span className={`${styles.user_email} fs_12`}>
								{settings.userEmail}
							</span>
						</div>
					</div>
					<Button variant="primary" onClick={signOut}>
						Sign out
					</Button>
				</header>
				<main className={styles.content}>
					{error ? (
						<p className={`${styles.loading} fs_14`} role="alert">
							{error}
						</p>
					) : null}
					{ready ? (
						children
					) : (
						<p className={`${styles.loading} fs_14`}>Loading workspace…</p>
					)}
				</main>
			</div>
		</div>
	);
}
