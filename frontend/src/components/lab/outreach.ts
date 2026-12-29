export type Rating = "all" | "priority";

// Distinct listing IDs at 15:00 UTC. Photo checks also include OCR.
const listings = {
  all: { found: 139927, screened: 69727, photos: 37810 },
  priority: { found: 62143, screened: 62118, photos: 31115 },
};

// Delivered homes at 13:16 UTC are a separate count, not the next step
// after photo review. Both snapshots are from 29 December 2026.
const through48 = { verified: 2535, likely: 1308 };
const above48 = { verified: 2062, likely: 1401 };

export function inventory(rating: Rating) {
  const verified = through48.verified + (rating === "all" ? above48.verified : 0);
  const likely = through48.likely + (rating === "all" ? above48.likely : 0);
  return { listings: listings[rating], verified, likely, total: verified + likely };
}
