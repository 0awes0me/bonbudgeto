import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../src/generated/prisma/client";
import "dotenv/config";

const adapter = new PrismaLibSql({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});
const prisma = new PrismaClient({ adapter });

const defaultCategories = [
  // Expense categories
  { name: "Food & Dining", type: "EXPENSE", icon: "\u{1F354}", color: "#ef4444" },
  { name: "Transportation", type: "EXPENSE", icon: "\u{1F697}", color: "#f97316" },
  { name: "Housing", type: "EXPENSE", icon: "\u{1F3E0}", color: "#eab308" },
  { name: "Utilities", type: "EXPENSE", icon: "\u{1F4A1}", color: "#84cc16" },
  { name: "Entertainment", type: "EXPENSE", icon: "\u{1F3AC}", color: "#06b6d4" },
  { name: "Shopping", type: "EXPENSE", icon: "\u{1F6D2}", color: "#8b5cf6" },
  { name: "Healthcare", type: "EXPENSE", icon: "\u{1F3E5}", color: "#ec4899" },
  // Income categories
  { name: "Salary", type: "INCOME", icon: "\u{1F4B0}", color: "#22c55e" },
  { name: "Freelance", type: "INCOME", icon: "\u{1F4BB}", color: "#3b82f6" },
  { name: "Investments", type: "INCOME", icon: "\u{1F4C8}", color: "#6366f1" },
  { name: "Other Income", type: "INCOME", icon: "\u{1F4B5}", color: "#14b8a6" },
];

async function main() {
  // Seed categories for all existing users
  const users = await prisma.user.findMany();
  for (const user of users) {
    for (const cat of defaultCategories) {
      await prisma.category.upsert({
        where: {
          name_type_userId: {
            name: cat.name,
            type: cat.type,
            userId: user.id,
          },
        },
        update: {},
        create: { ...cat, userId: user.id },
      });
    }
  }
  console.log("Seed completed");
}

main()
  .catch(console.error)
  .finally(() => process.exit(0));
