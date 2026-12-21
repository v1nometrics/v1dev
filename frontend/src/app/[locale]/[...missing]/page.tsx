import { notFound } from "next/navigation";

// Keep unmatched portfolio URLs inside the localized not-found boundary.
export default function MissingPage() {
  notFound();
}
