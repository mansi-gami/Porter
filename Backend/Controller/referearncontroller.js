import ReferEarn from '../Model/referearnmodel.js';
import User from '../Model/usermodel.js';
import Notification from '../Model/notificationmodel.js';

// Generate unique referral code
const generateReferralCode = () => {
  return 'REF' + Math.random().toString(36).substring(2, 8).toUpperCase();
};

// Create Referral Code
export const createReferralCode = async (req, res) => {
  try {
    const { referrerId } = req.body;

    if (!referrerId) {
      return res.status(400).json({ message: 'referrerId is required' });
    }

    const user = await User.findById(referrerId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const existingRefer = await ReferEarn.findOne({ referrerId });
    if (existingRefer) {
      return res.status(400).json({ message: 'Referral code already exists for this user' });
    }

    const referralCode = generateReferralCode();

    const referEarn = new ReferEarn({
      referrerId,
      referralCode
    });

    await referEarn.save();

    res.status(201).json({
      message: 'Referral code created successfully',
      referEarn
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Verify and Apply Referral Code
export const verifyReferralCode = async (req, res) => {
  try {
    const { referralCode, userId } = req.body;

    if (!referralCode || !userId) {
      return res.status(400).json({ message: 'referralCode and userId are required' });
    }

    const referEarn = await ReferEarn.findOne({ referralCode });
    if (!referEarn) {
      return res.status(404).json({ message: 'Invalid referral code' });
    }

    if (referEarn.referrerId.toString() === userId) {
      return res.status(400).json({ message: 'Cannot use your own referral code' });
    }

    const alreadyReferred = referEarn.referredUsers.some(
      ref => ref.userId.toString() === userId
    );
    if (alreadyReferred) {
      return res.status(400).json({ message: 'Referral code already used' });
    }

    const user = await User.findById(userId);
    const referrer = await User.findById(referEarn.referrerId);

    referEarn.referredUsers.push({
      userId,
      isVerified: true,
      earnedAmount: 50
    });
    referEarn.totalReferrals += 1;
    referEarn.totalEarnings += 50;

    await referEarn.save();

    const populatedReferEarn = await ReferEarn.findById(referEarn._id)
      .populate('referrerId', 'name email phone')
      .populate('referredUsers.userId', 'name email phone');

    // Create notification for admin
    await Notification.create({
      title: 'New Referral Used',
      message: `${user.name} used referral code ${referralCode} refrred By ${referrer.name} successfully`,
      type: 'system'
    });

    res.status(200).json({
      message: 'Referral code verified successfully',
      referEarn: populatedReferEarn
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get Referral By ID
export const getReferralById = async (req, res) => {
  try {
    const { id } = req.params;

    const referEarn = await ReferEarn.findById(id)
      .populate('referrerId', 'name email phone')
      .populate('referredUsers.userId', 'name email phone');

    if (!referEarn) {
      return res.status(404).json({ message: 'Referral not found' });
    }

    res.status(200).json({
      message: 'Referral fetched successfully',
      referEarn
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get Referral By User ID
export const getReferralByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    const referEarn = await ReferEarn.findOne({ referrerId: userId })
      .populate('referrerId', 'name email phone')
      .populate('referredUsers.userId', 'name email phone');

    if (!referEarn) {
      return res.status(404).json({ message: 'No referral found for this user' });
    }

    res.status(200).json({
      message: 'Referral fetched successfully',
      referEarn
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get All Referrals
export const getAllReferrals = async (req, res) => {
  try {
    const referrals = await ReferEarn.find()
      .populate('referrerId', 'name email phone')
      .populate('referredUsers.userId', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: 'Referrals fetched successfully',
      count: referrals.length,
      referrals
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update Referral
export const updateReferral = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const referEarn = await ReferEarn.findById(id);
    if (!referEarn) {
      return res.status(404).json({ message: 'Referral not found' });
    }

    if (isActive !== undefined) referEarn.isActive = isActive;

    await referEarn.save();

    res.status(200).json({
      message: 'Referral updated successfully',
      referEarn
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete Referral
export const deleteReferral = async (req, res) => {
  try {
    const { id } = req.params;

    const referEarn = await ReferEarn.findByIdAndDelete(id);
    if (!referEarn) {
      return res.status(404).json({ message: 'Referral not found' });
    }

    res.status(200).json({ message: 'Referral deleted successfully' , referEarn });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
