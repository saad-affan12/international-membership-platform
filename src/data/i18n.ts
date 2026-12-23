export type DemoLanguage = "en" | "ar";

export interface DemoTimezoneMeta {
  id: string;
  label: string;
  shortLabel: string;
  offsetLabel: string;
}

export const DEMO_TIMEZONE_OPTIONS: DemoTimezoneMeta[] = [
  { id: "Asia/Dubai", label: "Dubai · Gulf Standard Time", shortLabel: "Dubai (GST)", offsetLabel: "UTC+4" },
  { id: "Asia/Riyadh", label: "Riyadh · Arabia Standard Time", shortLabel: "Riyadh (AST)", offsetLabel: "UTC+3" },
  { id: "Europe/London", label: "London · Greenwich Time", shortLabel: "London (GMT)", offsetLabel: "UTC+0" },
  { id: "Asia/Kolkata", label: "Mumbai · India Standard Time", shortLabel: "Mumbai (IST)", offsetLabel: "UTC+5:30" },
  { id: "Asia/Karachi", label: "Karachi · Pakistan Standard Time", shortLabel: "Karachi (PKT)", offsetLabel: "UTC+5" },
  { id: "America/New_York", label: "New York · Eastern Time", shortLabel: "New York (ET)", offsetLabel: "UTC-5" },
  { id: "UTC", label: "Coordinated Universal Time", shortLabel: "UTC", offsetLabel: "UTC+0" },
];

export function formatDemoDateTime(
  isoString: string,
  timeZone = "Asia/Dubai",
  language: DemoLanguage = "en"
): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  try {
    return new Intl.DateTimeFormat(language === "ar" ? "ar-AE" : "en-GB", {
      timeZone,
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace("T", " ");
  }
}

export interface DemoCopyDictionary {
  brandSubtitle: string;
  demoBannerText: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubhead: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  navHome: string;
  navCryptoDemo: string;
  navSupport: string;
  navSignIn: string;
  navOpenAccount: string;
  navUserDashboard: string;
  navMyWallet: string;
  navSendMoney: string;
  navTransactions: string;
  navCrypto: string;
  navKyc: string;
  navProfile: string;
  navNotifications: string;
  navLogout: string;
  checklistTitle: string;
  checklistSubtitle: string;
  corridorEyebrow: string;
  corridorTitle: string;
  corridorSubtitle: string;
  portalBannerLabel: string;
}

export const DEMO_I18N: Record<DemoLanguage, DemoCopyDictionary> = {
  en: {
    brandSubtitle: "UAE · Global USD",
    demoBannerText:
      "Interactive Demo Platform (Zero Config): Browser IndexedDB persistence, simulated USD ledger & 20 crypto payment routes. No real funds.",
    heroEyebrow: "UAE Fintech Architecture · USD Core Ledger (Demo)",
    heroHeadline: "International USD Treasury & Global Settlement Infrastructure.",
    heroSubhead:
      "Engineered from the UAE for more than 25,000 international members—combining USD accounting integrity, private KYC compliance workflows, internal transfers, and multi-chain crypto activation.",
    heroPrimaryCta: "Open Member Account",
    heroSecondaryCta: "Explore Demo Login",
    navHome: "Home",
    navCryptoDemo: "Cryptocurrency Demo",
    navSupport: "Help & Support",
    navSignIn: "Sign in",
    navOpenAccount: "Open Account",
    navUserDashboard: "User Dashboard",
    navMyWallet: "My Wallet",
    navSendMoney: "Send Money",
    navTransactions: "Transaction History",
    navCrypto: "Cryptocurrency",
    navKyc: "Account Verification (KYC)",
    navProfile: "My Profile",
    navNotifications: "Notifications",
    navLogout: "Logout",
    checklistTitle: "Account Activation Checklist",
    checklistSubtitle: "Complete all 5 demo milestones to verify full readiness.",
    corridorEyebrow: "Interactive International Corridor Network",
    corridorTitle: "Connected treasury corridors radiating from Dubai (DIFC)",
    corridorSubtitle:
      "Select any global financial hub below to inspect simulated FX conversion, target delivery time, and corridor currency alignment.",
    portalBannerLabel: "Customer Portal · Local Demo Persistence Active",
  },
  ar: {
    brandSubtitle: "الإمارات · الدولار العالمي",
    demoBannerText:
      "منصة عرض تفاعلية (بدون إعدادات خارجية): حفظ محلي في IndexedDB، دفتر دولار محاكى و20 مسار عملات رقمية تجريبية.",
    heroEyebrow: "بنية التكنولوجيا المالية الإماراتية · سجل الدولار (عرض تجريبي)",
    heroHeadline: "خزانة الدولار الدولية وبنية التسوية العالمية العابرة للحدود.",
    heroSubhead:
      "مصممة انطلاقاً من دولة الإمارات لأكثر من 25,000 عضو دولي — تجمع بين دقة المحاسبة بالدولار وإجراءات التحقق KYC والتحويلات الفورية وتفعيل العملات الرقمية.",
    heroPrimaryCta: "افتح حساب عضو",
    heroSecondaryCta: "استكشف الدخول التجريبي",
    navHome: "الرئيسية",
    navCryptoDemo: "عرض العملات الرقمية",
    navSupport: "المساعدة والدعم",
    navSignIn: "تسجيل الدخول",
    navOpenAccount: "فتح حساب",
    navUserDashboard: "لوحة المستخدم",
    navMyWallet: "محفظتي",
    navSendMoney: "إرسال أموال",
    navTransactions: "سجل المعاملات",
    navCrypto: "العملات الرقمية",
    navKyc: "توثيق الحساب (KYC)",
    navProfile: "ملفي الشخصي",
    navNotifications: "الإشعارات",
    navLogout: "تسجيل الخروج",
    checklistTitle: "قائمة تفعيل الحساب التفاعلية",
    checklistSubtitle: "أكمل جميع الخطوات الخمس التجريبية لاختبار المنصة بالكامل.",
    corridorEyebrow: "شبكة الممرات المالية الدولية التفاعلية",
    corridorTitle: "ممرات الخزانة المتصلة انطلاقاً من دبي (مركز دبي المالي)",
    corridorSubtitle:
      "اختر أي مركز مالي عالمي لاستعراض التحويل التقديري، سرعة التسوية، وعملة العرض المحلية.",
    portalBannerLabel: "بوابة العملاء · الحفظ المحلي التجريبي نشط",
  },
};
