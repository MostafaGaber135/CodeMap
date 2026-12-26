import { IBM_Plex_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";

// IBM Plex Sans Arabic has matching Latin letters, so one family serves both languages.
const sans = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-code",
  display: "swap",
});

/** Classes for <html>: they define the font variables that the styles use. */
export const fontVariables = `${sans.variable} ${mono.variable}`;
