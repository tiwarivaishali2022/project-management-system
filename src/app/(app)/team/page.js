"use client";
// MODULES //
import { useMemo, useState } from "react";
// COMPONENTS //
import { MemberFormModal } from "@/components/pms/Forms";
import { ConfirmDialog } from "@/components/pms/Modal";
import { useToast } from "@/components/pms/Toast";
import {
	Avatar,
	Button,
	Card,
	EmptyState,
	IconButton,
	PageHeader,
	SearchInput,
	Toolbar,
} from "@/components/pms/Ui";
// CONTEXT //
import { useData } from "@/context/DataContext";
// UTILS //
import { cleanSearch } from "@/utils/validation";
// STYLES //
import styles from "@/styles/pages/Pms.module.scss";
/** Team Members Page */
export default function TeamPage() {
	const { members, tasks, projects, addMember, updateMember, deleteMember } =
		useData();
	const notify = useToast();
	const [query, setQuery] = useState("");
	const [editing, setEditing] = useState(null);
	const [removing, setRemoving] = useState(null);
	const filtered = useMemo(() => {
		const q = cleanSearch(query).toLowerCase();
		return members.filter(
			(m) =>
				!q ||
				m.name.toLowerCase().includes(q) ||
				m.role.toLowerCase().includes(q) ||
				m.email.toLowerCase().includes(q),
		);
	}, [members, query]);
	return (
		<div className={styles.stack}>
			<PageHeader
				title="Team Members"
				subtitle={`${members.length} people`}
				action={
					<Button variant="primary" icon="plus" onClick={() => setEditing("new")}>
						Add member
					</Button>
				}
			/>

			<Toolbar>
				<SearchInput
					value={query}
					onChange={setQuery}
					placeholder="Search by name, role or email"
				/>
			</Toolbar>

			{filtered.length === 0 ? (
				<EmptyState
					title={
						members.length === 0 ? "No team members" : "No one matches your search"
					}
					text={
						members.length === 0
							? "Add people so you can assign them to projects and tasks."
							: "Try a different search."
					}
				/>
			) : (
				<div className={styles.cards}>
					{filtered.map((m) => {
						const mine = tasks.filter((t) => t.assigneeId === m.id);
						const done = mine.filter((t) => t.status === "done").length;
						const projectCount = projects.filter((p) =>
							p.memberIds.includes(m.id),
						).length;
						return (
							<Card key={m.id}>
								<div className={styles.member_card}>
									<div className={styles.member_top}>
										<Avatar member={m} size="lg" />
										<div className={styles.list_main}>
											<div className={`${styles.truncate} fs_18 text_700`}>{m.name}</div>
											<div className={`${styles.list_sub} ${styles.truncate} fs_14`}>
												{m.role}
											</div>
										</div>
										<IconButton
											icon="edit"
											label={`Edit ${m.name}`}
											onClick={() => setEditing(m)}
										/>
										<IconButton
											icon="trash"
											danger
											label={`Remove ${m.name}`}
											onClick={() => setRemoving(m)}
										/>
									</div>
									<a
										href={`mailto:${m.email}`}
										className={`${styles.link} ${styles.truncate} fs_14`}
									>
										{m.email}
									</a>
									<div className={`${styles.member_counts} fs_18 text_700`}>
										<div>
											{projectCount}
											<span className="fs_12 text_400">Projects</span>
										</div>
										<div>
											{mine.length - done}
											<span className="fs_12 text_400">Open</span>
										</div>
										<div>
											{done}
											<span className="fs_12 text_400">Done</span>
										</div>
									</div>
								</div>
							</Card>
						);
					})}
				</div>
			)}

			{editing ? (
				<MemberFormModal
					member={editing === "new" ? undefined : editing}
					existingEmails={members
						.filter((m) => editing === "new" || m.id !== editing.id)
						.map((m) => m.email)}
					onClose={() => setEditing(null)}
					onSave={(input) => {
						if (editing === "new") {
							addMember(input);
							notify("Member added");
						} else {
							updateMember(editing.id, input);
							notify("Member updated");
						}
						setEditing(null);
					}}
				/>
			) : null}

			{removing ? (
				<ConfirmDialog
					title="Remove team member"
					message={`Remove ${removing.name}? Their tasks will become unassigned and they will be removed from projects.`}
					confirmLabel="Remove"
					onCancel={() => setRemoving(null)}
					onConfirm={() => {
						deleteMember(removing.id);
						setRemoving(null);
						notify("Member removed");
					}}
				/>
			) : null}
		</div>
	);
}
