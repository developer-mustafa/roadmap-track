import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import RoadmapApp from "@/components/RoadmapApp";
import { RealtimeRoot } from "@/components/RealtimeRoot";
import { HomeTopBar, SuspendedAccountCard } from "@/components/HomeTopBar";
import { AboutCreator } from "@/components/AboutCreator";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.isActive === false) {
    return <SuspendedAccountCard email={session.user.email ?? ""} />;
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { learningGoal: true, createdAt: true },
  });

  return (
    <div className="min-h-screen">
      <HomeTopBar
        name={session.user.name}
        email={session.user.email}
        role={session.user.role}
      />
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
      <AboutCreator />
      <Footer />
    </div>
  );
}
