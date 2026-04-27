import { CertificationRepository } from '../repositories/certification.repository';
import { QuestionRepository } from '../repositories/question.repository';
import { NotFoundError } from '../utils/errors';

export class CertificationService {
  private certRepo: CertificationRepository;
  private questionRepo: QuestionRepository;

  constructor() {
    this.certRepo = new CertificationRepository();
    this.questionRepo = new QuestionRepository();
  }

  async getAll() {
    const certs = await this.certRepo.findAll();
    return certs.map(cert => ({
      ...cert,
      _count: {
        questions: cert._count.questions,
        unverifiedQuestions: cert.questions ? cert.questions.length : 0
      },
      questions: undefined
    }));
  }

  async getById(id: string) {
    const cert = await this.certRepo.findById(id);
    if (!cert) {
      throw new NotFoundError('Certification not found');
    }
    return {
      ...cert,
      _count: {
        questions: cert._count.questions,
        unverifiedQuestions: cert.questions ? cert.questions.length : 0
      },
      questions: undefined
    };
  }

  async getQuestionCounts() {
    const counts = await this.certRepo.getQuestionCountByCertification();
    return counts.map(c => ({
      ...c,
      _count: {
        questions: c._count.questions,
        unverifiedQuestions: c.questions ? c.questions.length : 0
      },
      questions: undefined
    }));
  }

  async getTopics(id: string) {
    return this.questionRepo.getTopicsByCertification(id);
  }

  async getDifficulties(id: string) {
    return this.questionRepo.getDifficultiesByCertification(id);
  }
}
