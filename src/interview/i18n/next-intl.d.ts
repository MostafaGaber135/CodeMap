import type { AppLocale } from "./routing";
import type { Messages } from "./messages/types";

// Typed translations: t("home.title") is checked against the Arabic messages, and useLocale()
// returns "ar" | "en".
declare module "next-intl" {
  interface AppConfig {
    Locale: AppLocale;
    Messages: Messages;
  }
}
