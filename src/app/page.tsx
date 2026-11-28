import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import RoadmapApp from "@/components/RoadmapApp";
import { RealtimeRoot } from "@/components/RealtimeRoot";
import { SignOutButton } from "@/components/SignOutButton";
import { ROLE_META } from "@/lib/role-info";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.isActive === false) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-800 shadow-xl p-6 sm:p-8 space-y-4 text-center">
          <h1 className="text-xl font-bold text-rose-600">Account Suspended</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Your account ({session.user.email}) is currently inactive. Contact a Super Admin to reactivate access.
          </p>
          <SignOutButton
            label="Sign Out"
            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold"
          />
        </div>
      </main>
    );
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { learningGoal: true, createdAt: true },
  });

  const roleMeta = ROLE_META[session.user.role] ?? ROLE_META.STUDENT;

  return (
    <div className="min-h-screen">
      <div className="bg-slate-950 text-slate-200 text-xs border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="truncate">
              Signed in as{" "}
              <strong className="text-white">
                {session.user.name || session.user.email}
              </strong>{" "}
              <span className="hidden sm:inline text-slate-400">
                ({session.user.email})
              </span>
            </span>
            <span
              className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${roleMeta.badgeClass}`}
            >
              {roleMeta.label}
            </span>
          </div>
          <div className="shrink-0">
            <SignOutButton />
          </div>
        </div>
      </div>
      <RealtimeRoot realtimeUrl={process.env.NEON_REALTIME_URL}>
        <RoadmapApp
          currentUser={{
            id: session.user.id,
            name: session.user.name ?? null,
            email: session.user.email ?? null,
            role: session.user.role,
            learningGoal: dbUser?.learningGoal ?? null,
            createdAt: dbUser?.createdAt?.toISOString() ?? null,
          }}
        />
      </RealtimeRoot>
    </div>
  );
}
