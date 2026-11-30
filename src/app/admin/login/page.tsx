import { adminConfigured } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default function AdminLogin({ searchParams }: { searchParams: { error?: string } }) {
  const configured = adminConfigured();
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="panel brackets w-full max-w-sm p-7">
        <p className="mono-label text-muted">
          <span className="text-red">&gt; </span>cbm admin
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold">Sign in</h1>

        {configured ? (
          <form action="/api/admin/login" method="POST" className="mt-6 space-y-4">
            <div>
              <label htmlFor="em" className="mb-1.5 block font-mono text-[12px] uppercase tracking-[0.12em] text-soft">
                Email
              </label>
              <input id="em" name="email" type="email" required autoComplete="username" autoFocus className="field" />
            </div>
            <div>
              <label htmlFor="pw" className="mb-1.5 block font-mono text-[12px] uppercase tracking-[0.12em] text-soft">
                Password
              </label>
              <input id="pw" name="password" type="password" required autoComplete="current-password" className="field" />
            </div>
            {searchParams.error ? (
              <p role="alert" className="font-mono text-sm text-red-hover">
                Wrong email or password.
              </p>
            ) : null}
            <button type="submit" className="min-h-[44px] w-full bg-red font-mono text-[13px] uppercase tracking-[0.12em] text-bg hover:bg-red-hover">
              Sign in
            </button>
          </form>
        ) : (
          <div className="mt-5 space-y-3 text-[15px] text-soft">
            <p>The admin panel isn’t configured yet. Add this environment variable and redeploy:</p>
            <ul className="space-y-1 font-mono text-[13px] text-fg">
              <li>ADMIN_SESSION_SECRET (32+ characters)</li>
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}
