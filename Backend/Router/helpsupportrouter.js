import express from 'express';
import {
  createHelpSupport,
  getAllHelpSupport,
  getHelpSupportById,
  updateHelpSupport,
  deleteHelpSupport,
  replyHelpSupport,
  deleteAllHelpSupport
} from '../Controller/helpsupportcontroller.js';
import { adminMiddleware, userMiddleware } from '../Middleware/adminMiddleware.js';

const router = express.Router();

router.post('/create', userMiddleware, createHelpSupport);
router.get('/all', userMiddleware, getAllHelpSupport);
router.get('/help/:id', userMiddleware, getHelpSupportById);
router.put('/update/:id', userMiddleware, updateHelpSupport);
router.put('/admin/reply/:id', replyHelpSupport);
router.delete('/delete/:id', userMiddleware, deleteHelpSupport);
router.delete('/admin/deleteall', adminMiddleware, deleteAllHelpSupport);

export default router;
