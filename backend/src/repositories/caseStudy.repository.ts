import prisma from '../config/prisma';

export class CaseStudyRepository {
  async saveAttempt(data: {
    userId: string;
    certificationId: string;
    caseStudyTitle: string;
    domainId?: string;
    complexity: string;
    score: number;
    totalScenarios: number;
    params: any;
  }) {
    return prisma.caseStudyAttempt.create({
      data: {
        userId: data.userId,
        certificationId: data.certificationId,
        caseStudyTitle: data.caseStudyTitle,
        domainId: data.domainId,
        complexity: data.complexity,
        score: data.score,
        totalScenarios: data.totalScenarios,
        params: data.params || {},
      },
    });
  }

  async getUserHistory(userId: string, certificationId?: string) {
    return prisma.caseStudyAttempt.findMany({
      where: {
        userId,
        ...(certificationId ? { certificationId } : {}),
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 20,
    });
  }
}
