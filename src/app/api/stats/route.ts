import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, missionResults, achievements, theoryProgress } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { verifyToken, getTokenFromHeaders } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const token = getTokenFromHeaders(req.headers);
    if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const [user] = await db.select().from(users).where(eq(users.id, payload.userId));
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const missions = await db.select().from(missionResults)
      .where(eq(missionResults.userId, payload.userId))
      .orderBy(desc(missionResults.completedAt))
      .limit(20);

    const userAchievements = await db.select().from(achievements)
      .where(eq(achievements.userId, payload.userId));

    const theory = await db.select().from(theoryProgress)
      .where(eq(theoryProgress.userId, payload.userId));

    const avgScore = missions.length > 0
      ? Math.round(missions.reduce((a, m) => a + (m.score / m.maxScore) * 100, 0) / missions.length)
      : 0;

    return NextResponse.json({
      user: {
        id: user.id,
        displayName: user.displayName,
        level: user.level,
        xp: user.xp,
        totalFlightHours: user.totalFlightHours,
        completedMissions: user.completedMissions,
        certificateIssued: user.certificateIssued,
      },
      missions,
      achievements: userAchievements,
      theoryProgress: theory,
      avgScore,
      xpToNextLevel: ((user.level) * 100) - user.xp,
    });
  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
