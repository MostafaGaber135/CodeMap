// 404 for URLs that match no route. The app has two root layouts ((legacy) and (interview)),
// so this file renders the old site's shell itself, exactly like app/(legacy)/layout.tsx.
import "@/app/globals.css";
import type { Metadata } from "next";
import { LegacyBody, legacyFontClassName } from "@/app/_components/legacyShell/LegacyShell";
import NotFoundLamp from "@/app/_components/notFound/NotFoundLamp";

export const metadata: Metadata = {
  title: "CodeMap",
  icons: [{ rel: "icon", type: "image/x-icon", url: "/favicon.ico" }],
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={legacyFontClassName}>
      <body>
        <LegacyBody>
          <NotFoundLamp />
        </LegacyBody>
      </body>
    </html>
  );
}
