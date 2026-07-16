import type { ReceiptDraft } from "@/lib/schemas";

function plusDays(date: string, days: number) {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function cleanSentence(value: string) {
  return value.trim().replace(/[.?!]+$/, "");
}

export function createDemoDraft(input: string, today: string): ReceiptDraft {
  const sentences = input
    .split(/(?<=[.!?])\s+/)
    .map(cleanSentence)
    .filter(Boolean);

  const decisionSentence = sentences.find((sentence) => /choos|decid|select|commit|launch/i.test(sentence)) ?? sentences[0];
  const expectedSentence = sentences.find((sentence) => /\bexpect|will|within|by\b/i.test(sentence)) ?? sentences[1] ?? sentences[0];
  const becauseMatch = input.match(/because\s+([^.!?]+)/i);
  const ifSentence = sentences.find((sentence) => /^if\b/i.test(sentence) || /would prove|more than|less than/i.test(sentence));

  return {
    decision: cleanSentence(decisionSentence),
    expectedOutcome: cleanSentence(expectedSentence),
    assumptions: [
      becauseMatch
        ? `The expectation depends on this being true: ${cleanSentence(becauseMatch[1])}`
        : "The stated rationale will hold in practice",
      "No major unmentioned constraint will change the outcome",
    ],
    disconfirmingSignal: ifSentence
      ? cleanSentence(ifSentence)
      : "The expected outcome does not occur by the review date",
    suggestedReviewDate: plusDays(today, 21),
    clarificationQuestion: null,
  };
}
