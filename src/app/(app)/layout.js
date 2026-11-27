// COMPONENTS //
import AppShell from "@/components/pms/AppShell";
import { ToastProvider } from "@/components/pms/Toast";
// CONTEXT //
import { DataProvider } from "@/context/DataContext";
// STYLES //
import "@/styles/globals/pms.scss";
export const metadata = {
	title: "TaskFlow — Project Management",
	description: "Plan projects, track tasks and keep your team in sync.",
	alternates: { canonical: "/dashboard" },
};
/** Layout shared by every project-management page */
export default function AppLayout({ children }) {
	return (
		<DataProvider>
			<ToastProvider>
				<AppShell>{children}</AppShell>
			</ToastProvider>
		</DataProvider>
	);
}
