import express from 'express';
import { registerUser, sendOTP, verifyOTP, updateUser, deleteUser, getAllUsers, getUserById, getUserProfile, getUserRideHistory } from '../Controller/usercontroller.js';
import { authMiddleware } from '../Middleware/authMiddleware.js'; //user Middleware
import { upload } from '../Middleware/multerMiddleware.js';
import { adminMiddleware } from '../Middleware/adminMiddleware.js';

const router = express.Router();

// User Routes
router.post('/register', upload.single('image'), registerUser);
router.post('/sendotp', sendOTP);
router.post('/verifyotp', verifyOTP);
router.get('/all',adminMiddleware, getAllUsers);
router.get('/user/:id', getUserById);
router.get('/profile/:id' , getUserProfile);
router.get('/rides/:id' , getUserRideHistory);
router.put('/update/:id', upload.single('image'), updateUser);
router.delete('/delete/:id', deleteUser);

export default router;