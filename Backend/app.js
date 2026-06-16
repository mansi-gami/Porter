import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import { dbconnection } from './db/db.js';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import userRouter from './Router/userrouter.js';
import vehicleRouter from './Router/vehiclerouter.js';
import orderRouter from './Router/orderrouter.js';
import addressrouter from './Router/addressrouter.js';
import notificationRouter from './Router/notificationrouter.js';
import referEarnRouter from './Router/referearnrouter.js';
import helpSupportRouter from './Router/helpsupportrouter.js';
import adminRouter from './Router/adminrouter.js';
import driverRouter from './Router/driverrouter.js';
import settingsRouter from './Router/settingsrouter.js';
import analyticsRouter from './Router/analyticsrouter.js';


const app = express();


dotenv.config({path:"./.env"})
 
app.use(cors());
app.use(express.json());
app.use('/upload' , express.static("upload"))
app.use(cookieParser());

// Routes
app.use('/api/v1/user', userRouter);
app.use('/api/v1/vehicle', vehicleRouter);
app.use('/api/v1/order', orderRouter);
app.use('/api/v1/address', addressrouter);
app.use('/api/v1/notification', notificationRouter); 
app.use('/api/v1/refer', referEarnRouter);
app.use('/api/v1/help', helpSupportRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/driver', driverRouter);
app.use('/api/v1/settings', settingsRouter);
app.use('/api/v1/analytics', analyticsRouter);


dbconnection();

app.get("/dbtest", (req, res) => {
  const state = mongoose.connection.readyState;
  // 0 = disconnected
  // 1 = connected
  // 2 = connecting
  // 3 = disconnecting

  if (state === 1) {
    return res.json({
      success: true,
      message: "Database connected successfully",
    });
  } else {
    return res.json({
      success: false,
      message: "Database NOT connected",
      state,
    });
  }
});


app.get('/', (req  ,res , next)=>{
    res.json({
        success:true,
        message:"Welcome to porter Backend"
    })
})


app.listen(process.env.PORT,'0.0.0.0', ()=>{
    console.log(`server is running at port http://localhost:${process.env.PORT}`);
})

