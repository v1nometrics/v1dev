// Both times are minutes from midnight on the same simulated day.
export function photoStatus(cleanedAt: number | null, photographedAt: number) {
  if (cleanedAt === null) return "missing";
  return photographedAt < cleanedAt ? "early" : "ready";
}
