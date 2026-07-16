"use client";

import { useMemo, useSyncExternalStore } from "react";
import { demoReceipts } from "@/lib/demo-data";
import { receiptSchema, type Receipt } from "@/lib/schemas";

const STORAGE_KEY = "decision-receipt:v1";
const CHANGE_EVENT = "decision-receipt:change";
const DEMO_SNAPSHOT = JSON.stringify(demoReceipts);

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function getSnapshot() {
  if (!canUseStorage()) return DEMO_SNAPSHOT;
  return window.localStorage.getItem(STORAGE_KEY) ?? DEMO_SNAPSHOT;
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function parseReceipts(raw: string): Receipt[] {
  try {
    const value = JSON.parse(raw);
    const today = new Date().toISOString().slice(0, 10);
    return Array.isArray(value)
      ? value.map((item) => {
          const receipt = receiptSchema.parse(item);
          return receipt.status === "locked" && receipt.reviewDate <= today
            ? { ...receipt, status: "due" as const }
            : receipt;
        })
      : [];
  } catch {
    return [];
  }
}

export function useReceipts() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => DEMO_SNAPSHOT);
  return useMemo(() => parseReceipts(snapshot), [snapshot]);
}

export function useReceipt(id: string) {
  const receipts = useReceipts();
  return useMemo(() => receipts.find((receipt) => receipt.id === id) ?? null, [id, receipts]);
}

export function loadReceipts(): Receipt[] {
  return parseReceipts(getSnapshot());
}

export function loadReceipt(id: string) {
  return loadReceipts().find((receipt) => receipt.id === id) ?? null;
}

export function saveReceipt(receipt: Receipt) {
  if (!canUseStorage()) return;
  const validated = receiptSchema.parse(receipt);
  const receipts = loadReceipts().filter((item) => item.id !== validated.id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([validated, ...receipts]));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
