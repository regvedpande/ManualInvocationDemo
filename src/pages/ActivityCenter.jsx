import React, { useContext, useMemo, useState } from "react";
import {
  Box, Card, CardContent, Chip, Grid, InputAdornment, MenuItem, Stack,
  Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography, alpha,
  Button,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import TimelineIcon from "@mui/icons-material/Timeline";
import FlashOnIcon from "@mui/icons-material/FlashOn";
import GppGoodIcon from "@mui/icons-material/GppGood";
import RuleFolderIcon from "@mui/icons-material/RuleFolder";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import PageHeader from "../components/PageHeader";
import { AppContext } from "../context/InvocationContext";
import { downloadCsv } from "../utils/exportCsv";

const actionTone = (action) => {
  if (action.includes("Rejected") || action.includes("Deleted")) return { color: "#dc2626", bg: "#fef2f2", border: "#fecaca" };
  if (action.includes("Approved") || action.includes("Activated")) return { color: "#059669", bg: "#ecfdf5", border: "#a7f3d0" };
  if (action.includes("Submitted") || action.includes("Added")) return { color: "#1d4ed8", bg: "#eff6ff", border: "#bfdbfe" };
  return { color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" };
};

export default function ActivityCenter() {
  const { auditLog } = useContext(AppContext);
  const [query, setQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const actionOptions = useMemo(
    () => ["All", ...new Set(auditLog.map((entry) => entry.action))],
    [auditLog],
  );

  const filtered = auditLog.filter((entry) => {
    const q = query.toLowerCase();
    const matchesQuery =
      entry.invocationId.toLowerCase().includes(q) ||
      entry.action.toLowerCase().includes(q) ||
      entry.user.toLowerCase().includes(q) ||
      entry.remarks.toLowerCase().includes(q);
    const matchesAction = actionFilter === "All" || entry.action === actionFilter;
    // Audit timestamps use a sortable YYYY-MM-DD prefix; compare that prefix
    // so the full selected calendar days are included.
    const eventDate = entry.timestamp.slice(0, 10);
    const matchesStart = !startDate || eventDate >= startDate;
    const matchesEnd = !endDate || eventDate <= endDate;
    return matchesQuery && matchesAction && matchesStart && matchesEnd;
  });

  const decisions = filtered.filter((entry) => entry.action.includes("Approved") || entry.action.includes("Rejected"));
  const operationalChanges = filtered.filter((entry) => entry.invocationId.startsWith("DP-"));

  const handleExportCsv = () => {
    downloadCsv(
      `audit-trail-${new Date().toISOString().slice(0, 10)}`,
      [
        { label: "Timestamp", accessor: "timestamp" },
        { label: "Reference ID", accessor: "invocationId" },
        { label: "Action", accessor: "action" },
        { label: "Operator", accessor: "user" },
        { label: "Remarks", accessor: "remarks" },
      ],
      filtered
    );
  };

  const tiles = [
    { label: "Matching Events", value: filtered.length, icon: TimelineIcon, color: "#1d4ed8" },
    { label: "Matching Decisions", value: decisions.length, icon: GppGoodIcon, color: "#059669" },
    { label: "Operational Changes", value: operationalChanges.length, icon: RuleFolderIcon, color: "#d97706" },
    { label: "Latest Match", value: filtered[0]?.invocationId || "—", icon: FlashOnIcon, color: "#7c3aed" },
  ];

  return (
    <Box>
      <PageHeader
        icon={TimelineIcon}
        title="Activity Center"
        subtitle="Review live operational events across invocations, approvals, rejections, and demat account changes."
        color="#1d4ed8"
      />

      <Grid container spacing={2} sx={{ mb: 2.5 }}>
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={tile.label}>
              <Card sx={{ height: "100%" }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8 }}>
                        {tile.label}
                      </Typography>
                      <Typography variant="h5" sx={{ mt: 0.8, fontWeight: 900, color: tile.color }}>
                        {tile.value}
                      </Typography>
                    </Box>
                    <Box sx={{ width: 38, height: 38, borderRadius: 2.5, display: "grid", placeItems: "center", bgcolor: alpha(tile.color, 0.1) }}>
                      <Icon sx={{ color: tile.color }} />
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Card>
        <CardContent>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mb: 2.5 }} alignItems={{ md: "center" }}>
            <TextField
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by action, request ID, operator, or remark..."
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: "text.disabled" }} /></InputAdornment> }}
              sx={{ flex: 1 }}
            />
            <TextField
              select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              sx={{ width: { xs: "100%", md: 220 } }}
            >
              {actionOptions.map((option) => (
                <MenuItem key={option} value={option}>{option}</MenuItem>
              ))}
            </TextField>
            <TextField
              type="date"
              label="From"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              inputProps={{ max: endDate || undefined }}
              sx={{ width: { xs: "100%", md: 160 } }}
            />
            <TextField
              type="date"
              label="To"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: startDate || undefined }}
              sx={{ width: { xs: "100%", md: 160 } }}
            />
            <Button
              variant="outlined"
              startIcon={<FileDownloadIcon />}
              onClick={handleExportCsv}
              sx={{ height: 40, whiteSpace: "nowrap" }}
            >
              Export CSV
            </Button>
          </Stack>

          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.5 }}>
            {filtered.length} of {auditLog.length} events match the current search, action, and date filters.
          </Typography>

          <Box sx={{ overflowX: "auto" }}>
            <Table size="small" sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow>
                  {["Timestamp", "Reference", "Action", "Operator", "Remarks"].map((h) => (
                    <TableCell key={h}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((entry) => {
                  const tone = actionTone(entry.action);
                  return (
                    <TableRow key={entry.id}>
                      <TableCell sx={{ fontSize: 12, whiteSpace: "nowrap" }}>{entry.timestamp}</TableCell>
                      <TableCell sx={{ fontFamily: "monospace", fontWeight: 700, color: "#1d4ed8", fontSize: 12 }}>{entry.invocationId}</TableCell>
                      <TableCell>
                        <Chip
                          label={entry.action}
                          size="small"
                          sx={{ bgcolor: tone.bg, color: tone.color, border: `1px solid ${tone.border}`, fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: 12 }}>{entry.user}</TableCell>
                      <TableCell sx={{ fontSize: 12, color: "text.secondary" }}>{entry.remarks}</TableCell>
                    </TableRow>
                  );
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ textAlign: "center", py: 4, color: "text.secondary" }}>
                      No audit events match the current filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
