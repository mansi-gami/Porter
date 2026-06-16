import express from 'express';
import {
  sendNotification,
  sendNotificationToAll,
  getAllNotifications,
  getNotificationsByUser,
  markAsRead,
  deleteNotification,
  deleteAllNotificationsByUser,
  deleteAllNotifications,
  sendNotificationToDriver,
  sendNotificationToAllDrivers,
  getNotificationsByDriver
} from '../Controller/notificationcontroller.js';
import { adminMiddleware } from '../Middleware/adminMiddleware.js';

const router = express.Router();

router.get('/user/:userId', getNotificationsByUser);
router.put('/read/:id', markAsRead);
router.delete('/delete/:id', deleteNotification);
router.delete('/deleteall/:userId', deleteAllNotificationsByUser);
router.get('/driver/:driverId', getNotificationsByDriver);

// Driver Notifications
router.post('/senddriver',adminMiddleware, sendNotificationToDriver);
router.post('/sendalldrivers',adminMiddleware, sendNotificationToAllDrivers);
router.delete('/deleteall',adminMiddleware, deleteAllNotifications);
router.post('/send',adminMiddleware, sendNotification);
router.post('/sendall',adminMiddleware, sendNotificationToAll);
router.get('/all',adminMiddleware, getAllNotifications);

export default router;
