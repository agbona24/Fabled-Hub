import { Suspense } from "react";
import { connection } from "next/server";
import { LoginForm } from "@/components/admin/LoginForm";
import { isAdminConfigured } from "@/lib/server/auth";

// Read at request time, so settings added on the server apply without rebuilding.
async function Login() {
  await connection();
  if (isAdminConfigured()) return <LoginForm />;
  return (
    <p className="rounded-xl bg-blush p-4 text-sm">
      The admin area is switched off. Set <b>ADMIN_PASSWORD</b> (at least 10 characters) and <b>SESSION_SECRET</b> (at least 32), then restart the site.
    </p>
  );
}

export default function LoginPage() {
  return (
    <main className="mx-auto min-h-dvh max-w-sm px-4 pt-20">
      <h1 className="mb-6 text-center font-serif text-3xl text-plum">Fabled Hub Admin</h1>
      <Suspense>
        <Login />
      </Suspense>
    </main>
  );
}
