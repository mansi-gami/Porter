import Vehicle from '../Model/vehiclemodel.js';

// Add Vehicle
export const addVehicle = async (req, res) => {
  try {
    console.log("BODY:", req.body);
    console.log("FILE:", req.file);

    const { name, baseFare, perKmRate, capacity, maxWeight } = req.body;

    if (!name || !baseFare || !perKmRate) {
      return res
        .status(400)
        .json({ message: "Name, baseFare and perKmRate are required" });
    }

    const image = req.file ? req.file.filename : null;

    const vehicle = new Vehicle({
      name,
      baseFare,
      perKmRate,
      capacity,
      maxWeight,
      image:`http://192.168.29.245:4000/upload/${req.file.filename}`,
    });

    await vehicle.save();

    res.status(201).json({
      message: "Vehicle added successfully",
      vehicle,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// Get All Vehicles
export const getAllVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ isActive: true });

    res.status(200).json({
      message: 'Vehicles fetched successfully',
      count: vehicles.length,
      vehicles
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get Vehicle By ID
export const getVehicleById = async (req, res) => {
  try {
    const { id } = req.params;

    const vehicle = await Vehicle.findById(id);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    res.status(200).json({
      message: 'Vehicle fetched successfully',
      vehicle
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update Vehicle
export const updateVehicle = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, baseFare, perKmRate, capacity, maxWeight } = req.body;

    const vehicle = await Vehicle.findById(id);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (name) vehicle.name = name;
    if (baseFare) vehicle.baseFare = baseFare;
    if (perKmRate) vehicle.perKmRate = perKmRate;
    if (capacity) vehicle.capacity = capacity;
    if (maxWeight) vehicle.maxWeight = maxWeight;

    await vehicle.save();

    res.status(200).json({
      message: 'Vehicle updated successfully',
      vehicle
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete Vehicle
export const deleteVehicle = async (req, res) => {
  try {
    const { id } = req.params;

    const vehicle = await Vehicle.findByIdAndDelete(id);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    res.status(200).json({ message: 'Vehicle deleted successfully' , vehicle });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
