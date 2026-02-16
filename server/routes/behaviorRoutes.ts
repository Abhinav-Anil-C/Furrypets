import express, { Request, Response } from 'express';
import { requireUser } from './middlewares/auth';
import axios from 'axios';

const router = express.Router();

// FastAPI ML Server URL
const ML_API = "http://127.0.0.1:8000";

// POST /api/behavior/analyze
router.post('/analyze', requireUser(), async (req: Request, res: Response) => {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({ message: 'Image is required' });
    }

    const response = await axios.post(`${ML_API}/api/behavior/analyze`, { image });

    res.status(200).json(response.data);
  } catch (error: any) {
    console.error("Behavior analyze error:", error.message);
    res.status(500).json({ message: "Failed to analyze behavior" });
  }
});

// GET /api/behavior/history
router.get('/history', requireUser(), async (req: Request, res: Response) => {
  try {
    const response = await axios.get(`${ML_API}/api/behavior/history`);
    res.status(200).json(response.data);
  } catch (error: any) {
    console.error("Behavior history error:", error.message);
    res.status(500).json({ message: "Failed to fetch history" });
  }
});

// POST /api/behavior/save
router.post('/save', requireUser(), async (req: Request, res: Response) => {
  try {
    const response = await axios.post(`${ML_API}/api/behavior/save`, req.body);
    res.status(201).json(response.data);
  } catch (error: any) {
    console.error("Behavior save error:", error.message);
    res.status(500).json({ message: "Failed to save detection" });
  }
});

export default router;
