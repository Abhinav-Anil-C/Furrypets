import express, { Request, Response } from 'express';
import { requireUser } from './middlewares/auth';
import * as locationService from '../services/locationService';

const router = express.Router();

// Description: Get pet-friendly locations near user
// Endpoint: GET /api/locations
// Request: { latitude: number, longitude: number, type?: string }
// Response: { locations: PetLocation[] }
router.get('/', requireUser(), async (req: Request, res: Response) => {
  try {
    const { latitude, longitude, type } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const lat = parseFloat(latitude as string);
    const lon = parseFloat(longitude as string);

    if (isNaN(lat) || isNaN(lon)) {
      return res.status(400).json({ message: 'Invalid latitude or longitude' });
    }

    const locations = await locationService.getLocations(lat, lon, type as string);

    res.status(200).json({ locations });
  } catch (error: any) {
    console.error(`Error fetching locations: ${error.message}`);
    res.status(500).json({ message: error.message || 'Failed to fetch locations' });
  }
});

export default router;
