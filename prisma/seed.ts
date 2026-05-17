import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.commodity.upsert({
    where: { name: "Tumblers" },
    update: {},
    create: {
      name: "Tumblers",
      category: "Housewares",
      suggestedFreightClass: 125,
      nmfcCode: "156600",
      densityHint: "Nested consumer drinkware, moderate density"
    }
  });

  await prisma.commodity.upsert({
    where: { name: "Electronics" },
    update: {},
    create: {
      name: "Electronics",
      category: "Consumer Electronics",
      suggestedFreightClass: 150,
      nmfcCode: "061400",
      densityHint: "Higher liability and lower density packaged goods"
    }
  });

  await prisma.commodity.upsert({
    where: { name: "Furniture" },
    update: {},
    create: {
      name: "Furniture",
      category: "Home Goods",
      suggestedFreightClass: 175,
      nmfcCode: "080900",
      densityHint: "Bulky, lower density palletized freight"
    }
  });

  await prisma.commodity.upsert({
    where: { name: "Metal Parts" },
    update: {},
    create: {
      name: "Metal Parts",
      category: "Industrial",
      suggestedFreightClass: 70,
      nmfcCode: "133300",
      densityHint: "Dense industrial components"
    }
  });

  await prisma.palletConfiguration.upsert({
    where: { id: "standard-48x40" },
    update: {},
    create: {
      id: "standard-48x40",
      name: "Standard 48x40 GMA Pallet",
      type: "STANDARD_48X40",
      lengthIn: 48,
      widthIn: 40,
      heightLimitIn: 96,
      weightLbs: 20,
      maxWeightLbs: 2500
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
