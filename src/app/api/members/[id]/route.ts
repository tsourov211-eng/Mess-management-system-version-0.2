import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sanitizeInput, safeErrorResponse } from "@/lib/security";
import { round2, syncUserCurrentMonthSeatRent } from "@/lib/calculations";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const currentUser = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true },
    });

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Forbidden: Only admins can edit member information" },
        { status: 403 }
      );
    }

    const resolvedParams = await params;
    const id = resolvedParams.id;

    const body = await req.json();
    const { name, role, phone, customSeatRent } = body;

    const dataToUpdate: any = {};
    if (name) dataToUpdate.name = sanitizeInput(name);
    // Only Admin can assign Admin role
    if (role && (currentUser.role === "admin" || role !== "admin")) {
      dataToUpdate.role = role;
    }
    if (phone !== undefined) dataToUpdate.phone = sanitizeInput(phone);

    let normalizedSeatRent: number | null | undefined = undefined;
    if (customSeatRent !== undefined) {
      if (customSeatRent === null || customSeatRent === "") {
        normalizedSeatRent = null;
      } else {
        const parsedSeatRent = Number(customSeatRent);
        if (!Number.isFinite(parsedSeatRent) || parsedSeatRent < 0 || parsedSeatRent > 1000000) {
          return NextResponse.json(
            { success: false, error: "Invalid seat rent amount" },
            { status: 400 }
          );
        }
        normalizedSeatRent = round2(parsedSeatRent);
      }
      dataToUpdate.customSeatRent = normalizedSeatRent;
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: dataToUpdate,
    });

    if (normalizedSeatRent !== undefined) {
      await syncUserCurrentMonthSeatRent(prisma, id, normalizedSeatRent);
    }

    return NextResponse.json(
      { success: true, message: "Member info updated successfully!", user: updatedUser },
      { status: 200 }
    );
  } catch (error) {
    return safeErrorResponse(error, "Failed to update member info!");
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const currentUser = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true },
    });

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Forbidden: Only admins can remove members" },
        { status: 403 }
      );
    }

    const resolvedParams = await params;
    const id = resolvedParams.id;

    const userToDelete = await prisma.user.findUnique({ where: { id } });
    if (!userToDelete) {
      return NextResponse.json({ success: false, error: "Member not found" }, { status: 404 });
    }
    if (userToDelete.email === "ourmess001@gmail.com" || userToDelete.role === "admin") {
      return NextResponse.json({ success: false, error: "Cannot delete the admin account" }, { status: 400 });
    }

    // ACID transaction to clean up member and related records
    await prisma.$transaction([
      prisma.mealLog.deleteMany({ where: { userId: id } }),
      prisma.deposit.deleteMany({ where: { userId: id } }),
      prisma.expense.deleteMany({ where: { userId: id } }),
      prisma.bazaarSchedule.deleteMany({ where: { userId: id } }),
      prisma.memberSeatRent.deleteMany({ where: { userId: id } }),
      prisma.user.delete({ where: { id } }),
    ]);

    return NextResponse.json(
      { success: true, message: "Member removed successfully!" },
      { status: 200 }
    );
  } catch (error) {
    return safeErrorResponse(error, "Failed to delete member!");
  }
}