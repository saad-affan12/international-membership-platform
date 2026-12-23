import Link from "next/link";
import { ArrowLeft, Home, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f9fc]">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-3xl border border-[#e2e8f0] bg-white p-8 text-center shadow-sm space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eff6ff] text-[#0066ff]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#0066ff]">
              404 · Route Not Found
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#0a2540]">
              This page could not be located
            </h1>
            <p className="text-sm text-[#425466]">
              Check the URL or return to the Vaultline international demo portal.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <Button asChild variant="outline">
              <Link href="/">
                <Home className="h-4 w-4" />
                Back Home
              </Link>
            </Button>
            <Button asChild variant="accent">
              <Link href="/login">
                <ArrowLeft className="h-4 w-4" />
                Demo Login
              </Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
