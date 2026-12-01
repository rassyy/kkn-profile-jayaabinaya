import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";

async function LoginGate() {
  const me = await getCurrentAdmin();
  if (me) {
    redirect("/admin");
  }
  return <AdminLoginClient />;
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF9F5]" />}>
      <LoginGate />
    </Suspense>
  );
}
