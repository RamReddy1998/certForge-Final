import { Role } from '@prisma/client';
import prisma from '../config/prisma';

export class UserRepository {
  async findByUsername(username: string) {
    return prisma.user.findUnique({ where: { username } });
  }

  async findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  }

  async create(username: string, passwordHash: string, role: Role) {
    return prisma.user.create({
      data: { username, passwordHash, role },
    });
  }

  async findAll(page: number, limit: number, filters?: { batchId?: string, learningType?: 'BATCH' | 'SELF', certificationId?: string }) {
    const where: any = { role: 'LEARNER' };
    
    if (filters?.learningType) {
      where.learningType = filters.learningType;
    }
    
    if (filters?.batchId) {
      where.batchParticipants = {
        some: { batchId: filters.batchId }
      };
    }

    if (filters?.certificationId) {
      const certFilter = { certificationId: filters.certificationId };
      const batchCertFilter = { batch: certFilter };

      if (filters.learningType === 'BATCH') {
        where.batchParticipants = { some: batchCertFilter };
      } else if (filters.learningType === 'SELF') {
        where.OR = [
          { mockTests: { some: certFilter } },
          { readinessScores: { some: certFilter } }
        ];
      } else {
        where.OR = [
          { batchParticipants: { some: batchCertFilter } },
          { mockTests: { some: certFilter } },
          { readinessScores: { some: certFilter } }
        ];
      }
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          username: true,
          role: true,
          learningType: true,
          createdAt: true,
          batchParticipants: {
            include: {
              batch: {
                select: { id: true, batchName: true, certification: { select: { name: true } } },
              },
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);
    return { users, total };
  }

  async updateLearningType(userId: string, learningType: 'BATCH' | 'SELF') {
    return prisma.user.update({
      where: { id: userId },
      data: { learningType },
    });
  }

  async countByRole(role: Role) {
    return prisma.user.count({ where: { role } });
  }

  async findLearnersByUsername(usernames: string[]) {
    return prisma.user.findMany({
      where: { username: { in: usernames }, role: 'LEARNER' },
      select: { id: true, username: true },
    });
  }
}
