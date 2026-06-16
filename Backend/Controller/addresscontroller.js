import { AddressHistory } from "../Model/addressmodel.js";

// Create Address History
export const createAddressHistory = async (req, res) => {
    try {
        const addressData = req.body;

        const newAddress = await AddressHistory.create(addressData);

        res.status(201).json({
            success: true,
            message: "Address history created successfully",
            address: newAddress
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get All Address History (optional filtering by userId)
export const getAllAddressHistory = async (req, res) => {
    try {
        const { userId } = req.query;
        const query = userId ? { userId } : {};

        const history = await AddressHistory.find(query).sort({ lastUsedAt: -1 });

        res.status(200).json({
            success: true,
            count: history.length,
            history
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get Address History by ID
export const getAddressHistoryById = async (req, res) => {
    try {
        const { id } = req.params;
        const address = await AddressHistory.findById(id);

        if (!address) {
            return res.status(404).json({ success: false, message: "Address record not found" });
        }

        res.status(200).json({ success: true, address });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update Address History by ID
export const updateAddressHistory = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        const updatedAddress = await AddressHistory.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedAddress) {
            return res.status(404).json({ success: false, message: "Address record not found" });
        }

        res.status(200).json({
            success: true,
            message: "Address record updated successfully",
            address: updatedAddress
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete Address History by ID
export const deleteAddressHistory = async (req, res) => {
    try {
        const { id } = req.params;

        const address = await AddressHistory.findByIdAndDelete(id);

        if (!address) {
            return res.status(404).json({ success: false, message: "Address record not found" });
        }

        res.status(200).json({
            success: true,
            message: "Address record deleted successfully",
            address
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get All Addresses by User ID
export const getAddressByUserId = async (req, res) => {
    try {
        const { userId } = req.params;

        const addresses = await AddressHistory.find({ userId }).sort({ lastUsedAt: -1 });

        res.status(200).json({
            success: true,
            count: addresses.length,
            addresses
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
