/** Quote a CSV cell; neutralise spreadsheet formulas (CSV injection) by prefixing risky starts */
const csvCell = (value) => {
	const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
	return `"${safe.replace(/"/g, '""')}"`;
};
export const toCsv = (rows) =>
	rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
/** Trigger a browser download of text content */
export const downloadFile = (filename, content, type) => {
	const url = URL.createObjectURL(
		new Blob([content], { type: `${type};charset=utf-8` }),
	);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	URL.revokeObjectURL(url);
};
