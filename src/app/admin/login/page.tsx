import { login } from "@/app/actions/auth";
import { Suspense } from "react";

function LoginForm() {
  return (
    <form action={login} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          className="mt-1 block h-11 w-full rounded-lg border px-3 text-base shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-1 block h-11 w-full rounded-lg border px-3 text-base shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>
      <button
        type="submit"
        className="h-11 w-full rounded-lg bg-primary px-4 text-base font-medium text-primary-foreground hover:bg-primary/80"
      >
        Login
      </button>
    </form>
  );
}

export default async function AdminLoginPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await props.searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-4 rounded-xl border p-5 shadow-sm md:p-6">
        <div className="text-center">
          <h1 className="text-xl font-bold">Login Admin</h1>
          <p className="mt-1 text-sm text-muted-foreground">E-Qosidah</p>
        </div>

        {error && (
          <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
