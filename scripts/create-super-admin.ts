import { randomBytes } from "node:crypto";
import { PrismaClient, Role } from "@prisma/client";
import { hash } from "bcryptjs";

/**
 * Create (or promote) a platform Super Admin, plus their own workspace if they
 * don't already belong to one.
 *
 * Usage:
 *   npm run admin:create -- <email> <password> [name]
 * or via env: SUPER_ADMIN_EMAIL / SUPER_ADMIN_PASSWORD / SUPER_ADMIN_NAME
 */

const prisma = new PrismaClient();

const BCRYPT_COST = 12;

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "workspace"
  );
}

async function main() {
  const [emailArg, passwordArg, nameArg] = process.argv.slice(2);
  const email = (emailArg ?? process.env.SUPER_ADMIN_EMAIL ?? "")
    .trim()
    .toLowerCase();
  const password = passwordArg ?? process.env.SUPER_ADMIN_PASSWORD;
  const name = nameArg ?? process.env.SUPER_ADMIN_NAME ?? "Super Admin";

  if (!email || !password) {
    console.error(
      "Usage: npm run admin:create -- <email> <password> [name]\n" +
        "Or set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD.",
    );
    process.exit(1);
  }

  if (password.length < 8) {
    console.error("Password must be at least 8 characters long.");
    process.exit(1);
  }

  const passwordHash = await hash(password, BCRYPT_COST);
  const verifiedAt = new Date();

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
      isSuperAdmin: true,
      emailVerifiedAt: verifiedAt,
      deletedAt: null,
    },
    create: {
      email,
      name,
      passwordHash,
      isSuperAdmin: true,
      emailVerifiedAt: verifiedAt,
    },
  });

  const membership = await prisma.organizationMember.findFirst({
    where: { userId: user.id },
    select: { id: true },
  });

  if (!membership) {
    const organization = await prisma.organization.create({
      data: {
        name: `${name.split(" ")[0]}'s workspace`,
        slug: `${slugify(name)}-${randomBytes(4).toString("hex")}`,
        ownerId: user.id,
      },
    });

    await prisma.organizationMember.create({
      data: {
        organizationId: organization.id,
        userId: user.id,
        role: Role.OWNER,
      },
    });
  }

  console.log(`Super admin ready: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
