import express, { Request, Response } from 'express';
import { requireUser } from './middlewares/auth';
import * as profileService from '../services/profileService';

const router = express.Router();

// Description: Get user profile
// Endpoint: GET /api/profile
// Request: {}
// Response: { profile: UserProfile }
router.get('/', requireUser(), async (req: Request, res: Response) => {
  try {
    const userId = req.user!._id.toString();
    const profile = await profileService.getProfile(userId);
    res.status(200).json({ profile });
  } catch (error: any) {
    console.error(`Error fetching profile: ${error.message}`);
    res.status(500).json({ message: error.message || 'Failed to fetch profile' });
  }
});

// Description: Update user profile
// Endpoint: PUT /api/profile
// Request: { profile: UpdateProfileData }
// Response: { profile: UserProfile, message: string }
router.put('/', requireUser(), async (req: Request, res: Response) => {
  try {
    const userId = req.user!._id.toString();
    const profileData = req.body;

    const profile = await profileService.updateProfile(userId, profileData);

    res.status(200).json({ profile, message: 'Profile updated successfully!' });
  } catch (error: any) {
    console.error(`Error updating profile: ${error.message}`);
    res.status(500).json({ message: error.message || 'Failed to update profile' });
  }
});

export default router;
