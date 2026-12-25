import { notFound } from "next/navigation";

// Any unknown address under /ar shows the Arabic 404 (app/(interview)/ar/not-found.tsx)
// instead of the old site's English one.
export default function Missing() {
  notFound();
}
