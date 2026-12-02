import { prisma } from './lib/prisma.js';

async function main() {
  const composer = await prisma.composer.create({
    data: {
      name: 'Hildegard von Bingen',
      compositions: {
        create: [
          { title: 'Ordo Virtutum' },
          { title: 'Symphonia armonie celestium' },
        ],
      },
    },
    include: { compositions: true },
  });
  console.log(composer);

  // 1. READ
  console.log('\n--- READ ALL COMPOSERS ---');
  const allComposers = await prisma.composer.findMany({
    include: { compositions: true },
  });
  console.log(allComposers);

  // 2. UPDATE (using the ID of 'Ordo Virtutum' from your output, which was 3)
  console.log('\n--- UPDATE COMPOSITION ---');
  const updatedComposition = await prisma.composition.update({
    where: { id: 3 },
    data: { title: 'Ordo Virtutum (Masterpiece)' },
  });
  console.log(updatedComposition);

  // 3. RAW SQL (Prisma's escape hatch)
  console.log('\n--- RAW SQL QUERY ---');
  // Note: This uses a "tagged template literal" (backticks) to prevent SQL injection!
  const rawResult = await prisma.$queryRaw`SELECT id, name FROM "Composer"`;
  console.log(rawResult);
}

main()
  .then(async () => await prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
