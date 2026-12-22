import { Suspense } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { LoginClient } from "@/components/auth/login-client";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f9fc]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="text-sm text-[#425466]">Loading login...</div>}>
          <LoginClient
            initialError={params.error}
            nextPath={params.next}
          />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
