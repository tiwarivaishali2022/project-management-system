// MODULES //
import { DM_Sans } from "next/font/google";
// STYLES //
import "@/styles/globals/globals.scss";
const dmSans = DM_Sans({
	subsets: ["latin"],
	weight: ["300", "400", "500", "600", "700"],
	display: "swap",
	variable: "--font-primary",
});
export const metadata = {
	title: "TaskFlow — Project Management",
	description: "Plan projects, track tasks and keep your team in sync.",
};
/** Root Layout */
export default function RootLayout({ children }) {
	return (
		<html lang="en">
			<body className={dmSans.variable}>{children}</body>
		</html>
	);
}
