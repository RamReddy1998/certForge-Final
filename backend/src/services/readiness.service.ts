import { MockTestRepository } from '../repositories/mocktest.repository';
import { ActivityRepository } from '../repositories/activity.repository';
import { ReadinessRepository } from '../repositories/readiness.repository';
import { ReadinessScoreData } from '../types';
import logger from '../config/logger';
import prisma from '../config/prisma';

import { getAiProvider } from './ai/ai.factory';
import { CertificationRepository } from '../repositories/certification.repository';

export class ReadinessService {
  private mockTestRepo: MockTestRepository;
  private activityRepo: ActivityRepository;
  private readinessRepo: ReadinessRepository;
  private certificationRepo: CertificationRepository;

  constructor() {
    this.mockTestRepo = new MockTestRepository();
    this.activityRepo = new ActivityRepository();
    this.readinessRepo = new ReadinessRepository();
    this.certificationRepo = new CertificationRepository();
  }

  async calculateReadiness(userId: string, certificationId?: string): Promise<ReadinessScoreData> {
    if (certificationId) {
      // Lazily create certification if it doesn't exist
      await this.certificationRepo.findById(certificationId);
    }
    
    const mockScores = await this.mockTestRepo.getUserMockTestScores(userId, certificationId);
    const avgScoreRaw = this.calculateAvgScore(mockScores);

    const accuracyData = await this.activityRepo.getTopicAccuracy(userId, certificationId);
    let topicMastery: number | null = null;
    let timeEfficiency: number | null = null;
    if (accuracyData.length > 0) {
      topicMastery = this.calculateTopicMastery(accuracyData);
      timeEfficiency = this.calculateTimeEfficiency(accuracyData);
    }

    // 1. Fetch Case Study Data
    const caseStudies = await prisma.caseStudyAttempt.findMany({
      where: certificationId ? { userId, certificationId } : { userId }
    });
    let caseStudyScore: number | null = null;
    if (caseStudies.length > 0) {
      caseStudyScore = caseStudies.reduce((acc, c) => acc + c.score, 0) / caseStudies.length;
    }

    // 2. Fetch Curriculum Progress (Domain tree / Mappings)
    const profile = await prisma.userProfile.findUnique({ where: { userId } });
    let completedTopicsCount = 0;
    if (profile && profile.journeyState) {
      const state = profile.journeyState as any;
      if (certificationId && state.allProgress && state.allProgress[certificationId]) {
         completedTopicsCount = Object.keys(state.allProgress[certificationId]).length;
      }
    }

    // 3. Dynamic Re-Weighing Algorithm
    // Default max allocations if all features are active:
    // Mock Exams: 50 | Case Studies: 20 | Smart Practice (Mastery): 20 | Curriculum (Domains/Mappings): 10
    const weightMock = 50; 
    const weightCaseStudy = 20;
    const weightPractice = 20;
    const weightCurriculum = 10;

    let totalActiveWeight = 0;
    if (avgScoreRaw > 0 || mockScores.length > 0) totalActiveWeight += weightMock;
    if (caseStudyScore !== null) totalActiveWeight += weightCaseStudy;
    if (topicMastery !== null) totalActiveWeight += weightPractice;
    if (completedTopicsCount > 0) totalActiveWeight += weightCurriculum;

    let finalScore = 0;
    
    if (totalActiveWeight === 0) {
      finalScore = 0;
    } else {
      const multiplier = 100 / totalActiveWeight; // Scales available metrics up to 100%
      let total = 0;
      
      if (avgScoreRaw > 0 || mockScores.length > 0) {
        total += avgScoreRaw * ((weightMock * multiplier) / 100);
      }
      
      if (caseStudyScore !== null) {
        // Case study score is out of 100
        const csPercentage = Math.min(100, Math.max(0, caseStudyScore));
        total += csPercentage * ((weightCaseStudy * multiplier) / 100);
      }
      
      if (topicMastery !== null) {
        total += topicMastery * ((weightPractice * multiplier) / 100);
      }
      
      if (completedTopicsCount > 0) {
        // Assume 5 points per completed mapping/domain node maxes at 100%
        const curriculumPercentage = Math.min(100, completedTopicsCount * 5);
        total += curriculumPercentage * ((weightCurriculum * multiplier) / 100);
      }
      finalScore = total;
    }

    let passedMocksCount = 0;
    mockScores.forEach(m => {
       const testLen = m._count?.attempts > 0 ? m._count.attempts : 30;
       const percentage = Math.min(100, Math.max(0, (m.totalScore / testLen) * 100));
       if (percentage >= 80) passedMocksCount++;
    });

    let status = 'not_ready';
    if (finalScore >= 80 && passedMocksCount >= 3) {
      status = 'exam_ready';
    } else if (finalScore >= 80 && passedMocksCount < 3) {
      status = 'almost_ready';
    } else if (finalScore >= 60) {
      status = 'almost_ready';
    } else if (finalScore >= 40) {
      status = 'needs_improvement';
    }

    const clampedScore = Math.max(0, Math.min(100, Math.round(finalScore)));

    // Calculate growth trend from mock history
    const mockHistory = await this.mockTestRepo.getUserMockTestScores(userId, certificationId);
    const trendGrowth = this.calculateTrendGrowth(mockHistory);

    // Persist
    const todayKey = new Date().toISOString().slice(0, 10);
    const latest = await this.readinessRepo.getLatest(userId, certificationId);

    if (latest && latest.calculatedAt.toISOString().slice(0, 10) === todayKey) {
      // update latest if changed or just skip
      await this.readinessRepo.update(latest.id, clampedScore, status);
    } else {
      await this.readinessRepo.create(userId, clampedScore, status, certificationId);
    }

    // Generate AI Recommendations if score is low or there are weak areas
    let recommendations = 'Keep practicing to improve your score.';
    const weakAreas = accuracyData
      .filter(t => t.accuracy < 70)
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 3);

