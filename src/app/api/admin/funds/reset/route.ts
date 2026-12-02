import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getGlobalMessFunds, round2 } from "@/lib/calculations";
import { safeErrorResponse } from "@/lib/security";

const ResetFundsSchema = z.object({
  target: z.enum(["both", "meal", "mess"]).optional().default("both"),
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const adminUser = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, role: true },
    });

    if (!adminUser || adminUser.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Forbidden: Admin access required" },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const parsed = ResetFundsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid reset target" },
        { status: 400 }
      );
    }

    const { target } = parsed.data;
    const currentFunds = await getGlobalMessFunds(prisma);

    const existing = await prisma.messSetting.findFirst({
      where: { key: "global" },
      select: { id: true, mealFundOffset: true, messFundOffset: true },
    });

    const nextMealOffset =
      target === "both" || target === "meal"
        ? round2(-currentFunds.rawMealFund)
        : round2(existing?.mealFundOffset || 0);

    const nextMessOffset =
      target === "both" || target === "mess"
        ? round2(-currentFunds.rawMessFund)
        : round2(existing?.messFundOffset || 0);

    const resetTimestamp = new Date();

    if (existing) {
      await prisma.messSetting.update({
        where: { id: existing.id },
        data: {
          mealFundOffset: nextMealOffset,
          messFundOffset: nextMessOffset,
          fundResetAt: resetTimestamp,
          updatedBy: adminUser.id,
        },
      });
    } else {
      await prisma.messSetting.create({
        data: {
          key: "global",
          mealFundOffset: nextMealOffset,
          messFundOffset: nextMessOffset,
          fundResetAt: resetTimestamp,
          updatedBy: adminUser.id,
        },
      });
    }

    const updatedFunds = await getGlobalMessFunds(prisma);

    const label =
      target === "both"
        ? "Meal Fund and Mess Fund"
        : target === "meal"
        ? "Meal Fund"
        : "Mess Fund";

    return NextResponse.json(
      {
        success: true,
        message: `${label} reset to Tk 0 successfully.`,
        stats: {
          mealFund: updatedFunds.mealFund,
          messFund: updatedFunds.messFund,
          totalFund: updatedFunds.totalFund,
          fundResetAt: updatedFunds.fundResetAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return safeErrorResponse(error, "Failed to reset mess funds");
  }
}
