import express from 'express';
import { getDashboardAnalytics, getRevenueAnalytics, getDailyBookings } from '../Controller/analyticscontroller.js';
import { adminMiddleware } from '../Middleware/adminMiddleware.js';

const router = express.Router();

router.get('/dashboard', adminMiddleware, getDashboardAnalytics);
router.get('/revenue', adminMiddleware, getRevenueAnalytics);
router.get('/bookings', adminMiddleware, getDailyBookings);

export default router;
