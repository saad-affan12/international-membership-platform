import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { AdminPlatformSettingsSection } from "@/components/admin/admin-ops-section";

export default function AdminPlatformSettingsPage() {
  return (
    <DemoRouteGuard requiredRole="ADMIN">
      <AdminPlatformSettingsSection />
    </DemoRouteGuard>
  );
}
