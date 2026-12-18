"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui/primitives";
import { useLifeOS } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const { updateUser, notify } = useLifeOS();
  const [email, setEmail] = useState("alex.rivera@lifeos.app");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    window.setTimeout(() => {
      updateUser({ email });
      notify("Signed in to LifeOS.");
      router.push("/dashboard");
    }, 350);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="surface-card w-full max-w-md p-7">
        <Link href="/" className="mb-6 flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-xs font-bold text-accent-foreground">
            L
          </div>
          <span className="text-[15px] font-semibold tracking-tight">LifeOS</span>
        </Link>

        <h1 className="text-xl font-semibold tracking-tight">Welcome back</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Sign in to your personal operating system.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium">Email</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium">Password</label>
            <Input
              type="password"
              placeholder="Enter password (or continue with demo)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <div className="mt-4">
          <Button
            variant="outline"
            className="w-full"
            onClick={() => router.push("/dashboard")}
          >
            Continue with Google OAuth (Demo)
          </Button>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          New to LifeOS?{" "}
          <Link href="/signup" className="font-medium text-accent hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
