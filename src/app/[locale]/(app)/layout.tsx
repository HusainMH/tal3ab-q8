import { AppShell } from "@/components/AppShell";
import { getStaffRole } from "@/lib/data/staff";

/** Everything inside (app)/ gets the phone-style frame with the bottom tabs. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const role = await getStaffRole();
  return <AppShell isStaff={Boolean(role)}>{children}</AppShell>;
}
