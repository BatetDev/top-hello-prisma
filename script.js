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

  // 4. MANY-TO-MANY: Create a Tag and connect it to a Composition
  console.log('\n--- MANY-TO-MANY: CREATE & CONNECT ---');

  // First, create a Tag
  const newTag = await prisma.tag.upsert({
    where: { name: 'Medieval Polyphony' },
    update: {}, // Do nothing if it already exists
    create: { name: 'Medieval Polyphony' }, // Only create it if it's missing
  });
  console.log('Created Tag:', newTag);

  // Next, connect this tag to the Composition with id: 3
  const compositionWithTag = await prisma.composition.update({
    where: { id: 3 },
    data: {
      tags: {
        connect: { id: newTag.id }, // Link the existing tag
      },
    },
    include: { tags: true }, // Return the composition WITH its tags
  });
  console.log('Composition with Tag:', compositionWithTag);

  // Finally, query all Compositions that have this specific tag
  console.log('\n--- QUERY BY TAG ---');
  const chantCompositions = await prisma.composition.findMany({
    where: {
      tags: {
        some: { name: 'Gregorian Chant' },
      },
    },
    include: { tags: true, composer: true },
  });
  console.log(chantCompositions);

  // 5. UPDATE WITH NEW FIELD
  console.log('\n--- UPDATE WITH NEW FIELD ---');
  const composerWithEra = await prisma.composer.update({
    where: { id: 2 },
    data: { era: 'Medieval' },
  });
  console.log(composerWithEra);
}

main()
  .then(async () => await prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
