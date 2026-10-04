import React, { useState, useCallback, useEffect } from "react";
import { invocations as seed, targetDPs as seedDPs, auditLog as seedAuditLog } from "../mockData";
import { AppContext } from "./InvocationContext";

const STORAGE_KEYS = {
  INVOCATIONS: "aureon_invocations_v2",
  TARGET_DPS: "aureon_target_dps_v2",
  AUDIT_LOG: "aureon_audit_log_v2",
};

const loadStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export function AppProvider({ children }) {
  const [invocations, setInvocations] = useState(() => loadStorage(STORAGE_KEYS.INVOCATIONS, seed));
  const [targetDPs, setTargetDPs] = useState(() => loadStorage(STORAGE_KEYS.TARGET_DPS, seedDPs));
  const [auditLog, setAuditLog] = useState(() => loadStorage(STORAGE_KEYS.AUDIT_LOG, seedAuditLog));

  // Sync state changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.INVOCATIONS, JSON.stringify(invocations));
    } catch {
      // ignore storage quotas
    }
  }, [invocations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TARGET_DPS, JSON.stringify(targetDPs));
    } catch {
      // ignore
    }
  }, [targetDPs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOG, JSON.stringify(auditLog));
    } catch {
      // ignore
    }
  }, [auditLog]);

  const appendAuditLog = useCallback((entry) => {
    const timestamp = new Date().toLocaleString("sv-SE").replace("T", " ");
    setAuditLog((prev) => {
      const nextId = Math.max(0, ...prev.map((item) => Number(item.id) || 0)) + 1;
      return [
        {
          id: nextId,
          timestamp,
          ...entry,
        },
        ...prev,
      ];
    });
  }, []);

  // ── Invocation CRUD ──────────────────────────────────────────────
  const addInvocation = useCallback((form) => {
    setInvocations((prev) => {
      const highestNum = prev.reduce((max, r) => {
        const num = parseInt(String(r.id).replace(/\D/g, ""), 10);
        return isNaN(num) ? max : Math.max(max, num);
      }, seed.length);
      const id = `INV-${String(highestNum + 1).padStart(3, "0")}`;

      const newRecord = {
        ...form,
        id,
        requestDate: new Date().toISOString().split("T")[0],
        status: "Pending Maker",
        remarks: "",
      };

      appendAuditLog({
        invocationId: id,
        action: "Submitted",
        user: "initiator@aureonwealth.example",
        remarks: `Invocation created for ${form.scripName || "securities"}`,
      });

      return [newRecord, ...prev];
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

  const batchUpdateStatus = useCallback((ids, status, remarks = "") => {
    if (!ids || ids.length === 0) return;
    const idSet = new Set(ids);
    setInvocations((prev) =>
      prev.map((r) => (idSet.has(r.id) ? { ...r, status, remarks } : r))
    );
    const actionMap = {
      "Pending Checker": "Batch Maker Approved",
      "Pending Risk": "Batch Checker Approved",
      Approved: "Batch Risk Approved",
      Rejected: "Batch Rejected",
    };
    const userMap = {
      "Pending Checker": "maker@aureonwealth.example",
      "Pending Risk": "checker@aureonwealth.example",
      Approved: "risk@aureonwealth.example",
      Rejected: "ops@aureonwealth.example",
    };
    ids.forEach((id) => {
      appendAuditLog({
        invocationId: id,
        action: actionMap[status] || status,
        user: userMap[status] || "ops@aureonwealth.example",
        remarks: remarks || `Batch updated to ${status}`,
      });
    });
  }, [appendAuditLog]);

  // ── Target DP CRUD ────────────────────────────────────────────────
  const addTargetDP = useCallback((form) => {
    setTargetDPs((prev) => {
      const newId = Math.max(0, ...prev.map((target) => target.id)) + 1;
      appendAuditLog({
        invocationId: `DP-${String(newId).padStart(3, "0")}`,
        action: "Target DP Added",
        user: "ops@aureonwealth.example",
        remarks: `${form.entityName} created in pending state`,
      });
      return [...prev, { ...form, id: newId, status: "Pending" }];
    });
  }, [appendAuditLog]);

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

  // ── Sandbox Reset ────────────────────────────────────────────────
  const resetSandboxData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEYS.INVOCATIONS);
      localStorage.removeItem(STORAGE_KEYS.TARGET_DPS);
      localStorage.removeItem(STORAGE_KEYS.AUDIT_LOG);
    } catch {
      // ignore
    }
    setInvocations(seed);
    setTargetDPs(seedDPs);
    setAuditLog([
      {
        id: Date.now(),
        invocationId: "SYS-001",
        action: "Sandbox Reset",
        user: "admin@aureonwealth.example",
        timestamp: new Date().toLocaleString("sv-SE").replace("T", " "),
        remarks: "Restored seed dataset to initial factory state",
      },
      ...seedAuditLog,
    ]);
  }, []);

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
    totalValue:     invocations.reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.cmp) || 0), 0),
  };

  return (
    <AppContext.Provider value={{
      invocations, pendingMaker, pendingChecker, pendingRisk, approved, rejected,
      addInvocation, updateStatus, batchUpdateStatus, stats,
      targetDPs, addTargetDP, approveTargetDP, deleteTargetDP,
      auditLog, resetSandboxData,
    }}>
      {children}
    </AppContext.Provider>
  );
}
