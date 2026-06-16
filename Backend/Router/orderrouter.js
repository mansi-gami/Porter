import express from 'express';
import { createOrder, getAllOrders, getOrderById, updateOrderStatus, deleteOrder, confirmOrder, getAdminEarning, getDriverEarning, assignRide } from '../Controller/ordercontroller.js';
import { adminMiddleware } from '../Middleware/adminMiddleware.js';

const router = express.Router();

router.post('/create', createOrder);
router.post('/confirm', confirmOrder);
router.get('/all',adminMiddleware, getAllOrders);
router.get('/order/:id', getOrderById);
router.put('/update/:id', updateOrderStatus);
router.delete('/delete/:id', deleteOrder);
router.get("/adminearning",adminMiddleware, getAdminEarning);
router.get("/driverearning/:id", getDriverEarning);
router.put("/assing", assignRide);


export default router;
