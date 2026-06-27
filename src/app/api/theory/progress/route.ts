import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { theoryProgress, users } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { verifyToken, getTokenFromHeaders } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const token = getTokenFromHeaders(req.headers);
    if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const progress = await db.select().from(theoryProgress).where(eq(theoryProgress.userId, payload.userId));
    return NextResponse.json({ progress });
  } catch (error) {
    console.error("Theory progress error:", error);
    return NextResponse.json({ error: "Failed to fetch progress" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = getTokenFromHeaders(req.headers);
    if (!token) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const { sectionId, score, completed } = await req.json();

    const existing = await db.select().from(theoryProgress)
      .where(and(eq(theoryProgress.userId, payload.userId), eq(theoryProgress.sectionId, sectionId)))
      .limit(1);

    if (existing.length > 0) {
      await db.update(theoryProgress)
        .set({ score, completed, completedAt: completed ? new Date() : null })
        .where(eq(theoryProgress.id, existing[0].id));
    } else {
      await db.insert(theoryProgress).values({
        userId: payload.userId,
        sectionId,
        score,
        completed,
        completedAt: completed ? new Date() : null,
      });
    }

    // Grant XP for completion
    if (completed && score !== undefined) {
      const xpGain = Math.floor(score * 0.5) + 10;
      const [user] = await db.select().from(users).where(eq(users.id, payload.userId));
      const newXp = (user?.xp || 0) + xpGain;
      const newLevel = Math.floor(newXp / 100) + 1;
      await db.update(users).set({ xp: newXp, level: newLevel, updatedAt: new Date() }).where(eq(users.id, payload.userId));
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Theory progress update error:", error);
    return NextResponse.json({ error: "Failed to update progress" }, { status: 500 });
  }
}
