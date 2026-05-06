import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const certifications = await prisma.certification.findMany({
    include: {
      _count: {
        select: { questions: true }
      }
    }
  });

  console.log('Certifications and unique topics:');
  for (const cert of certifications) {
    const uniqueTopics = await prisma.question.groupBy({
      by: ['topic'],
      where: { certificationId: cert.id },
    });
    console.log(`- ${cert.name} (${cert.id}): ${uniqueTopics.length} topics, ${cert._count.questions} questions`);
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
