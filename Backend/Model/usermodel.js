import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    
  },
 email: {
  type: String,
  unique: true,
  sparse: true
},

  phone: {
    type: String,
   
  },
  password: {
    type: String,
    
  },
  image: {
    type: String
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  otp: {
    type: String
  },
  otpExpiry: {
    type: Date
  },
  address: {
    type: String
  }
}, {
  timestamps: true
});

export default mongoose.model('User', userSchema);