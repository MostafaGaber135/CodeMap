import { notFound } from "next/navigation";

// Any unknown address under /ar or /en shows that language's 404 (../not-found.tsx).
export default function Missing() {
  notFound();
}
