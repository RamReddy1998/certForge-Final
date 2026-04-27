import { PrismaClient, Role } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";
import * as bcrypt from "bcrypt";
import crypto from "crypto";

const prisma = new PrismaClient();

interface SeedQuestion {
  "Sno.": number;
  Question: string;
  Option_A: string;
  Option_B: string;
  Option_C: string;
  Option_D: string;
  Answers: string;
  Topics: string;
  certification_name: string;
}

async function main() {
  console.log("🌱 Starting database seed...");

  // -----------------------------
  // 1️⃣ Create Default Users
  // -----------------------------

  const adminPassword = await bcrypt.hash("admin123", 12);
  const learnerPassword = await bcrypt.hash("learner123", 12);

  const admin = await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      passwordHash: adminPassword,
      role: Role.ADMIN,
    },
  });

  console.log(`✅ Admin user created: ${admin.username}`);

  const learner1 = await prisma.user.upsert({
    where: { username: "learner1" },
    update: {},
    create: {
      username: "learner1",
      passwordHash: learnerPassword,
      role: Role.LEARNER,
    },
  });

  console.log(`✅ Learner user created: ${learner1.username}`);

  const learner2 = await prisma.user.upsert({
    where: { username: "learner2" },
    update: {},
    create: {
      username: "learner2",
      passwordHash: learnerPassword,
      role: Role.LEARNER,
    },
  });

  console.log(`✅ Learner user created: ${learner2.username}`);

  // -----------------------------
  // 2️⃣ Load Questions JSON
  // -----------------------------

  const seedDataPath = path.resolve(__dirname, "seed-data/certifications.json");

  if (!fs.existsSync(seedDataPath)) {
    console.error("❌ Seed data file not found:", seedDataPath);
    return;
  }

  const rawData = fs.readFileSync(seedDataPath, "utf-8");
  const questions: SeedQuestion[] = JSON.parse(rawData);

  console.log(`📚 Loaded ${questions.length} questions from JSON`);

  // -----------------------------
  // 3️⃣ Extract Certifications & Mapping
  // -----------------------------

  const CERT_MAPPING: Record<string, { id: string; name: string }> = {
    "AWS Certified Cloud Practitioner": { id: "aws-clf", name: "AWS Certified Cloud Practitioner" },
    "AWS Certified Solutions Architect – Associate": { id: "aws-saa", name: "AWS Certified Solutions Architect – Associate" },
    "AWS Certified Solutions Architect - Associate": { id: "aws-saa", name: "AWS Certified Solutions Architect – Associate" }, // map hyphen to en-dash
    "AWS Certified Solutions Architect – Professional": { id: "aws-sap", name: "AWS Certified Solutions Architect – Professional" },
    "Microsoft Azure Fundamentals": { id: "az-900", name: "Microsoft Azure Fundamentals" },
    "Microsoft Azure Administrator": { id: "az-104", name: "Microsoft Azure Administrator" },
    "Microsoft Azure Solutions Architect Expert": { id: "az-305", name: "Microsoft Azure Solutions Architect Expert" },
    "Google Cloud Digital Leader": { id: "gcp-cdl", name: "Google Cloud Digital Leader" },
    "Google Cloud Associate Cloud Engineer": { id: "gcp-ace", name: "Google Cloud Associate Cloud Engineer" },
    "Google Cloud Certified Associate Cloud Engineer": { id: "gcp-ace", name: "Google Cloud Associate Cloud Engineer" }, // map legacy name
    "Google Cloud Professional Cloud Architect": { id: "gcp-pca", name: "Google Cloud Professional Cloud Architect" },
    "Google Cloud Certified Professional Cloud Architect": { id: "gcp-pca", name: "Google Cloud Professional Cloud Architect" }, // map legacy name
  };

  const certNamesInJson = new Set<string>();
  for (const q of questions) {
    const name = q.certification_name?.trim();
    if (name) certNamesInJson.add(name);
  }

  const certMap = new Map<string, string>(); // JSON name -> DB ID

  for (const jsonName of certNamesInJson) {
    const mapping = CERT_MAPPING[jsonName];
    
    // Use mapped ID and Name if available, fallback to generation
    const certId = mapping ? mapping.id : crypto.createHash("md5").update(jsonName).digest("hex").slice(0, 12);
    const finalName = mapping ? mapping.name : jsonName;

    const cert = await prisma.certification.upsert({
      where: { id: certId },
      update: { name: finalName },
      create: {
        id: certId,
        name: finalName,
        description: `Certification exam preparation for ${finalName}`,
      },
    });

    certMap.set(jsonName, cert.id);
    console.log(`✅ Certification synced: ${finalName} (${cert.id})`);
  }

  // -----------------------------
  // 4️⃣ Insert Questions
  // -----------------------------

  let seededCount = 0;
  let skippedCount = 0;

  for (const q of questions) {
    const certName = q.certification_name?.trim();

    if (!certName || !certMap.has(certName)) {
      skippedCount++;
      continue;
    }

    const certId = certMap.get(certName)!;

    const questionText = q.Question?.trim();

    if (!questionText) {
      skippedCount++;
      continue;
    }

    // Build options object
    const options = {
      A: (q.Option_A || "").trim(),
      B: (q.Option_B || "").trim(),
      C: (q.Option_C || "").trim(),
      D: (q.Option_D || "").trim(),
    };

    const correctAnswer = (q.Answers || "").trim().toUpperCase();

    const topic = (q.Topics || "").trim();

    // -----------------------------
    // Generate Question Hash
    // -----------------------------

    const questionHash = crypto
      .createHash("sha256")
      .update(questionText)
      .digest("hex");

    // -----------------------------
    // Difficulty Detection
    // -----------------------------

    let difficulty = "medium";

    if (questionText.length > 500) difficulty = "hard";
    else if (questionText.length < 200) difficulty = "easy";

    try {
      await prisma.question.upsert({
        where: { questionHash },

        update: {},

        create: {
          certificationId: certId,
          questionText,
          questionHash,
          options,
          correctAnswer,
          difficulty,
          topic,
          source: "seed",
          isVerified: true,
        },
      });

      seededCount++;
    } catch (error) {
      skippedCount++;
    }
  }

  // -----------------------------
  // 5️⃣ Summary
  // -----------------------------

  console.log("\n📊 Seed Summary");
  console.log("-------------------------");
  console.log(`Questions seeded: ${seededCount}`);
  console.log(`Questions skipped: ${skippedCount}`);
  console.log(`Certifications: ${certMap.size}`);
  console.log(`Users created: 3`);
  console.log("-------------------------");

  console.log("🎉 Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });