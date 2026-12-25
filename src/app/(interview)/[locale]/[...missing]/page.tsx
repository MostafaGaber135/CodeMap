import { notFound } from "next/navigation";

// Any unknown address under /ar or /en shows that language's 404 (../not-found.tsx)
// instead of the old site's one.
export default function Missing() {
  notFound();
}
