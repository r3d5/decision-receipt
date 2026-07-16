import type { Metadata } from "next";
import { NewReceiptFlow } from "@/components/new-receipt-flow";

export const metadata: Metadata = {
  title: "New receipt",
};

export default function NewReceiptPage() {
  return <NewReceiptFlow />;
}
