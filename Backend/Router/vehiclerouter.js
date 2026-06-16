import express from 'express';
import { addVehicle, getAllVehicles, getVehicleById, updateVehicle, deleteVehicle } from '../Controller/vehiclecontroller.js';
import { upload } from '../Middleware/multerMiddleware.js';
import { adminMiddleware } from '../Middleware/adminMiddleware.js';

const router = express.Router();

router.post('/add',adminMiddleware, upload.single('image'), addVehicle);
router.get('/all', getAllVehicles);
router.get('/vehicle/:id',adminMiddleware, getVehicleById);
router.put('/update/:id',adminMiddleware,upload.single('image'), updateVehicle);
router.delete('/delete/:id',adminMiddleware, deleteVehicle);

export default router;
