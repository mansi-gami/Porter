import mongoose from "mongoose";

const addressHistorySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "User ID is required"]
    },
    fullName: {
        type: String,
        required: [true, "Full name is required"],
        trim: true
    },
    phoneNumber: {
        type: String,
        required: [true, "Phone number is required"],
        trim: true
    },
    addressLine1: {
        type: String,
        required: [true, "Address Line 1 is required"],
        trim: true
    },
    addressLine2: {
        type: String,
        trim: true
    },
    city: {
        type: String,
        required: [true, "City is required"],
        trim: true
    },
    state: {
        type: String,
        required: [true, "State is required"],
        trim: true
    },
    pincode: {
        type: String,
        required: [true, "Pincode is required"],
        trim: true
    },
    country: {
        type: String,
        required: [true, "Country is required"],
        default: "India",
        trim: true
    },
    latitude: {
        type: Number
    },
    longitude: {
        type: Number
    },
    addressType: {
        type: String,
        enum: ["Home", "Work", "Other"],
        default: "Other"
    },
    label: {
        type: String,
        trim: true
    },
    isDefault: {
        type: Boolean,
        default: false
    },
    lastUsedAt: {
        type: Date,
        default: Date.now
    },
    usageCount: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

export const AddressHistory = mongoose.model("AddressHistory", addressHistorySchema);
