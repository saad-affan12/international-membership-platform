import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/security/password";

const prisma = new PrismaClient();

async function main() {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ENABLE_DEV_DEMO_ACCOUNTS !== "true"
  ) {
    throw new Error(
      "Refusing to seed development demo accounts in production environment."
    );
  }

  console.log("Seeding Vaultline Stage 2 development-only demo records...");

  const adminHash = hashPassword("AdminDemo@123");
  const userHash = hashPassword("UserDemo@123");
  const sampleHash = hashPassword("DemoMember@123");

  // 1. Development Demo Admin Account
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: {
      fullName: "Tariq Al-Hashimi (Demo Admin)",
      email: "admin@demo.com",
      phone: "+971 50 100 0001",
      country: "AE",
      passwordHash: adminHash,
      role: "ADMIN",
      accountStatus: "ACTIVE",
      emailVerified: true,
      profile: {
        create: {
          address: "Gate Village Building 08, DIFC",
          city: "Dubai",
          country: "AE",
          postalCode: "00000",
        },
      },
      wallet: {
        create: {
          walletNumber: "WLT-USD-000001",
          currency: "USD",
          demoBalance: 50000.0,
        },
      },
      kycApplications: {
        create: {
          documentType: "Emirates ID",
          documentNumberMasked: "784-1985-****-1",
          verificationStatus: "APPROVED",
          submissionDate: new Date("2026-06-01T09:00:00Z"),
          reviewDate: new Date("2026-06-01T10:00:00Z"),
        },
      },
    },
  });

  // 2. Development Demo Standard User Account
  const demoUser = await prisma.user.upsert({
    where: { email: "user@demo.com" },
    update: {},
    create: {
      fullName: "Layla Al-Maktoum",
      email: "user@demo.com",
      phone: "+971 50 482 1930",
      country: "AE",
      passwordHash: userHash,
      role: "USER",
      accountStatus: "ACTIVE",
      emailVerified: true,
      profile: {
        create: {
          dateOfBirth: new Date("1991-04-18T00:00:00Z"),
          address: "Index Tower, Level 14, DIFC",
          city: "Dubai",
          country: "AE",
          postalCode: "506888",
        },
      },
      wallet: {
        create: {
          walletNumber: "WLT-USD-884210",
          currency: "USD",
          demoBalance: 14850.0,
        },
      },
      kycApplications: {
        create: {
          documentType: "Emirates ID",
          documentNumberMasked: "784-1991-****-4",
          verificationStatus: "APPROVED",
          submissionDate: new Date("2026-08-14T10:00:00Z"),
          reviewDate: new Date("2026-08-15T08:30:00Z"),
        },
      },
      transactions: {
        create: [
          {
            transactionType: "DEMO_TOPUP",
            amount: 10000.0,
            currency: "USD",
            status: "SETTLED",
            reference: "DEMO-TXN-994102",
            description: "Simulated DIFC treasury funding (Demo)",
          },
          {
            transactionType: "CREDIT",
            amount: 6100.0,
            currency: "USD",
            status: "SETTLED",
            reference: "DEMO-TXN-993910",
            description: "Simulated cross-border consulting retainer",
          },
          {
            transactionType: "TRANSFER_OUT",
            amount: 1250.0,
            currency: "USD",
            status: "SETTLED",
            reference: "DEMO-TXN-993814",
            description: "Simulated transfer to WLT-USD-741022",
          },
        ],
      },
    },
  });

  // 3. International Sample Users for Admin Management & KYC Queue Testing
  const sampleUsers = [
    {
      fullName: "Omar Al-Qahtani",
      email: "omar.qahtani@demo-sa.com",
      phone: "+966 55 219 8840",
      country: "SA",
      city: "Riyadh",
      walletNumber: "WLT-USD-741022",
      demoBalance: 8420.5,
      accountStatus: "ACTIVE" as const,
      emailVerified: true,
      kycStatus: "APPROVED" as const,
      docType: "Passport",
    },
    {
      fullName: "Aarav Mehta",
      email: "aarav.mehta@demo-in.com",
      phone: "+91 98 201 44910",
      country: "IN",
      city: "Mumbai",
      walletNumber: "WLT-USD-639104",
      demoBalance: 3250.0,
      accountStatus: "ACTIVE" as const,
      emailVerified: true,
      kycStatus: "PENDING_REVIEW" as const,
      docType: "Passport",
    },
    {
      fullName: "Zainab Malik",
      email: "zainab.malik@demo-pk.com",
      phone: "+92 300 812 9941",
      country: "PK",
      city: "Karachi",
      walletNumber: "WLT-USD-552819",
      demoBalance: 1120.0,
      accountStatus: "PENDING_VERIFICATION" as const,
      emailVerified: false,
      kycStatus: "NOT_SUBMITTED" as const,
      docType: null,
    },
    {
      fullName: "Daniel Mercer",
      email: "daniel.mercer@demo-uk.com",
      phone: "+44 20 7946 0921",
      country: "GB",
      city: "London",
      walletNumber: "WLT-USD-418902",
      demoBalance: 450.0,
      accountStatus: "SUSPENDED" as const,
      emailVerified: true,
      kycStatus: "REJECTED" as const,
      rejectionReason: "Proof of address utility bill older than 90 days.",
      docType: "Passport",
    },
  ];

  for (const s of sampleUsers) {
    await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        fullName: s.fullName,
        email: s.email,
        phone: s.phone,
        country: s.country,
        passwordHash: sampleHash,
        role: "USER",
        accountStatus: s.accountStatus,
        emailVerified: s.emailVerified,
        profile: {
          create: {
            city: s.city,
            country: s.country,
          },
        },
        wallet: {
          create: {
            walletNumber: s.walletNumber,
            currency: "USD",
            demoBalance: s.demoBalance,
          },
        },
        kycApplications: {
          create: {
            documentType: s.docType,
            verificationStatus: s.kycStatus,
            submissionDate:
              s.kycStatus === "NOT_SUBMITTED" ? null : new Date("2026-12-18T10:00:00Z"),
            reviewDate:
              s.kycStatus === "APPROVED" || s.kycStatus === "REJECTED"
                ? new Date("2026-12-19T12:00:00Z")
                : null,
            rejectionReason: s.rejectionReason ?? null,
          },
        },
      },
    });
  }

  // Initial audit logs if none exist yet
  const logCount = await prisma.auditLog.count();
  if (logCount === 0) {
    await prisma.auditLog.createMany({
      data: [
        {
          userId: adminUser.id,
          action: "SEED_DEV_ENVIRONMENT",
          description:
            "Initialized development-only demo accounts and sample wallet ledger records.",
          ipAddress: "127.0.0.1",
        },
        {
          userId: demoUser.id,
          action: "DEMO_WALLET_PROVISIONED",
          description: "Provisioned demo USD wallet WLT-USD-884210 ($14,850.00 USD).",
          ipAddress: "127.0.0.1",
        },
      ],
    });
  }

  console.log("Seed complete. Demo Admin: admin@demo.com | Demo User: user@demo.com");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
