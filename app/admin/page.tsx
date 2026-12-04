import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Admin panel",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

function AdminLoading() {
  return (
    <div className="flex-1 bg-slate-100/60 pb-16">
      <div className="border-b border-slate-200 bg-white">
        <Container className="py-8">
          <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
          <div className="mt-4 h-8 w-64 animate-pulse rounded bg-slate-200" />
          <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded bg-slate-100" />
        </Container>
      </div>
      <Container className="mt-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <Card key={item} className="p-5">
              <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
              <div className="mt-3 h-7 w-12 animate-pulse rounded bg-slate-200" />
            </Card>
          ))}
        </div>
        <Card className="mt-6 p-5">
          <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
          <div className="mt-4 space-y-3">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-12 animate-pulse rounded bg-slate-100" />
            ))}
          </div>
        </Card>
      </Container>
    </div>
  );
}

export default function AdminPage() {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<AdminLoading />}>
        <AdminDashboard />
      </Suspense>
    </main>
  );
}
