import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { Geist, Geist_Mono } from "next/font/google";
import theme from "@/theme";
import Footer from "@/app/_components/footer/Footer";

// The old CodeMap site (MUI). Shared by app/(legacy)/layout.tsx and app/global-not-found.tsx
// so both render exactly the same shell.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const legacyFontClassName = `${geistSans.variable} ${geistMono.variable}`;

export function LegacyBody({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
        <Footer />
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
