import User, { IUser } from '../models/User';
import mongoose from 'mongoose';

export const getProfile = async (userId: string): Promise<any> => {
  console.log(`Fetching profile for user: ${userId}`);
  const user = await User.findById(new mongoose.Types.ObjectId(userId));

  if (!user) {
    throw new Error('User not found');
  }

  return {
    _id: user._id,
    name: user.name || '',
    email: user.email,
    location: user.location || '',
    photo: user.photo || '',
    memberSince: user.createdAt,
  };
};

export const updateProfile = async (userId: string, profileData: { name?: string; location?: string; photo?: string }): Promise<any> => {
  console.log(`Updating profile for user: ${userId}`);

  const updateFields: any = {};
  if (profileData.name !== undefined) updateFields.name = profileData.name;
  if (profileData.location !== undefined) updateFields.location = profileData.location;
  if (profileData.photo !== undefined) updateFields.photo = profileData.photo;

  const user = await User.findByIdAndUpdate(
    new mongoose.Types.ObjectId(userId),
    { $set: updateFields },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new Error('User not found');
  }

  console.log(`Profile updated successfully for user: ${userId}`);

  return {
    _id: user._id,
    name: user.name || '',
    email: user.email,
    location: user.location || '',
    photo: user.photo || '',
    memberSince: user.createdAt,
  };
};
