import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import prisma from '../config/prisma';
import { sendSuccess } from '../utils/response';

export class JourneyController {
  static async syncState(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { journeyState } = req.body;

      const profile = await prisma.userProfile.upsert({
        where: { userId },
        update: { journeyState },
        create: { userId, journeyState }
      });

      sendSuccess(res, profile.journeyState, 'Journey synced successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getState(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const profile = await prisma.userProfile.findUnique({
        where: { userId }
      });

      sendSuccess(res, profile ? profile.journeyState : null, 'Journey retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}
