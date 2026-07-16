import type { Metadata } from "next";
import { ReceiptDashboard } from "@/components/receipt-dashboard";

export const metadata: Metadata = {
  title: "Your receipts",
};

export default function HomePage() {
  return <ReceiptDashboard />;
}
