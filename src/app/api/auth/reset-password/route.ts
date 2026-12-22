import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/db";
import { hashPassword } from "@/lib/security/password";
import { hashToken } from "@/lib/security/tokens";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifySameOrigin } from "@/lib/security/csrf";
import { resetPasswordInputSchema } from "@/lib/validation/auth-schemas";

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "PostgreSQL is not configured." },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);
  const rate = checkRateLimit(`reset-pwd:${ip}`, 10, 15 * 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many reset attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = resetPasswordInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid password reset data." },
        { status: 400 }
      );
    }

    const tokenHash = hashToken(parsed.data.token);
    const tokenRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { id: true, email: true } } },
    });

    if (!tokenRecord || tokenRecord.usedAt || tokenRecord.expiresAt <= new Date()) {
      return NextResponse.json(
        { error: "Password reset link is invalid, already used, or has expired." },
        { status: 400 }
      );
    }

    const newHash = hashPassword(parsed.data.password);

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: tokenRecord.userId },
        data: { passwordHash: newHash },
      });

      await tx.passwordResetToken.update({
        where: { id: tokenRecord.id },
        data: { usedAt: new Date() },
      });

      // Revoke existing sessions upon password change
      await tx.session.deleteMany({
        where: { userId: tokenRecord.userId },
      });

      await tx.auditLog.create({
        data: {
          userId: tokenRecord.userId,
          action: "PASSWORD_RESET_COMPLETED",
          description: `Password successfully replaced for ${tokenRecord.user.email}.`,
          ipAddress: ip,
        },
      });
    });

    return NextResponse.json({
      ok: true,
      message: "Password updated successfully. Please sign in with your new password.",
    });
  } catch (err) {
    console.error("Reset password error:", err);
    return NextResponse.json(
      { error: "Unable to reset password." },
      { status: 500 }
    );
  }
}
