// STYLES //
import styles from "@/components/pms/Charts.module.scss";
const fallback = "var(--pms_accent)";
/** DonutChart: proportions with a legend and a centre total */
export function DonutChart({ data, centerLabel }) {
	const total = data.reduce((sum, d) => sum + d.value, 0);
	const radius = 60;
	const circumference = 2 * Math.PI * radius;
	let offset = 0;
	return (
		<div className={styles.donut_wrap}>
			<div
				className={styles.donut}
				role="img"
				aria-label={`${centerLabel}: ${data.map((d) => `${d.label} ${d.value}`).join(", ")}`}
			>
				<svg viewBox="0 0 160 160" width="160" height="160">
					<circle
						className={styles.ring_bg}
						cx="80"
						cy="80"
						r={radius}
						fill="none"
						strokeWidth="18"
					/>
					{total > 0
						? data
								.filter((d) => d.value > 0)
								.map((d) => {
									const length = (d.value / total) * circumference;
									const el = (
										<circle
											key={d.label}
											cx="80"
											cy="80"
											r={radius}
											fill="none"
											strokeWidth="18"
											stroke={d.color ?? fallback}
											strokeDasharray={`${length} ${circumference - length}`}
											strokeDashoffset={-offset}
											transform="rotate(-90 80 80)"
										/>
									);
									offset += length;
									return el;
								})
						: null}
				</svg>
				<div className={styles.donut_center}>
					<span className="fs_24 text_700">{total}</span>
					<span className={`${styles.donut_label} fs_12`}>{centerLabel}</span>
				</div>
			</div>
			<ul className={styles.legend}>
				{data.map((d) => (
					<li key={d.label} className={`${styles.legend_item} fs_14`}>
						<span
							className={styles.legend_dot}
							style={{ background: d.color ?? fallback }}
						/>
						{d.label}
						<span className={`${styles.legend_value} text_600`}>{d.value}</span>
					</li>
				))}
			</ul>
		</div>
	);
}
/** HBarChart: labelled horizontal bars */
export function HBarChart({ data, max, format = (v) => String(v) }) {
	const top = max ?? Math.max(1, ...data.map((d) => d.value));
	if (data.length === 0)
		return <p className={`${styles.no_data} fs_14`}>No data yet</p>;
	return (
		<div className={styles.hbars}>
			{data.map((d) => (
				<div key={d.label}>
					<div className={`${styles.hbar_head} fs_14`}>
						<span className="text_500">{d.label}</span>
						<span className="text_600">{format(d.value)}</span>
					</div>
					<div className={styles.hbar_track}>
						<div
							className={styles.hbar_fill}
							style={{
								width: `${(d.value / top) * 100}%`,
								background: d.color ?? fallback,
							}}
						/>
					</div>
				</div>
			))}
		</div>
	);
}
/** ColumnChart: vertical bars */
export function ColumnChart({ data }) {
	const top = Math.max(1, ...data.map((d) => d.value));
	return (
		<div
			className={styles.columns}
			role="img"
			aria-label={data.map((d) => `${d.label} ${d.value}`).join(", ")}
		>
			{data.map((d) => (
				<div
					key={d.label}
					className={styles.column}
					title={`${d.label}: ${d.value}`}
				>
					<span className="fs_12 text_600">{d.value}</span>
					<div
						className={styles.column_bar}
						style={{
							height: `${(d.value / top) * 70}%`,
							background: d.color ?? fallback,
						}}
					/>
					<span className={`${styles.column_label} fs_12`}>{d.label}</span>
				</div>
			))}
		</div>
	);
}
