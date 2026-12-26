import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Links and router that add the current language to paths: <Link href="/mock"> goes to /ar/mock.
export const { Link, usePathname, useRouter } = createNavigation(routing);
