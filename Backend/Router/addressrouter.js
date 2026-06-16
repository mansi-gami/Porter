import express from "express";
import {
    createAddressHistory,
    getAllAddressHistory,
    getAddressHistoryById,
    updateAddressHistory,
    deleteAddressHistory,
    getAddressByUserId
} from "../Controller/addresscontroller.js";

const router = express.Router();

// All address history routes are now PUBLIC for testing
router.post("/add", createAddressHistory);
router.get("/all", getAllAddressHistory);
router.get("/add/:id", getAddressHistoryById);
router.get("/user/:userId", getAddressByUserId);
router.put("/update/:id", updateAddressHistory);
router.delete("/delete/:id", deleteAddressHistory);

export default router;
