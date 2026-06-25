import React, { useState, useCallback } from "react";
import { invocations as seed, targetDPs as seedDPs, auditLog as seedAuditLog } from "../mockData";
import { AppContext } from "./InvocationContext";

let idCounter = seed.length + 1;
let auditCounter = seedAuditLog.length + 1;

export function AppProvider({ children }) {
  const [invocations, setInvocations] = useState(seed);
  const [targetDPs, setTargetDPs] = useState(seedDPs);
  const [auditLog, setAuditLog] = useState(seedAuditLog);

  const appendAuditLog = useCallback((entry) => {
    const timestamp = new Date().toLocaleString("sv-SE").replace("T", " ");
    setAuditLog((prev) => [
      {
        id: auditCounter++,
        timestamp,
        ...entry,
      },
      ...prev,
    ]);
  }, []);

  // ── Invocation CRUD ──────────────────────────────────────────────
  const addInvocation = useCallback((form) => {
    const id = `INV-${String(idCounter++).padStart(3, "0")}`;
    setInvocations((prev) => [
      {
        ...form,
        id,
        requestDate: new Date().toISOString().split("T")[0],
        status: "Pending Maker",
        remarks: "",
      },
      ...prev,
    ]);
    appendAuditLog({
      invocationId: id,
      action: "Submitted",
      user: "initiator@aureonwealth.example",
      remarks: "Invocation created in sandbox",
    });
  }, [appendAuditLog]);

  const updateStatus = useCallback((id, status, remarks = "") => {
    setInvocations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status, remarks } : r))
    );
    const actionMap = {
      "Pending Checker": "Maker Approved",
      "Pending Risk": "Checker Approved",
      Approved: "Risk Approved",
      Rejected: "Rejected",
    };
    const userMap = {
      "Pending Checker": "maker@aureonwealth.example",
      "Pending Risk": "checker@aureonwealth.example",
      Approved: "risk@aureonwealth.example",
      Rejected: "ops@aureonwealth.example",
    };
    appendAuditLog({
      invocationId: id,
      action: actionMap[status] || status,
      user: userMap[status] || "ops@aureonwealth.example",
      remarks: remarks || "Status updated",
    });
  }, [appendAuditLog]);

  // ── Target DP CRUD ────────────────────────────────────────────────
  const addTargetDP = useCallback((form) => {
    const newId = Math.max(0, ...targetDPs.map((target) => target.id)) + 1;
    setTargetDPs((prev) => [
      ...prev,
      { ...form, id: newId, status: "Pending" },
    ]);
    appendAuditLog({
      invocationId: `DP-${String(newId).padStart(3, "0")}`,
      action: "Target DP Added",
      user: "ops@aureonwealth.example",
      remarks: `${form.entityName} created in pending state`,
    });
  }, [appendAuditLog, targetDPs]);

  const approveTargetDP = useCallback((id) => {
    setTargetDPs((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "Active" } : r))
    );
    appendAuditLog({
      invocationId: `DP-${String(id).padStart(3, "0")}`,
      action: "Target DP Activated",
      user: "checker@aureonwealth.example",
      remarks: "Destination demat account activated",
    });
  }, [appendAuditLog]);

  const deleteTargetDP = useCallback((id) => {
    setTargetDPs((prev) => prev.filter((r) => r.id !== id));
    appendAuditLog({
      invocationId: `DP-${String(id).padStart(3, "0")}`,
      action: "Target DP Deleted",
      user: "ops@aureonwealth.example",
      remarks: "Destination demat account removed",
    });
  }, [appendAuditLog]);

  // ── Derived views ────────────────────────────────────────────────
  const pendingMaker   = invocations.filter((r) => r.status === "Pending Maker");
  const pendingChecker = invocations.filter((r) => r.status === "Pending Checker");
  const pendingRisk    = invocations.filter((r) => r.status === "Pending Risk");
  const approved       = invocations.filter((r) => r.status === "Approved");
  const rejected       = invocations.filter((r) => r.status === "Rejected");

  const stats = {
    total:          invocations.length,
    pendingMaker:   pendingMaker.length,
    pendingChecker: pendingChecker.length,
    pendingRisk:    pendingRisk.length,
    approved:       approved.length,
    rejected:       rejected.length,
    totalValue:     invocations.reduce((s, i) => s + i.quantity * i.cmp, 0),
  };

  return (
    <AppContext.Provider value={{
      invocations, pendingMaker, pendingChecker, pendingRisk, approved, rejected,
      addInvocation, updateStatus, stats,
      targetDPs, addTargetDP, approveTargetDP, deleteTargetDP,
      auditLog,
    }}>
      {children}
    </AppContext.Provider>
  );
}
