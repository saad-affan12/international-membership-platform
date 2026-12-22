import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/security/auth";
import { verifySameOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { profileUpdateInputSchema } from "@/lib/validation/auth-schemas";

export async function PATCH(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const parsed = profileUpdateInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile input." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const dob = input.dateOfBirth ? new Date(input.dateOfBirth) : null;

    const updated = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: auth.session.userId },
        data: {
          fullName: input.fullName,
          phone: input.phone,
          country: input.country.toUpperCase(),
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          country: true,
        },
      });

      const profile = await tx.userProfile.upsert({
        where: { userId: auth.session.userId },
        create: {
          userId: auth.session.userId,
          dateOfBirth: dob,
          address: input.address || null,
          city: input.city || null,
          country: input.country.toUpperCase(),
          postalCode: input.postalCode || null,
        },
        update: {
          dateOfBirth: dob,
          address: input.address || null,
          city: input.city || null,
          country: input.country.toUpperCase(),
          postalCode: input.postalCode || null,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: auth.session.userId,
          action: "PROFILE_UPDATED",
          description: `Updated personal profile (${input.country.toUpperCase()}, ${input.city || "N/A"}).`,
          ipAddress: getClientIp(request),
        },
      });

      return { user, profile };
    });

    return NextResponse.json({ ok: true, ...updated });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json(
      { error: "Unable to save profile updates." },
      { status: 500 }
    );
  }
}
