import express from 'express';
import {
  createReferralCode,
  verifyReferralCode,
  getReferralById,
  getReferralByUserId,
  getAllReferrals,
  updateReferral,
  deleteReferral
} from '../Controller/referearncontroller.js';
import { adminMiddleware } from '../Middleware/adminMiddleware.js';

const router = express.Router();

router.post('/create', createReferralCode);
router.post('/verify', verifyReferralCode);
router.get('/all',adminMiddleware, getAllReferrals);
router.get('/refer/:id', getReferralById);
router.get('/user/:userId', getReferralByUserId);
router.put('/update/:id', updateReferral);
router.delete('/delete/:id', deleteReferral);

export default router;
