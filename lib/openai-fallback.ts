export function shouldUseDemoFallback(error: unknown) {
  if (!error || typeof error !== "object") return false;

  const status = "status" in error && typeof error.status === "number" ? error.status : null;
  if (status === 429 || (status !== null && status >= 500)) return true;

  const message = "message" in error && typeof error.message === "string" ? error.message.toLowerCase() : "";
  return message.includes("quota") || message.includes("rate limit");
}
