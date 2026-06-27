import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { missionResults, users, achievements } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyToken, getTokenFromHeaders } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const token = getTokenFromHeaders(req.headers);
    if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { missionId, missionType, difficulty, score, maxScore, duration, weatherCondition, errors, aiRecommendations } = await req.json();

    await db.insert(missionResults).values({
      userId: payload.userId,
      missionId,
      missionType,
      difficulty,
      score,
      maxScore,
      duration,
      weatherCondition,
      errors,
      aiRecommendations,
    });

    // Update user stats
    const [user] = await db.select().from(users).where(eq(users.id, payload.userId));
    if (user) {
      const xpGain = Math.floor((score / maxScore) * 50) + 20;
      const newXp = user.xp + xpGain;
      const newLevel = Math.floor(newXp / 100) + 1;
      const newHours = user.totalFlightHours + duration / 3600;
      const newCompleted = user.completedMissions + 1;

      await db.update(users).set({
        xp: newXp,
        level: newLevel,
        totalFlightHours: Math.round(newHours * 100) / 100,
        completedMissions: newCompleted,
        updatedAt: new Date(),
      }).where(eq(users.id, payload.userId));

      // Check for achievements
      const newAchievements: Array<{ achievementId: string; title: string; description: string; icon: string }> = [];

      if (newCompleted === 1) {
        newAchievements.push({ achievementId: "first_flight", title: "First Flight", description: "Complete your first training mission", icon: "🛫" });
      }
      if (newCompleted === 10) {
        newAchievements.push({ achievementId: "veteran", title: "Veteran Pilot", description: "Complete 10 training missions", icon: "🎖️" });
      }
      if (score === maxScore) {
        newAchievements.push({ achievementId: "perfect_score", title: "Perfect Score", description: "Achieve a perfect score on a mission", icon: "⭐" });
      }
      if (newLevel >= 5) {
        newAchievements.push({ achievementId: "level_5", title: "Advanced Operator", description: "Reach level 5", icon: "🏆" });
      }

      for (const a of newAchievements) {
        try {
          await db.insert(achievements).values({ userId: payload.userId, ...a });
        } catch {
          // duplicate, skip
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Mission complete error:", error);
    return NextResponse.json({ error: "Failed to save mission" }, { status: 500 });
  }
}
