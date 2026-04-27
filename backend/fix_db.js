const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const CERT_MAPPING = {
  "AWS Certified Cloud Practitioner": { id: "aws-clf", name: "AWS Certified Cloud Practitioner" },
  "AWS Certified Solutions Architect – Associate": { id: "aws-saa", name: "AWS Certified Solutions Architect – Associate" },
  "AWS Certified Solutions Architect - Associate": { id: "aws-saa", name: "AWS Certified Solutions Architect – Associate" },
  "AWS Certified Solutions Architect – Professional": { id: "aws-sap", name: "AWS Certified Solutions Architect – Professional" },
  "Microsoft Azure Fundamentals": { id: "az-900", name: "Microsoft Azure Fundamentals" },
  "Microsoft Azure Administrator": { id: "az-104", name: "Microsoft Azure Administrator" },
  "Microsoft Azure Solutions Architect Expert": { id: "az-305", name: "Microsoft Azure Solutions Architect Expert" },
  "Google Cloud Digital Leader": { id: "gcp-cdl", name: "Google Cloud Digital Leader" },
  "Google Cloud Associate Cloud Engineer": { id: "gcp-ace", name: "Google Cloud Associate Cloud Engineer" },
  "Google Cloud Certified Associate Cloud Engineer": { id: "gcp-ace", name: "Google Cloud Associate Cloud Engineer" },
  "Google Cloud Professional Cloud Architect": { id: "gcp-pca", name: "Google Cloud Professional Cloud Architect" },
  "Google Cloud Certified Professional Cloud Architect": { id: "gcp-pca", name: "Google Cloud Professional Cloud Architect" },
};

async function main() {
  for (const key in CERT_MAPPING) {
    const cert = CERT_MAPPING[key];
    await prisma.certification.upsert({
      where: { id: cert.id },
      update: { name: cert.name },
      create: {
        id: cert.id,
        name: cert.name,
        description: `Certification exam preparation for ${cert.name}`,
      },
    });
  }
  console.log("All certifications ensured in DB!");
}

main().catch(console.error).finally(() => prisma.$disconnect());
