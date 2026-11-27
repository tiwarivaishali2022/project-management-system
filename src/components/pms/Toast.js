"use client";
// MODULES //
import { createContext, useCallback, useContext, useState } from "react";
// STYLES //
import styles from "@/components/pms/Ui.module.scss";
const ToastContext = createContext(() => undefined);
/** ToastProvider: shows short confirmation messages */
export function ToastProvider({ children }) {
	const [items, setItems] = useState([]);
	const notify = useCallback((message) => {
		const id = Date.now() + Math.random();
		setItems((list) => [...list, { id, message }]);
		window.setTimeout(
			() => setItems((list) => list.filter((i) => i.id !== id)),
			3000,
		);
	}, []);
	return (
		<ToastContext.Provider value={notify}>
			{children}
			<div className={styles.toasts} role="status" aria-live="polite">
				{items.map((i) => (
					<div key={i.id} className={`${styles.toast} fs_14 text_500`}>
						{i.message}
					</div>
				))}
			</div>
		</ToastContext.Provider>
	);
}
export const useToast = () => useContext(ToastContext);
