/**
 * Utility to convert tabular records into a downloadable CSV file.
 * Handles quotes, commas, newlines, and UTF-8 BOM encoding.
 */
export function downloadCsv(filename, columns, rows) {
  const escapeCell = (val) => {
    if (val === null || val === undefined) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const headerLine = columns.map((col) => escapeCell(col.label)).join(",");
  const dataLines = rows.map((row) =>
    columns
      .map((col) => {
        const val = typeof col.accessor === "function" ? col.accessor(row) : row[col.accessor];
        return escapeCell(val);
      })
      .join(",")
  );

  const csvContent = "\uFEFF" + [headerLine, ...dataLines].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename.endsWith(".csv") ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
