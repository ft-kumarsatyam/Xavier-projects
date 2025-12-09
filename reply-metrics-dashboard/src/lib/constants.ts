export const CATEGORIES = [
  "meeting_ready",
  "positive",
  "neutral",
  "ooo",
  "bounce",
  "not_interested"
] as const;

export type Category = (typeof CATEGORIES)[number];

