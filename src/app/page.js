import { redirect } from "next/navigation";
/** Home: the app starts at the dashboard */
export default function HomePage() {
	redirect("/dashboard");
}
