import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";

export default function NotFound() {
  return (
    <div className="page-shell not-found-page">
      <p className="not-found-code">404 / VOID</p>
      <h1>This receipt<br />does not exist.</h1>
      <p>The record may have been moved, deleted, or never locked.</p>
      <Link href="/" className="primary-button">
        <ArrowLeft size={15} /> Return to the ledger
      </Link>
    </div>
  );
}
