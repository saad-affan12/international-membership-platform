"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogOut, ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDemoPlatform } from "@/context/prototype-state";

export default function AccessDeniedPage() {
  const router = useRouter();
  const { currentUser, logoutUser } = useDemoPlatform();

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f9fc]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <Card className="max-w-lg w-full border-rose-200 shadow-lg">
          <CardHeader className="border-b border-rose-100 bg-rose-50/60 rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="danger">403 · ACCESS DENIED</Badge>
                  <Badge variant="neutral">DEMO RBAC GUARD</Badge>
                </div>
                <CardTitle className="mt-1 text-xl text-[#0a2540]">
                  Administrator Permissions Required
                </CardTitle>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-6 space-y-5 text-sm text-[#425466]">
            <p className="leading-relaxed">
              You attempted to open a restricted administrative governance route. Normal user accounts do not have permission to view administrative navigation, user directories, KYC controls, or platform settings.
            </p>

            {currentUser && (
              <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-3.5 text-xs space-y-1">
                <p className="text-[#64748b]">Currently signed in as:</p>
                <p className="font-mono font-bold text-[#0a2540]">
                  {currentUser.email} (Role: {currentUser.role})
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5 pt-2">
              <Button asChild variant="accent">
                <Link href="/dashboard">
                  <ArrowLeft className="h-4 w-4" />
                  Return to User Dashboard
                </Link>
              </Button>
              {currentUser && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={async () => {
                    await logoutUser();
                    router.push("/login");
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Logout &amp; Switch Account
                </Button>
              )}
              <Button asChild variant="ghost">
                <Link href="/">Home</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