    if (weakAreas.length > 0 && certificationId) {
      try {
        const cert = await this.certificationRepo.findById(certificationId);
        const aiProvider = getAiProvider();
        const recommendationPrompt = `You are a certification prep assistant. A student is preparing for the ${cert?.name} certification.
        Their weak areas based on practice data are: ${weakAreas.map(w => `${w.topic} (${w.accuracy}% accuracy)`).join(', ')}.
        Overall readiness score: ${clampedScore}%.
        Provide 3 specific, actionable recommendations for improvement. 
        Focus on these specific domains and suggest what technical concepts to look into.
        Include a note that they can watch deep-dive lessons on the courses portal.
        Format: Return a single concise string.`;
        
        // Use generateHint logic to execute call or specialized method
        const model = (aiProvider as any).genAI ? (aiProvider as any).genAI.getGenerativeModel({ model: (aiProvider as any).model }) : null;
        if (model) {
          const result = await model.generateContent(recommendationPrompt);
          recommendations = result.response.text();
        }
      } catch (e) {
        logger.warn('Failed to generate AI recommendations', { error: e });
      }
    }

    return {
      avgScore: Math.round(avgScoreRaw),
      trendGrowth: Math.round(trendGrowth),
      topicMastery: topicMastery !== null ? Math.round(topicMastery) : 0,
      timeEfficiency: timeEfficiency !== null ? Math.round(timeEfficiency) : 0,
      finalScore: clampedScore,
      status,
      recommendations,
      topicAccuracy: accuracyData,
    };
  }

  async getLatest(userId: string, certificationId?: string) {
    return this.readinessRepo.getLatest(userId, certificationId);
  }

  async getHistory(userId: string, certificationId?: string) {
    return this.readinessRepo.getHistory(userId, 20, certificationId);
  }

  private calculateAvgScore(
    mockScores: Array<{ totalScore: number; completedAt: Date | null; startedAt: Date; _count?: { attempts: number } }>
  ): number {
    if (mockScores.length === 0) return 0;

    const totalPercentages = mockScores.map((s) => {
      // Scale based on actual test length (defaulting to 30 as a safe fallback)
      const testLength = s._count?.attempts && s._count.attempts > 0 ? s._count.attempts : 30;
      return Math.min(100, Math.max(0, (s.totalScore / testLength) * 100));
    });

    return totalPercentages.reduce((sum, p) => sum + p, 0) / totalPercentages.length;
  }

  private calculateTrendGrowth(
    mockScores: Array<{ totalScore: number; completedAt: Date | null }>
  ): number {
    if (mockScores.length < 2) return 50; // Neutral if not enough data

    const recent = mockScores.slice(-5);
    if (recent.length < 2) return 50;

    const firstHalf = recent.slice(0, Math.floor(recent.length / 2));
    const secondHalf = recent.slice(Math.floor(recent.length / 2));

    const avgFirst = firstHalf.reduce((s, m) => s + m.totalScore, 0) / firstHalf.length;
    const avgSecond = secondHalf.reduce((s, m) => s + m.totalScore, 0) / secondHalf.length;

    if (avgFirst === 0) return avgSecond > 0 ? 75 : 50;

    const growth = ((avgSecond - avgFirst) / avgFirst) * 100;
    // Normalize growth to 0-100 scale
    return Math.max(0, Math.min(100, 50 + growth));
  }

  private calculateTopicMastery(
    topicAccuracy: Array<{ topic: string; accuracy: number; total: number }>
  ): number {
    if (topicAccuracy.length === 0) return 0;

    // Weighted by number of questions attempted in each topic
    const totalAttempts = topicAccuracy.reduce((sum, t) => sum + t.total, 0);
    if (totalAttempts === 0) return 0;

    const weightedScore = topicAccuracy.reduce((sum, t) => {
      return sum + (t.accuracy * t.total) / totalAttempts;
    }, 0);

    return weightedScore;
  }

  private calculateTimeEfficiency(
    topicAccuracy: Array<{ topic: string; avgTime: number; accuracy: number }>
  ): number {
    if (topicAccuracy.length === 0) return 50;

    // Ideal time per question: 60-90 seconds
    const IDEAL_TIME = 75;
    const MAX_TIME = 180;

    const efficiencies = topicAccuracy.map((t) => {
      if (t.avgTime <= IDEAL_TIME) return 100;
      if (t.avgTime >= MAX_TIME) return 30;
      // Linear scale between ideal and max
      return Math.round(100 - ((t.avgTime - IDEAL_TIME) / (MAX_TIME - IDEAL_TIME)) * 70);
    });

    return efficiencies.reduce((sum, e) => sum + e, 0) / efficiencies.length;
  }

  private getStatus(score: number): string {
    if (score >= 80) return 'exam_ready';
    if (score >= 60) return 'almost_ready';
    if (score >= 40) return 'needs_improvement';
    return 'not_ready';
  }
}
