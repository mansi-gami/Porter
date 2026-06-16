import express from 'express';
import { adminLogin, verifyToken, createAdmin, updateAdmin, getAdminProfile, adminLogout } from '../Controller/admincontroller.js';
import { adminMiddleware } from '../Middleware/adminMiddleware.js';
import { upload } from '../Middleware/multerMiddleware.js';

const router = express.Router();

router.post('/login', adminLogin);
router.post('/verify', verifyToken);
router.post('/Register', upload.single('image'), createAdmin);
router.put('/update/:id',adminMiddleware , upload.single('image'), updateAdmin);
router.get('/profile/:id',adminMiddleware, getAdminProfile);
router.post('/logout', adminMiddleware ,adminLogout);

export default router;
