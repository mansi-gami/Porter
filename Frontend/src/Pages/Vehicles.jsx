import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
    Truck,
    Bike,
    MoreVertical,
    Plus,
    Package,
    IndianRupee,
    Weight,
    Users,
    Settings,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Clock,
    Trash2,
    Edit2
} from 'lucide-react';
import AddVehicle from '../Forms/AddVehicle';
import DeleteVehicle from '../deletedata/DeleteVehicle';
import EditVehicle from '../EditForm/EditVehicle';

const VehicleCard = ({ v, onDelete, onEdit }) => {
    const [imageError, setImageError] = useState(false);

    const getVehicleIcon = (name) => {
        const lowerName = name?.toLowerCase() || '';
        if (lowerName.includes('bike') || lowerName.includes('motorcycle')) return <Bike className="w-6 h-6 dark:text-gray-300" />;
        return <Truck className="w-6 h-6 dark:text-gray-300" />;
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-[2rem] border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden flex flex-col group">
            {/* Header / Image Area */}
            <div className="relative h-40 bg-gray-50 dark:bg-gray-900 flex items-center justify-center overflow-hidden font-bold">
                {v.image && !imageError ? (
                    <img
                        src={v.image.startsWith('http') ? v.image : `http://192.168.29.245:4000/upload/${v.image}`}
                        alt={v.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <div className="text-gray-300 dark:text-gray-700">
                        <Truck className="w-20 h-20 opacity-20" />
                    </div>
                )}
                <div className="absolute top-5 right-5 group-hover:opacity-100 opacity-0 transition-opacity">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(v);
                        }}
                        className="p-3 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm text-red-500 rounded-[1rem] shadow-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-all active:scale-95"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
                <div className={`absolute top-5 left-5 px-3.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.15em] flex items-center gap-2 shadow-lg backdrop-blur-md ${v.isActive ? 'bg-green-500/90 text-white' : 'bg-gray-500/90 text-white'
                    }`}>
                    {v.isActive ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {v.isActive ? 'Active Fleet' : 'Inactive'}
                </div>
            </div>

            {/* Info Area */}
            <div className="p-6 space-y-4 flex-1">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-xl font-black text-gray-800 dark:text-gray-100 uppercase tracking-tight italic">{v.name}</h3>
                        <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.2em] mt-1">FLEET ID: {v._id.slice(-6).toUpperCase()}</p>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-[1.25rem] text-gray-400 dark:text-gray-500 shadow-inner">
                        {getVehicleIcon(v.name)}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-blue-50/50 dark:bg-blue-900/20 rounded-2xl border border-blue-100/30 dark:border-blue-900/30 font-bold group/fare">
                        <div className="flex items-center gap-2 text-blue-400 dark:text-blue-500 mb-1">
                            <IndianRupee className="w-3 h-3" />
                            <span className="text-[7.5px] font-black uppercase tracking-[0.2em]">Base Fare</span>
                        </div>
                        <p className="text-sm font-black text-blue-700 dark:text-blue-400">₹{v.baseFare}</p>
                    </div>
                    <div className="p-3 bg-purple-50/50 dark:bg-purple-900/20 rounded-2xl border border-purple-100/30 dark:border-purple-900/30 font-bold group/rate">
                        <div className="flex items-center gap-2 text-purple-400 dark:text-purple-500 mb-1">
                            <Clock className="w-3 h-3" />
                            <span className="text-[7.5px] font-black uppercase tracking-[0.2em]">Per KM</span>
                        </div>
                        <p className="text-sm font-black text-purple-700 dark:text-purple-400">₹{v.perKmRate}</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pb-3 pt-1 border-b border-gray-50 dark:border-gray-700/50">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded-xl text-gray-400 dark:text-gray-500">
                            <Users className="w-3.5 h-3.5" />
                        </div>
                        <div>
                            <p className="text-[7px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest leading-none mb-0.5">Capacity</p>
                            <p className="text-[10px] font-black text-gray-700 dark:text-gray-300">{v.capacity} Pax</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded-xl text-gray-400 dark:text-gray-500">
                            <Weight className="w-3.5 h-3.5" />
                        </div>
                        <div>
                            <p className="text-[7px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest leading-none mb-0.5">Max Weight</p>
                            <p className="text-[10px] font-black text-gray-700 dark:text-gray-300">{v.maxWeight} kg</p>
                        </div>
                    </div>
                </div>

                <div className="flex gap-2.5 pt-1">
                    <button
                        onClick={() => onEdit(v)}
                        className="flex-1 text-[9px] font-black uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400 py-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-all border border-blue-100/50 dark:border-blue-900/30 active:scale-95"
                    >
                        Edit Config
                    </button>
                    <button className="p-3 bg-gray-50 dark:bg-gray-900 text-gray-400 dark:text-gray-500 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all border border-transparent dark:border-gray-700 active:scale-95">
                        <MoreVertical className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

const Vehicles = () => {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState(null);

    useEffect(() => {
        fetchVehicles();
    }, []);

    const fetchVehicles = async () => {
        try {
            setLoading(true);
            const response = await api.get('/vehicle/all');
            const vehicleData = response.data.vehicles || [];
            setVehicles(vehicleData);
            setError(null);
        } catch (err) {
            console.error('Error fetching vehicles:', err);
            setError('Failed to fetch vehicles.');
            // Mock data based on user response
            setVehicles([
                {
                    _id: "6992abceb64f7fc5f36ea034",
                    name: "bike",
                    baseFare: 300,
                    perKmRate: 15,
                    capacity: "4",
                    image: null,
                    maxWeight: "1000",
                    isActive: true
                },
                {
                    _id: "6992aceaa365b27eee6367af",
                    name: "car",
                    baseFare: 140,
                    perKmRate: 15,
                    capacity: "4",
                    image: "1771220201995.jpg",
                    maxWeight: "1000",
                    isActive: true
                },
                {
                    _id: "6992ad51dda2ab94a0a81fd4",
                    name: "Tempo",
                    baseFare: 140,
                    perKmRate: 15,
                    capacity: "4",
                    image: "http://192.168.29.245:4000/upload1771220305961.jpg",
                    maxWeight: "1000",
                    isActive: true
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-800 dark:text-gray-100 italic tracking-tight underline decoration-blue-500 decoration-4 underline-offset-8">Fleet <span className="text-blue-600 italic">Configuration</span></h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mt-3">Manage vehicle types, pricing structures and capacities</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="bg-blue-600 text-white px-6 py-3 rounded-[1.25rem] flex items-center space-x-3 hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 dark:shadow-none text-sm font-black active:scale-95 tracking-tight"
                >
                    <Plus className="w-5 h-5" />
                    <span>Add New Category</span>
                </button>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 p-5 rounded-2xl flex items-center gap-4 text-red-600 dark:text-red-400 animate-in slide-in-from-top-4">
                    <AlertCircle className="w-6 h-6 shrink-0" />
                    <p className="text-sm font-black">{error}</p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
                {loading ? (
                    [1, 2, 3, 4].map(i => (
                        <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm animate-pulse h-[400px]"></div>
                    ))
                ) : (
                    vehicles.map((v) => (
                        <VehicleCard
                            key={v._id}
                            v={v}
                            onDelete={(vehicle) => {
                                setSelectedVehicle(vehicle);
                                setIsDeleteModalOpen(true);
                            }}
                            onEdit={(vehicle) => {
                                setSelectedVehicle(vehicle);
                                setIsEditModalOpen(true);
                            }}
                        />
                    ))
                )}
            </div>

            {/* Add Vehicle Modal */}
            <AddVehicle
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSuccess={fetchVehicles}
            />

            {/* Delete Vehicle Modal */}
            <DeleteVehicle
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onSuccess={fetchVehicles}
                vehicleId={selectedVehicle?._id}
                vehicleName={selectedVehicle?.name}
            />

            {/* Edit Vehicle Modal */}
            <EditVehicle
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={fetchVehicles}
                vehicle={selectedVehicle}
            />
        </div>
    );
};

export default Vehicles;
