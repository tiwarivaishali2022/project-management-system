"use client";
// MODULES //
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
// COMPONENTS //
import { Button, IconButton, TextField } from "@/components/pms/Ui";
// UTILS //
import { emailField, nameField, passwordField } from "@/utils/fields";
import { createClient } from "@/utils/supabase/client";
// STYLES //
import styles from "@/styles/pages/Login.module.scss";

/** Sign-up failures that are safe and useful to show, keyed by Supabase error code */
const signUpErrors = {
	user_already_exists:
		"An account with this email already exists. Sign in instead.",
	email_exists: "An account with this email already exists. Sign in instead.",
	weak_password: "That password is too weak. Use a longer, less common one.",
	email_address_invalid:
		"This email address is not accepted. Use a different one.",
	signup_disabled: "Sign-ups are turned off for this project.",
	email_provider_disabled: "Email sign-up is turned off for this project.",
	over_email_send_rate_limit:
		"Too many emails were sent. Wait a few minutes and try again.",
	over_request_rate_limit:
		"Too many attempts. Wait a few minutes and try again.",
};

/** Google "G" logo */
const GoogleLogo = () => (
	<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
		<path
			fill="#EA4335"
			d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"
		/>
		<path
			fill="#4285F4"
			d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"
		/>
		<path
			fill="#FBBC05"
			d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"
		/>
		<path
			fill="#34A853"
			d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"
		/>
	</svg>
);

/** Login Page: email + password sign in / sign up through Supabase Auth */
export default function LoginPage() {
	const router = useRouter();
	const [mode, setMode] = useState("signin");
	const [fullName, setFullName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [errors, setErrors] = useState({});
	const [message, setMessage] = useState("");
	const [busy, setBusy] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const signUp = mode === "signup";

	// A Google sign-in that failed on the way back lands here with ?error=oauth
	useEffect(() => {
		if (new URLSearchParams(window.location.search).get("error") === "oauth")
			setMessage("Google sign-in did not complete. Please try again.");
	}, []);

	const signInWithGoogle = async () => {
		setMessage("");
		setBusy(true);
		const { error } = await createClient().auth.signInWithOAuth({
			provider: "google",
			options: { redirectTo: `${window.location.origin}/auth/callback` },
		});
		// On success the browser leaves for Google; only a failure comes back here
		if (error) {
			setBusy(false);
			setMessage("Google sign-in is not available right now.");
		}
	};

	const submit = async (e) => {
		e.preventDefault();
		setMessage("");
		// Frontend checks are for usability; Supabase Auth enforces everything on the server
		const nm = signUp ? nameField(fullName) : { ok: true, value: "" };
		const em = emailField(email);
		const pw = signUp
			? passwordField(password)
			: { ok: password.length > 0 && password.length <= 128 };
		const next = {
			name: nm.ok ? undefined : "Up to 32 letters, spaces, apostrophes or hyphens",
			email: em.ok ? undefined : "Enter a valid email (max 100 characters)",
			password: pw.ok
				? undefined
				: signUp
					? "Password must be 12-128 characters"
					: "Enter your password",
		};
		setErrors(next);
		if (!nm.ok || !em.ok || !pw.ok) return;

		setBusy(true);
		const supabase = createClient();
		const { data, error } = signUp
			? await supabase.auth.signUp({
					email: em.value,
					password,
					options: { data: { full_name: nm.value } },
				})
			: await supabase.auth.signInWithPassword({ email: em.value, password });
		setBusy(false);

		if (error) {
			// Same message for wrong email and wrong password: do not reveal which accounts exist
			setMessage(
				signUp
					? (signUpErrors[error.code] ??
							`Could not create the account${error.code ? ` (${error.code})` : ""}. Check your details and try again.`)
					: error.code === "email_not_confirmed"
						? "Confirm your email first. Check your inbox for the link."
						: "Invalid email or password.",
			);
			return;
		}
		if (data.session) {
			router.replace("/dashboard");
			router.refresh();
			return;
		}
		setMessage("Check your email to confirm your account, then sign in.");
		setMode("signin");
		setPassword("");
	};

	return (
		<main className={styles.login_page}>
			<form className={styles.login_card} noValidate onSubmit={submit}>
				<h1 className="fs_24 text_700">{signUp ? "Create account" : "Sign in"}</h1>
				<p className={`${styles.login_sub} fs_14`}>
					{signUp
						? "Each account gets its own private workspace."
						: "Welcome back to TaskFlow."}
				</p>
				{signUp ? (
					<TextField
						id="auth-name"
						label="Full name"
						autoComplete="name"
						maxLength={32}
						value={fullName}
						error={errors.name}
						onChange={(e) => setFullName(e.target.value)}
					/>
				) : null}
				<TextField
					id="auth-email"
					type="email"
					label="Email"
					autoComplete="email"
					maxLength={100}
					value={email}
					error={errors.email}
					onChange={(e) => setEmail(e.target.value)}
				/>
				<TextField
					id="auth-password"
					type={showPassword ? "text" : "password"}
					label="Password"
					action={
						<IconButton
							icon={showPassword ? "eye_off" : "eye"}
							label={showPassword ? "Hide password" : "Show password"}
							aria-pressed={showPassword}
							onClick={() => setShowPassword((v) => !v)}
						/>
					}
					autoComplete={signUp ? "new-password" : "current-password"}
					maxLength={128}
					hint={signUp ? "At least 12 characters" : undefined}
					value={password}
					error={errors.password}
					onChange={(e) => setPassword(e.target.value)}
				/>
				{message ? (
					<p className={`${styles.login_message} fs_14`} role="alert">
						{message}
					</p>
				) : null}
				<Button variant="primary" type="submit" disabled={busy}>
					{busy ? "Please wait…" : signUp ? "Create account" : "Sign in"}
				</Button>
				<div className={`${styles.login_or} fs_12`}>or</div>
				<Button type="button" disabled={busy} onClick={signInWithGoogle}>
					<GoogleLogo />
					Continue with Google
				</Button>
				<button
					type="button"
					className={`${styles.login_switch} fs_14`}
					onClick={() => {
						setMode(signUp ? "signin" : "signup");
						setErrors({});
						setMessage("");
					}}
				>
					{signUp ? "Have an account? Sign in" : "New here? Create an account"}
				</button>
			</form>
		</main>
	);
}
