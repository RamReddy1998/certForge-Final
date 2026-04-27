import prisma from '../config/prisma';

export class AiCacheRepository {
  async findByReferenceAndType(referenceId: string, promptType: string) {
    return prisma.aiResponseCache.findUnique({
      where: {
        referenceId_promptType: { referenceId, promptType },
      },
    });
  }

  async save(referenceId: string, promptType: string, response: object) {
    return prisma.aiResponseCache.upsert({
      where: {
        referenceId_promptType: { referenceId, promptType },
      },
      update: { response: response as never },
      create: { referenceId, promptType, response: response as never },
    });
  }
}
