import express from 'express';
import {
  sendDriverOTP,
  verifyDriverOTP,
  registerDriver,
  getDriverProfile,
  getDriverRideHistory,
  acceptRide,
  rejectRide,
  getAllDrivers,
  verifyDriverByAdmin,
  updateDriver
} from '../Controller/drivercontroller.js';
import { authMiddleware } from '../Middleware/authMiddleware.js';
import { adminMiddleware } from '../Middleware/adminMiddleware.js';
import { upload } from '../Middleware/multerMiddleware.js';

const router = express.Router();

// Driver Authentication
router.post('/sendotp', sendDriverOTP);
router.post('/verifyotp', verifyDriverOTP);
router.post('/register', upload.fields([
  { name: 'licence', maxCount: 1 },
  { name: 'rcBook', maxCount: 1 },
  { name: 'adharCard', maxCount: 1 },
  { name: 'profileImage', maxCount: 1 },
  { name: 'puc', maxCount: 1 }

]), registerDriver);

// Driver Profile & Rides
router.get('/profile/:id', getDriverProfile);
router.get('/rides/:id', getDriverRideHistory);
router.put('/update/:id', updateDriver);

// Ride Management
router.post('/accept', acceptRide);
router.post('/rejectride', rejectRide);

// Admin Routes
router.get('/all',adminMiddleware, getAllDrivers);
router.put('/verify/:id',adminMiddleware, verifyDriverByAdmin);

export default router;
