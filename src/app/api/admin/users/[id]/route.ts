import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiAdmin } from "@/lib/security/auth";
import { verifySameOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";
import { adminUserActionSchema } from "@/lib/validation/auth-schemas";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      country: true,
      role: true,
      accountStatus: true,
      emailVerified: true,
      createdAt: true,
      profile: true,
      wallet: true,
      kycApplications: { orderBy: { createdAt: "desc" } },
      transactions: { orderBy: { createdAt: "desc" }, take: 20 },
      auditLogs: { orderBy: { createdAt: "desc" }, take: 20 },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  return NextResponse.json({
    user: {
      ...user,
      wallet: user.wallet
        ? { ...user.wallet, demoBalance: Number(user.wallet.demoBalance) }
        : null,
      transactions: user.transactions.map((t) => ({
        ...t,
        amount: Number(t.amount),
      })),
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const ip = getClientIp(request);

  try {
    const body = await request.json();
    const parsed = adminUserActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid admin action payload." },
        { status: 400 }
      );
    }

    const target = await prisma.user.findUnique({
      where: { id },
      include: {
        kycApplications: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    });
    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const action = parsed.data;

    if (action.actionType === "SET_ACCOUNT_STATUS") {
      if (target.id === auth.session.userId && action.accountStatus === "SUSPENDED") {
        return NextResponse.json(
          { error: "Administrators cannot suspend their own active session." },
          { status: 400 }
        );
      }

      const updated = await prisma.$transaction(async (tx) => {
        const u = await tx.user.update({
          where: { id: target.id },
          data: { accountStatus: action.accountStatus },
          select: {
            id: true,
            fullName: true,
            email: true,
            accountStatus: true,
          },
        });
        if (action.accountStatus === "SUSPENDED") {
          await tx.session.deleteMany({ where: { userId: target.id } });
        }
        await tx.auditLog.create({
          data: {
            userId: target.id,
            action: `ADMIN_ACCOUNT_${action.accountStatus}`,
            description: `Admin (${auth.session.email}) changed ${target.email} status to ${action.accountStatus}.`,
            ipAddress: ip,
          },
        });
        return u;
      });

      return NextResponse.json({ ok: true, user: updated });
    }

    // REVIEW_KYC
    const latestKyc = target.kycApplications[0];
    if (action.decision === "REJECTED" && !action.rejectionReason?.trim()) {
      return NextResponse.json(
        { error: "Please provide a rejection reason when rejecting a KYC application." },
        { status: 400 }
      );
    }

    const updatedKyc = await prisma.$transaction(async (tx) => {
      const kyc = latestKyc
        ? await tx.kycApplication.update({
            where: { id: latestKyc.id },
            data: {
              verificationStatus: action.decision,
              reviewDate: new Date(),
              rejectionReason:
                action.decision === "REJECTED" ? action.rejectionReason?.trim() : null,
            },
          })
        : await tx.kycApplication.create({
            data: {
              userId: target.id,
              verificationStatus: action.decision,
              submissionDate: new Date(),
              reviewDate: new Date(),
              rejectionReason:
                action.decision === "REJECTED" ? action.rejectionReason?.trim() : null,
            },
          });

      await tx.auditLog.create({
        data: {
          userId: target.id,
          action: `ADMIN_KYC_${action.decision}`,
          description: `Admin (${auth.session.email}) marked ${target.email} KYC as ${action.decision}${
            action.rejectionReason ? `: ${action.rejectionReason}` : "."
          }`,
          ipAddress: ip,
        },
      });

      return kyc;
    });

    return NextResponse.json({ ok: true, kyc: updatedKyc });
  } catch (err) {
    console.error("Admin user action error:", err);
    return NextResponse.json(
      { error: "Unable to perform administrative action." },
      { status: 500 }
    );
  }
}
