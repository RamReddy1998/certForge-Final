const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const c = await prisma.certification.findUnique({ where: { id: "gcp-cdl" } });
  console.log(c ? "EXISTS" : "MISSING");
  const all = await prisma.certification.findMany();
  console.log("All certs:", all.map(x => x.id).join(", "));
}
main().catch(console.error).finally(() => prisma.$disconnect());
