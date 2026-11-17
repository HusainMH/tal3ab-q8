import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Use these instead of next/link & next/navigation so the
// language (/ar or /en) is kept automatically.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
