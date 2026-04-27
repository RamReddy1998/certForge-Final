import prisma from '../config/prisma';

const CERT_MAPPING: Record<string, { id: string; name: string }> = {
  "aws-clf": { id: "aws-clf", name: "AWS Certified Cloud Practitioner" },
  "aws-saa": { id: "aws-saa", name: "AWS Certified Solutions Architect – Associate" },
  "aws-sap": { id: "aws-sap", name: "AWS Certified Solutions Architect – Professional" },
  "az-900": { id: "az-900", name: "Microsoft Azure Fundamentals" },
  "az-104": { id: "az-104", name: "Microsoft Azure Administrator" },
  "az-305": { id: "az-305", name: "Microsoft Azure Solutions Architect Expert" },
  "gcp-cdl": { id: "gcp-cdl", name: "Google Cloud Digital Leader" },
  "gcp-ace": { id: "gcp-ace", name: "Google Cloud Associate Cloud Engineer" },
  "gcp-pca": { id: "gcp-pca", name: "Google Cloud Professional Cloud Architect" },
};
export class CertificationRepository {
  async findAll() {
    return prisma.certification.findMany({
      include: {
        _count: { select: { questions: true } },
        questions: {
          where: { isVerified: false },
          select: { id: true }
        }
      },
      orderBy: { name: 'asc' },
    });
  }

  async updateExamDate(id: string, examDate: Date | null) {
    return prisma.certification.update({
      where: { id },
      data: { examDate },
    });
  }

  async findById(id: string) {
    let cert = await prisma.certification.findUnique({
      where: { id },
      include: {
        _count: { select: { questions: true } },
        questions: {
          where: { isVerified: false },
          select: { id: true }
        }
      },
    });

    if (!cert && CERT_MAPPING[id]) {
      const mapping = CERT_MAPPING[id];
      cert = await prisma.certification.create({
        data: {
          id: mapping.id,
          name: mapping.name,
          description: `Certification exam preparation for ${mapping.name}`,
        },
        include: {
          _count: { select: { questions: true } },
          questions: {
            where: { isVerified: false },
            select: { id: true }
          }
        },
      });
    }
    
    return cert;
  }

  async findByName(name: string) {
    return prisma.certification.findUnique({ where: { name } });
  }

  async create(name: string, description: string, adminId?: string, examDate?: Date) {
    return prisma.certification.create({
      data: { name, description, adminId: adminId || null, examDate: examDate || null },
    });
  }

  async update(id: string, data: { name?: string; description?: string; examDate?: Date | null }) {
    return prisma.certification.update({
      where: { id },
      data,
    });
  }

  async getQuestionCountByCertification() {
    return prisma.certification.findMany({
      select: {
        id: true,
        name: true,
        _count: { select: { questions: true } },
        questions: {
          where: { isVerified: false },
          select: { id: true }
        }
      },
    });
  }

  async delete(id: string) {
    return prisma.certification.delete({
      where: { id },
    });
  }
}
