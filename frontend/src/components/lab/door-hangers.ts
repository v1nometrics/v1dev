// Fictional names, times and map units. Only the counts and the shared stop
// (03 and 07) reproduce the ten-receipt exercise.
export const people = ["Lia", "Tom", "Eva"] as const;
export type Receipt = {
  id: string;
  person: (typeof people)[number];
  time: string;
  x: number;
  y: number;
};

export const receipts: Receipt[] = [
  { id: "01", person: "Lia", time: "09:08", x: 54, y: 254 },
  { id: "02", person: "Lia", time: "09:12", x: 112, y: 162 },
  { id: "03", person: "Lia", time: "09:17", x: 224, y: 146 },
  { id: "04", person: "Lia", time: "09:21", x: 168, y: 55 },
  { id: "05", person: "Lia", time: "09:25", x: 281, y: 53 },
  { id: "06", person: "Lia", time: "09:29", x: 391, y: 79 },
  { id: "07", person: "Tom", time: "09:34", x: 224, y: 146 },
  { id: "08", person: "Tom", time: "09:38", x: 273, y: 250 },
  { id: "09", person: "Tom", time: "09:42", x: 380, y: 251 },
  { id: "10", person: "Tom", time: "09:45", x: 453, y: 168 },
];

export function stops(rows: Receipt[], person: Receipt["person"] | "all" = "all", query = ""): Receipt[][] {
  const suffix = query.trim();
  const groups = new Map<string, Receipt[]>();
  for (const row of rows) {
    if (person !== "all" && row.person !== person) continue;
    if (!row.id.endsWith(suffix)) continue;
    const key = `${row.x},${row.y}`;
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  return [...groups.values()];
}

export function replay(rows: Receipt[], item: Receipt): Receipt[] {
  return rows.some(row => row.id === item.id) ? rows : [...rows, item];
}
