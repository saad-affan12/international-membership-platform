import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { AdminUsersSection } from "@/components/admin/admin-users-section";

export default function AdminUsersPage() {
  return (
    <DemoRouteGuard requiredRole="ADMIN">
      <AdminUsersSection />
    </DemoRouteGuard>
  );
}
