import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seedBrandsAndCategories() {
  const brands = [
    { id: "a1f0f424-1111-4f13-bc3d-111111111111", name: "asus" },
    { id: "a1f0f424-2222-4f13-bc3d-222222222222", name: "acer" },
    { id: "a1f0f424-3333-4f13-bc3d-333333333333", name: "hp" },
    { id: "a1f0f424-4444-4f13-bc3d-444444444444", name: "dell" },
    { id: "a1f0f424-5555-4f13-bc3d-555555555555", name: "lenovo" },
    { id: "c2f0f424-1111-4f13-bc3d-111111111111", name: "imou" },
    { id: "c2f0f424-2222-4f13-bc3d-222222222222", name: "tplink" }
  ];

  const categories = [
    { id: "8c674d08-7867-4eed-988f-269831fff3f5", name: "laptop" },
    { id: "52880ab6-6808-44d2-be40-92320db82fca", name: "camera" }
  ];

  for (const brand of brands) {
    await prisma.brand.upsert({
      where: { id: brand.id },
      update: { name: brand.name },
      create: { id: brand.id, name: brand.name }
    });
    console.log(`✅ Seeded brand: ${brand.name}`);
  }

  for (const category of categories) {
    await prisma.category.upsert({
      where: { id: category.id },
      update: { name: category.name },
      create: { id: category.id, name: category.name }
    });
    console.log(`✅ Seeded category: ${category.name}`);
  }

  console.log("🎉 All brands and categories seeded successfully.");
}

seedBrandsAndCategories()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
