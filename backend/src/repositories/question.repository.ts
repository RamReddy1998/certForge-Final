import prisma from '../config/prisma';
import crypto from 'crypto';

export class QuestionRepository {
  async findById(id: string) {
    return prisma.question.findUnique({
      where: { id },
      include: { certification: { select: { name: true } } },
    });
  }

  async findByCertification(certificationId: string, page: number, limit: number) {
    const [questions, total] = await Promise.all([
      prisma.question.findMany({
        where: { certificationId },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'asc' },
      }),
      prisma.question.count({ where: { certificationId } }),
    ]);
    return { questions, total };
  }

  async findRandomByCertification(certificationId: string, count: number, topics?: string[], difficulties?: string[]) {
    const where: any = { certificationId, isVerified: true };
    if (topics && topics.length > 0) {
      where.topic = { in: topics };
    }
    if (difficulties && difficulties.length > 0) {
      where.difficulty = { in: difficulties.map(d => d.toLowerCase()) };
    }

    const total = await prisma.question.count({ where });
    if (total === 0) return [];

    const takeCount = Math.min(count, total);

    // 1. Quickly fetch all available IDs
    const idSet = await prisma.question.findMany({
      where,
      select: { id: true },
    });
    const ids = idSet.map((q) => q.id);

    // 2. Globally shuffle IDs array
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    const selectedIds = ids.slice(0, takeCount);

    // 3. Fetch heavy question data only for selected IDs
    const questions = await prisma.question.findMany({
      where: { id: { in: selectedIds } },
    });

    // 4. Prisma `in` usually orders output by DB clustering index, so shuffle structurally again
    for (let i = questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [questions[i], questions[j]] = [questions[j], questions[i]];
    }

    return questions;
  }

  async findByTopic(certificationId: string, topic: string, limit: number) {
    return prisma.question.findMany({
      where: { certificationId, topic: { contains: topic, mode: 'insensitive' } },
      take: limit,
    });
  }

  async getTopicsByCertification(certificationId: string) {
    const questions = await prisma.question.findMany({
      where: { certificationId, isVerified: true },
      select: { topic: true },
      distinct: ['topic'],
    });
    return questions.map((q) => q.topic).filter(Boolean);
  }

  async getDifficultiesByCertification(certificationId: string) {
    const questions = await prisma.question.findMany({
      where: { certificationId, isVerified: true },
      select: { difficulty: true },
      distinct: ['difficulty'],
    });
    return questions.map((q) => q.difficulty).filter(Boolean);
  }

  async findRandomForPractice(certificationId: string, excludeIds: string[], count: number) {
    // 1. Get pool of IDs
    const idSet = await prisma.question.findMany({
      where: {
        certificationId,
        id: { notIn: excludeIds },
        isVerified: true,
      },
      select: { id: true }
    });
    const ids = idSet.map(q => q.id);

    // 2. Global shuffle
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    const selectedIds = ids.slice(0, count);

    // 3. Fetch questions
    const questions = await prisma.question.findMany({
      where: { id: { in: selectedIds } },
    });

    // 4. Structural shuffle
    for (let i = questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [questions[i], questions[j]] = [questions[j], questions[i]];
    }

    return questions;
  }

  async findFiltered(
    certificationId: string,
    filters: { topic?: string | string[]; difficulty?: string | string[]; limit?: number }
  ) {
    const where: any = { certificationId, isVerified: true };

    const normalize = (val: any) => {
      if (!val) return undefined;
      if (Array.isArray(val)) return val;
      if (typeof val === 'object') return Object.values(val);
      return val;
    };

    const topic = normalize(filters.topic);
    if (topic) {
      where.topic = Array.isArray(topic) ? { in: topic } : topic;
    }

    const difficulty = normalize(filters.difficulty);
    if (difficulty) {
      const d = Array.isArray(difficulty) ? difficulty.map(i => String(i).toLowerCase()) : String(difficulty).toLowerCase();
      where.difficulty = Array.isArray(d) ? { in: d } : d;
    }

    const questions = await prisma.question.findMany({
      where,
      take: filters.limit || 50,
      orderBy: { createdAt: 'asc' },
    });

    return questions;
  }

  async countFiltered(
    certificationId: string,
    filters: { topic?: string | string[]; difficulty?: string | string[] }
  ) {
    const where: any = { certificationId, isVerified: true };

    const normalize = (val: any) => {
      if (!val) return undefined;
      if (Array.isArray(val)) return val;
      if (typeof val === 'object') return Object.values(val);
      return val;
    };

    const topic = normalize(filters.topic);
    if (topic) {
      where.topic = Array.isArray(topic) ? { in: topic } : topic;
    }

    const difficulty = normalize(filters.difficulty);
    if (difficulty) {
      const d = Array.isArray(difficulty) ? difficulty.map(i => String(i).toLowerCase()) : String(difficulty).toLowerCase();
      where.difficulty = Array.isArray(d) ? { in: d } : d;
    }

    return prisma.question.count({ where });
  }

  async findByIds(ids: string[]) {
    return prisma.question.findMany({
      where: { id: { in: ids } },
      include: { certification: { select: { name: true } } },
    });
  }

  async createQuestion(data: {
    certificationId: string;
    questionText: string;
    options: Record<string, string>;
    correctAnswer: string;
    difficulty: string;
    topic: string;
    source?: string;
    isVerified?: boolean;
  }) {
    const hash = this.generateHash(data.questionText, data.options);
    return prisma.question.create({
      data: {
        certificationId: data.certificationId,
        questionText: data.questionText,
        questionHash: hash,
        options: data.options,
        correctAnswer: data.correctAnswer,
        difficulty: data.difficulty,
        topic: data.topic,
        source: data.source || 'upload',
        isVerified: data.isVerified ?? false,
      },
    });
  }

  private generateHash(text: string, options: any): string {
    const content = `${text.trim().toLowerCase()}|${JSON.stringify(options)}`;
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  async createMany(questions: Array<{
    certificationId: string;
    questionText: string;
    options: Record<string, string>;
    correctAnswer: string;
    difficulty: string;
    topic: string;
    source: string;
    isVerified?: boolean;
  }>) {
    const dataWithHashes = questions.map(q => ({
      ...q,
      questionHash: this.generateHash(q.questionText, q.options)
    }));
    return prisma.question.createMany({
      data: dataWithHashes,
      skipDuplicates: true, // This is useful since questionHash is unique
    });
  }

  async deleteQuestion(id: string) {
    return prisma.question.delete({ where: { id } });
  }

  async updateQuestion(id: string, data: {
    questionText?: string;
    options?: Record<string, string>;
    correctAnswer?: string;
    difficulty?: string;
    topic?: string;
    isVerified?: boolean;
  }) {
    return prisma.question.update({
      where: { id },
      data,
    });
  }

  async findByTopicForWeakness(topic: string, certificationId?: string, limit: number = 20) {
    const where: Record<string, unknown> = { topic, isVerified: true };
    if (certificationId) where.certificationId = certificationId;

    return prisma.question.findMany({
      where,
      take: limit,
      include: { certification: { select: { name: true } } },
    });
  }

  async findByOffset(certificationId: string, offset: number, filters?: { topic?: string, difficulty?: string }) {
    const where: any = { certificationId, isVerified: true };
    if (filters?.topic) where.topic = filters.topic;
    if (filters?.difficulty) where.difficulty = filters.difficulty;

    return prisma.question.findFirst({
      where,
      skip: offset,
      orderBy: { createdAt: 'asc' },
    });
  }

  async countByCertification(certificationId: string) {
    return prisma.question.count({
      where: { certificationId, isVerified: true },
    });
  }
}
