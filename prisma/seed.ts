import { PrismaClient, PlanKey } from "@prisma/client";

/**
 * Seed the platform baseline: subscription plans and feature flags.
 * See DATABASE.md §11. Idempotent — safe to run repeatedly.
 */

const prisma = new PrismaClient();

type PlanSeed = {
  key: PlanKey;
  name: string;
  description: string;
  limits: Record<string, number | boolean>;
  priceMonthly: number; // minor units (cents)
  priceYearly: number;
  sortOrder: number;
};

const plans: PlanSeed[] = [
  {
    key: PlanKey.FREE,
    name: "Free",
    description: "Evaluate WallPostMedia with a single wall.",
    limits: {
      walls: 1,
      postsPerMonth: 500,
      sources: 2,
      members: 1,
      workspaces: 1,
      analytics: false,
      customThemes: false,
      removeBranding: false,
    },
    priceMonthly: 0,
    priceYearly: 0,
    sortOrder: 0,
  },
  {
    key: PlanKey.STARTER,
    name: "Starter",
    description: "For small businesses running a few live walls.",
    limits: {
      walls: 3,
      postsPerMonth: 5_000,
      sources: 5,
      members: 3,
      workspaces: 1,
      analytics: true,
      customThemes: false,
      removeBranding: false,
    },
    priceMonthly: 2_900,
    priceYearly: 29_000,
    sortOrder: 1,
  },
  {
    key: PlanKey.PRO,
    name: "Pro",
    description: "Growing teams needing moderation and analytics.",
    limits: {
      walls: 10,
      postsPerMonth: 25_000,
      sources: 15,
      members: 10,
      workspaces: 3,
      analytics: true,
      customThemes: true,
      removeBranding: true,
    },
    priceMonthly: 9_900,
    priceYearly: 99_000,
    sortOrder: 2,
  },
  {
    key: PlanKey.AGENCY,
    name: "Agency",
    description: "Agencies managing multiple client workspaces.",
    limits: {
      walls: 50,
      postsPerMonth: 100_000,
      sources: 50,
      members: 50,
      workspaces: 25,
      analytics: true,
      customThemes: true,
      removeBranding: true,
    },
    priceMonthly: 29_900,
    priceYearly: 299_000,
    sortOrder: 3,
  },
];

const featureFlags: { key: string; enabled: boolean }[] = [
  { key: "stripe_billing", enabled: false },
  { key: "blog", enabled: false },
  { key: "rss_ingestion", enabled: false },
  { key: "ai_moderation", enabled: false },
  { key: "white_label", enabled: false },
];

function stripePriceIds(
  key: PlanKey,
): { monthly?: string; yearly?: string } | undefined {
  const monthly = process.env[`STRIPE_PRICE_${key}_MONTHLY`];
  const yearly = process.env[`STRIPE_PRICE_${key}_YEARLY`];
  if (!monthly && !yearly) return undefined;
  return { monthly, yearly };
}

async function main() {
  for (const plan of plans) {
    const priceIds = stripePriceIds(plan.key);
    await prisma.plan.upsert({
      where: { key: plan.key },
      update: {
        name: plan.name,
        description: plan.description,
        limits: plan.limits,
        priceMonthly: plan.priceMonthly,
        priceYearly: plan.priceYearly,
        sortOrder: plan.sortOrder,
        ...(priceIds ? { stripePriceIds: priceIds } : {}),
      },
      create: {
        key: plan.key,
        name: plan.name,
        description: plan.description,
        limits: plan.limits,
        priceMonthly: plan.priceMonthly,
        priceYearly: plan.priceYearly,
        sortOrder: plan.sortOrder,
        stripePriceIds: priceIds,
      },
    });
    console.log(`  plan ready: ${plan.key}`);
  }

  for (const flag of featureFlags) {
    await prisma.featureFlag.upsert({
      where: { key: flag.key },
      update: { enabled: flag.enabled },
      create: flag,
    });
    console.log(`  feature flag ready: ${flag.key}`);
  }

  console.log("Seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
