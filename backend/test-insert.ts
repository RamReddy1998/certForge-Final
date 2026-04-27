import { PrismaClient } from '@prisma/client';
import { CaseStudyRepository } from './src/repositories/caseStudy.repository';

const prisma = new PrismaClient();
const repo = new CaseStudyRepository();

async function test() {
  const users = await prisma.user.findMany();
  if (users.length === 0) return console.log('No users found');

  try {
    const res = await repo.saveAttempt({
      userId: users[0].id,
      certificationId: 'test-cert',
      caseStudyTitle: 'Test Lab',
      domainId: '',
      complexity: 'Beginner',
      score: 1,
      totalScenarios: 3,
      params: { payload: { test: true } }
    });
    console.log('Insert SUCCESS:', res);
  } catch (err) {
    console.error('Insert ERROR:', err);
  }
}

test().finally(() => process.exit(0));
