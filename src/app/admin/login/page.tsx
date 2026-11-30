import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";
import { DEMO_PASSWORD, isDemoAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  const demo = isDemoAdmin();
  return (
    <div className="container-page grid min-h-[70svh] place-items-center py-16">
      <div className="card w-full max-w-md p-8 shadow-poster">
        <p className="eyebrow text-pole-ink">Shop owner</p>
        <h1 className="mt-3 text-display-sm">Sign in</h1>
        {demo && (
          <p className="mt-4 border-l-4 border-sky bg-sky/30 px-4 py-3 text-sm">
            This is a demo. The password is <strong className="font-bold">{DEMO_PASSWORD}</strong>. Customer
            phone numbers are masked.
          </p>
        )}
        <LoginForm />
      </div>
    </div>
  );
}
