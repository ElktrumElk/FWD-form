import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/login-form";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { PROGRAM } from "@/lib/config/program";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminLoginPage() {
  return (
    <main className="flex flex-1 items-center py-16">
      <Container className="max-w-md">
        <Card className="p-6 shadow-lg shadow-slate-900/5 sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
              Private area
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              Admin sign in
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Sign in to view {PROGRAM.shortName} registrations and send email
              updates.
            </p>
          </div>

          <LoginForm />
        </Card>
      </Container>
    </main>
  );
}
