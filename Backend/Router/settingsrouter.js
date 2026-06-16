import express from 'express';
import { getSettings, updateSettings } from '../Controller/settingscontroller.js';
import { adminMiddleware } from '../Middleware/adminMiddleware.js';

const router = express.Router();

router.get('/get',adminMiddleware, getSettings);
router.put('/update', adminMiddleware,updateSettings);

export default router;
