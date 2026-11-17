import { AppShell } from "@/components/AppShell";

/** Everything inside (app)/ gets the phone-style frame with the bottom tabs. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
