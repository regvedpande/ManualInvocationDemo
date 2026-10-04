import React from "react";
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Box,
  Typography, Grid, Divider, Chip, Stack, alpha,
} from "@mui/material";
import PrintIcon from "@mui/icons-material/Print";
import VerifiedIcon from "@mui/icons-material/Verified";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import CloseIcon from "@mui/icons-material/Close";

const fmt = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

export default function DocumentModal({ open, onClose, invocation, targetDP }) {
  if (!invocation) return null;

  const grossValue = Number(invocation.quantity || 0) * Number(invocation.cmp || 0);
  const docRef = `PLEDGE-INV-${invocation.id}-${invocation.isin ? invocation.isin.slice(-4) : "DOC"}`;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{
        bgcolor: "#0b1220",
        color: "white",
        py: 2,
        px: 3,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box sx={{
            width: 34, height: 34, borderRadius: 2,
            bgcolor: "rgba(245,158,11,0.2)",
            display: "grid", placeItems: "center",
            border: "1px solid rgba(245,158,11,0.4)",
          }}>
            <AccountBalanceIcon sx={{ color: "#f59e0b", fontSize: 20 }} />
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "white", lineHeight: 1.2 }}>
              Pledge Invocation Instruction Slip
            </Typography>
            <Typography variant="caption" sx={{ color: alpha("#fff", 0.6) }}>
              Reference: {docRef}
            </Typography>
          </Box>
        </Stack>
        <Chip
          icon={<VerifiedIcon sx={{ fontSize: "14px !important" }} />}
          label={invocation.status.toUpperCase()}
          size="small"
          sx={{
            bgcolor: invocation.status === "Approved" ? "rgba(16,185,129,0.2)" : "rgba(245,158,11,0.2)",
            color: invocation.status === "Approved" ? "#34d399" : "#fbbf24",
            fontWeight: 800,
            border: "1px solid",
            borderColor: invocation.status === "Approved" ? "rgba(16,185,129,0.4)" : "rgba(245,158,11,0.4)",
          }}
        />
      </DialogTitle>

      <DialogContent sx={{ p: { xs: 2.5, sm: 3.5 }, bgcolor: "#fafafa" }}>
        {/* Certificate Paper Container */}
        <Box sx={{
          bgcolor: "white",
          p: { xs: 2.5, sm: 4 },
          borderRadius: 2,
          border: "1px solid #e2e8f0",
          boxShadow: "0 4px 18px rgba(15,23,42,0.06)",
          position: "relative",
        }}>
          {/* Watermark */}
          <Box sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%) rotate(-30deg)",
            fontSize: { xs: 48, sm: 72 },
            fontWeight: 900,
            color: "rgba(15,23,42,0.03)",
            pointerEvents: "none",
            userSelect: "none",
            whiteSpace: "nowrap",
          }}>
            COLLATERAL INVOCATION
          </Box>

          <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
            <Box>
              <Typography variant="caption" sx={{ textTransform: "uppercase", letterSpacing: 1, color: "text.secondary", fontWeight: 700 }}>
                Lender / Custody Institution
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 800, color: "#1e40af" }}>
                Aureon Wealth Operations Ltd.
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Loan Against Securities & Collateral Enforcement Desk
              </Typography>
            </Box>
            <Box sx={{ textAlign: { sm: "right" } }}>
              <Typography variant="caption" color="text.secondary">Execution Date:</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>{invocation.requestDate || new Date().toISOString().split("T")[0]}</Typography>
              <Typography variant="caption" color="text.secondary">Supporting Doc:</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: "#0369a1" }}>{invocation.file || "pledge_agreement.pdf"}</Typography>
            </Box>
          </Stack>

          <Divider sx={{ my: 2 }} />

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "primary.main", mb: 1 }}>
                1. Borrower / Counterparty Information
              </Typography>
              <Box sx={{ p: 1.5, bgcolor: "#f8fafc", borderRadius: 2, border: "1px solid #e2e8f0" }}>
                <Typography variant="caption" color="text.secondary">Client Legal Name</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>{invocation.clientName}</Typography>
                
                <Typography variant="caption" color="text.secondary">Permanent Account Number (PAN)</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, mb: 1, fontFamily: "monospace" }}>{invocation.pan || "N/A"}</Typography>

                <Typography variant="caption" color="text.secondary">Loan Facility & Product</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {invocation.loanCode} · {invocation.product || "LAP"} (UTR: {invocation.utr || "N/A"})
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "primary.main", mb: 1 }}>
                2. Collateral Securities Invoiced
              </Typography>
              <Box sx={{ p: 1.5, bgcolor: "#f8fafc", borderRadius: 2, border: "1px solid #e2e8f0" }}>
                <Typography variant="caption" color="text.secondary">Equity Instrument (Scrip)</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>{invocation.scripName}</Typography>

                <Typography variant="caption" color="text.secondary">ISIN Code</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, mb: 1, fontFamily: "monospace" }}>{invocation.isin}</Typography>

                <Typography variant="caption" color="text.secondary">Quantity & Valuation</Typography>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {Number(invocation.quantity).toLocaleString("en-IN")} units @ ₹{Number(invocation.cmp).toLocaleString("en-IN")}
                </Typography>
              </Box>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "primary.main", mb: 1 }}>
                3. Depository Settlement Routing
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ p: 1.5, bgcolor: "#fffbeb", borderRadius: 2, border: "1px solid #fde68a" }}>
                    <Typography variant="caption" sx={{ color: "#92400e", fontWeight: 700, display: "block" }}>
                      SOURCE (PLEDGER DEMAT ACCOUNT)
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      <strong>DP ID:</strong> {invocation.pledgerDpId || "12081800"}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Client ID:</strong> {invocation.pledgerClientId || "1208180056"}
                    </Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ p: 1.5, bgcolor: "#f0fdf4", borderRadius: 2, border: "1px solid #bbf7d0" }}>
                    <Typography variant="caption" sx={{ color: "#166534", fontWeight: 700, display: "block" }}>
                      DESTINATION (TARGET DP POOL)
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      <strong>Entity:</strong> {targetDP?.entityName || "Aureon Wealth Custody Pool"}
                    </Typography>
                    <Typography variant="body2">
                      <strong>DP ID / Client ID:</strong> {targetDP?.dpId || "IN300095"} / {targetDP?.clientId || "IN30009511223344"}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Grid>
          </Grid>

          <Box sx={{
            mt: 3, p: 2, borderRadius: 2,
            background: "linear-gradient(135deg, #1e3a8a, #0f172a)",
            color: "white",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1.5,
          }}>
            <Box>
              <Typography variant="caption" sx={{ color: alpha("#fff", 0.7) }}>
                Total Invocation Exposure Claim
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 900, color: "#fbbf24" }}>
                {fmt(grossValue)}
              </Typography>
            </Box>
            <Box sx={{ textAlign: { sm: "right" } }}>
              <Typography variant="caption" sx={{ color: alpha("#fff", 0.7), display: "block" }}>
                Cryptographic Audit Stamp
              </Typography>
              <Typography variant="caption" sx={{ fontFamily: "monospace", color: alpha("#fff", 0.9) }}>
                SHA256: 8c92a1...4f21 (Verified Sandbox)
              </Typography>
            </Box>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, bgcolor: "#f1f5f9", justifyContent: "space-between" }}>
        <Button startIcon={<PrintIcon />} variant="outlined" onClick={() => window.print()} color="primary">
          Print / Save PDF
        </Button>
        <Button startIcon={<CloseIcon />} variant="contained" onClick={onClose} color="inherit">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
