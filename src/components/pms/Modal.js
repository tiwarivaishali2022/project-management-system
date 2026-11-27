"use client";
// MODULES //
import { useEffect, useRef } from "react";
// COMPONENTS //
import { Button, IconButton } from "@/components/pms/Ui";
// STYLES //
import styles from "@/components/pms/Ui.module.scss";
/** Modal: overlay dialog with Esc-to-close, backdrop click, scroll lock and focus restore */
export default function Modal({
	title,
	onClose,
	children,
	footer,
	small,
	onSubmit,
}) {
	const panel = useRef(null);
	const closeRef = useRef(onClose);
	closeRef.current = onClose;
	useEffect(() => {
		const previous = document.activeElement;
		const onKey = (e) => {
			if (e.key === "Escape") closeRef.current();
			if (e.key === "Tab" && panel.current) {
				const items = panel.current.querySelectorAll(
					"button:not(:disabled), input, select, textarea, [href]",
				);
				if (items.length === 0) return;
				const first = items[0];
				const last = items[items.length - 1];
				if (e.shiftKey && document.activeElement === first) {
					e.preventDefault();
					last.focus();
				} else if (!e.shiftKey && document.activeElement === last) {
					e.preventDefault();
					first.focus();
				}
			}
		};
		document.addEventListener("keydown", onKey);
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		const firstField = panel.current?.querySelector("input, select, textarea");
		(firstField ?? panel.current)?.focus();
		return () => {
			document.removeEventListener("keydown", onKey);
			document.body.style.overflow = prevOverflow;
			previous?.focus?.();
		};
	}, []);
	const body = (
		<>
			<div className={styles.modal_body}>{children}</div>
			{footer ? <div className={styles.modal_foot}>{footer}</div> : null}
		</>
	);
	return (
		<div
			className={styles.modal_overlay}
			onMouseDown={(e) => {
				if (e.target === e.currentTarget) onClose();
			}}
		>
			<div
				ref={panel}
				tabIndex={-1}
				role="dialog"
				aria-modal="true"
				aria-label={title}
				className={`${styles.modal} ${small ? styles.modal_sm : ""}`}
			>
				<div className={styles.modal_head}>
					<h2 className="fs_18 text_700">{title}</h2>
					<IconButton icon="close" label="Close dialog" onClick={onClose} />
				</div>
				{onSubmit ? (
					<form noValidate onSubmit={onSubmit} className={styles.modal_form}>
						{body}
					</form>
				) : (
					body
				)}
			</div>
		</div>
	);
}
/** ConfirmDialog Component */
export function ConfirmDialog({
	title,
	message,
	confirmLabel = "Delete",
	onConfirm,
	onCancel,
}) {
	return (
		<Modal
			small
			title={title}
			onClose={onCancel}
			footer={
				<>
					<Button onClick={onCancel}>Cancel</Button>
					<Button variant="danger" onClick={onConfirm}>
						{confirmLabel}
					</Button>
				</>
			}
		>
			<p className="fs_14">{message}</p>
		</Modal>
	);
}
