"use client";
// MODULES //
import { useState } from "react";
// COMPONENTS //
import { ConfirmDialog } from "@/components/pms/Modal";
import { useToast } from "@/components/pms/Toast";
import { Button, Card, PageHeader, TextField } from "@/components/pms/Ui";
// CONTEXT //
import { useData } from "@/context/DataContext";
// UTILS //
import { downloadFile } from "@/utils/download";
import { emailField, nameField } from "@/utils/fields";
// STYLES //
import styles from "@/styles/pages/Pms.module.scss";
/** Settings Page: profile, theme and local data management */
export default function SettingsPage() {
	const {
		settings,
		updateSettings,
		clearData,
		projects,
		tasks,
		members,
	} = useData();
	const notify = useToast();
	const [name, setName] = useState(settings.userName);
	const [email, setEmail] = useState(settings.userEmail);
	const [errors, setErrors] = useState({});
	const [confirm, setConfirm] = useState(null);
	const saveProfile = async (e) => {
		e.preventDefault();
		// Blank is allowed (not entered yet); anything else must pass the shared validators
		const n = name.trim() === "" ? { ok: true, value: "" } : nameField(name);
		const m = email.trim() === "" ? { ok: true, value: "" } : emailField(email);
		const next = {
			name: n.ok ? undefined : "Up to 32 letters, spaces, apostrophes or hyphens",
			email: m.ok ? undefined : "Enter a valid email (max 100 characters)",
		};
		setErrors(next);
		if (!n.ok || !m.ok) return;
		// Frontend validation is for usability; the server validates again
		const saved = await updateSettings({
			userName: n.value,
			userEmail: m.value,
		});
		if (saved) notify("Profile saved");
	};
	const exportJson = () => {
		downloadFile(
			"taskflow-data.json",
			JSON.stringify({ projects, tasks, members }, null, 2),
			"application/json",
		);
		notify("Data exported");
	};
	return (
		<div className={styles.stack}>
			<PageHeader
				title="Settings"
				subtitle="Manage your profile, appearance and data"
			/>

			<div className={styles.two_col}>
				<Card title="Profile">
					<form className={styles.settings_form} noValidate onSubmit={saveProfile}>
						<TextField
							id="set-name"
							label="Full name"
							maxLength={32}
							value={name}
							error={errors.name}
							onChange={(e) => setName(e.target.value)}
						/>
						<TextField
							id="set-email"
							type="email"
							label="Email"
							maxLength={100}
							value={email}
							error={errors.email}
							onChange={(e) => setEmail(e.target.value)}
						/>
						<div>
							<Button variant="primary" type="submit">
								Save profile
							</Button>
						</div>
					</form>
				</Card>

				<Card title="Appearance">
					<p className={`${styles.list_sub} fs_14`}>
						Choose how TaskFlow looks on this device.
					</p>
					<div className={styles.theme_options}>
						<Button
							variant={settings.theme === "light" ? "primary" : "ghost"}
							icon="sun"
							aria-pressed={settings.theme === "light"}
							onClick={() => updateSettings({ theme: "light" })}
						>
							Light
						</Button>
						<Button
							variant={settings.theme === "dark" ? "primary" : "ghost"}
							icon="moon"
							aria-pressed={settings.theme === "dark"}
							onClick={() => updateSettings({ theme: "dark" })}
						>
							Dark
						</Button>
					</div>
				</Card>
			</div>

			<Card title="Data">
				<div className={styles.stack}>
					<p className={`${styles.list_sub} fs_14`}>
						Your workspace is stored on the server ({projects.length} projects,{" "}
						{tasks.length} tasks, {members.length} members).
					</p>
					<div className={styles.data_actions}>
						<Button onClick={exportJson}>Export JSON</Button>
						<Button variant="danger" onClick={() => setConfirm("clear")}>
							Delete all data
						</Button>
					</div>
				</div>
			</Card>

			{confirm ? (
				<ConfirmDialog
					title="Delete all data"
					message="Delete every project, task and team member? This cannot be undone."
					confirmLabel="Delete all"
					onCancel={() => setConfirm(null)}
					onConfirm={async () => {
						const done = await clearData();
						setConfirm(null);
						if (done) notify("All data deleted");
					}}
				/>
			) : null}
		</div>
	);
}
