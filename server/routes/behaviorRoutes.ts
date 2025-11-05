import express, { Request, Response } from 'express';
import { requireUser } from './middlewares/auth';
import * as behaviorService from '../services/behaviorService';

const router = express.Router();

// Description: Analyze dog behavior from image
// Endpoint: POST /api/behavior/analyze
// Request: { image: string (base64) }
// Response: { result: BehaviorAnalysisResult }
router.post('/analyze', requireUser(), async (req: Request, res: Response) => {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({ message: 'Image is required' });
    }

    const result = await behaviorService.analyzeBehaviorFromImage(image);

    res.status(200).json({ result });
  } catch (error: any) {
    console.error(`Error analyzing behavior: ${error.message}`);
    res.status(500).json({ message: error.message || 'Failed to analyze behavior' });
  }
});

// Description: Get behavior detection history
// Endpoint: GET /api/behavior/history
// Request: {}
// Response: { detections: BehaviorDetection[] }
router.get('/history', requireUser(), async (req: Request, res: Response) => {
  try {
    const userId = req.user!._id.toString();
    const detections = await behaviorService.getBehaviorHistory(userId);
    res.status(200).json({ detections });
  } catch (error: any) {
    console.error(`Error fetching behavior history: ${error.message}`);
    res.status(500).json({ message: error.message || 'Failed to fetch behavior history' });
  }
});

// Description: Save behavior detection to history
// Endpoint: POST /api/behavior/save
// Request: { image: string, behavior: string, confidence: number, description: string }
// Response: { detection: BehaviorDetection, message: string }
router.post('/save', requireUser(), async (req: Request, res: Response) => {
  try {
    const userId = req.user!._id.toString();
    const { image, behavior, confidence, description } = req.body;

    if (!image || !behavior || confidence === undefined || !description) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const detection = await behaviorService.saveBehaviorDetection(
      userId,
      image,
      behavior,
      confidence,
      description
    );

    res.status(201).json({ detection, message: 'Detection saved to history!' });
  } catch (error: any) {
    console.error(`Error saving behavior detection: ${error.message}`);
    res.status(500).json({ message: error.message || 'Failed to save behavior detection' });
  }
});

export default router;
