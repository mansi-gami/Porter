import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import {
    X,
    Truck,
    IndianRupee,
    Weight,
    Users,
    Plus,
    AlertCircle,
    CheckCircle2,
    Loader2,
    Image as ImageIcon,
    Upload,
    Edit2
} from 'lucide-react';

const EditVehicle = ({ isOpen, onClose, onSuccess, vehicle }) => {
    const fileInputRef = useRef(null);
    const [formData, setFormData] = useState({
        name: '',
        baseFare: '',
        perKmRate: '',
        capacity: '',
        maxWeight: '',
        image: null
    });
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        if (vehicle && isOpen) {
            setFormData({
                name: vehicle.name || '',
                baseFare: vehicle.baseFare || '',
                perKmRate: vehicle.perKmRate || '',
                capacity: vehicle.capacity || '',
                maxWeight: vehicle.maxWeight || '',
                image: null
            });
            setImagePreview(vehicle.image ? (vehicle.image.startsWith('http') ? vehicle.image : `http://192.168.29.245:4000/upload/${vehicle.image}`) : null);
        }
    }, [vehicle, isOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({
                ...prev,
                image: file
            }));
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const data = new FormData();
            data.append('name', formData.name);
            data.append('baseFare', formData.baseFare);
            data.append('perKmRate', formData.perKmRate);
            data.append('capacity', formData.capacity);
            data.append('maxWeight', formData.maxWeight);
            if (formData.image) {
                data.append('image', formData.image);
            }

            await axios.put(`http://192.168.29.245:4000/api/v1/vehicle/update/${vehicle._id}`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                onSuccess();
                onClose();
            }, 2000);
        } catch (err) {
            console.error('Error updating vehicle:', err);
            setError(err.response?.data?.message || 'Failed to update vehicle. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300 overflow-y-auto">
            <div className="w-full max-w-md bg-white shadow-2xl rounded-[2.5rem] flex flex-col my-auto animate-in zoom-in-95 duration-300 overflow-hidden border border-white/20">
                {/* Header */}
                <div className="p-8 border-b border-gray-50 flex items-center justify-between bg-white sticky top-0 z-10">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded-2xl bg-amber-500 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-amber-100">
                            <Edit2 className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-gray-800 uppercase tracking-tight">Edit Vehicle</h2>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Update Fleet Details</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-800 hover:bg-gray-50 rounded-xl transition-all"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {error && (
                        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 animate-in slide-in-from-top-2">
                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                            <p className="text-xs font-bold leading-tight uppercase tracking-wide">{error}</p>
                        </div>
                    )}

                    {success && (
                        <div className="p-4 bg-green-50 border border-green-100 rounded-2xl flex items-center gap-3 text-green-600 animate-in slide-in-from-top-2">
                            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                            <p className="text-xs font-bold leading-tight uppercase tracking-wide">Vehicle Updated Successfully!</p>
                        </div>
                    )}

                    <div className="space-y-4">
                        {/* Image Upload Area */}
                        <div className="space-y-1.5">
                            <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest ml-1">Vehicle Image</label>
                            <div
                                onClick={() => fileInputRef.current.click()}
                                className="relative h-32 rounded-3xl border-2 border-dashed border-gray-100 bg-gray-50/50 flex flex-col items-center justify-center cursor-pointer hover:border-amber-200 hover:bg-amber-50/20 transition-all overflow-hidden group"
                            >
                                {imagePreview ? (
                                    <>
                                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Upload className="text-white w-6 h-6" />
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center text-gray-400">
                                        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center mb-2">
                                            <ImageIcon className="w-5 h-5" />
                                        </div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest">Click to upload</p>
                                    </div>
                                )}
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    className="hidden"
                                    accept="image/*"
                                />
                            </div>
                        </div>

                        {/* Name */}
                        <div className="space-y-1.5">
                            <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest ml-1">Vehicle Name</label>
                            <input
                                required
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="e.g. Tata Ace, Pickup"
                                className="w-full px-5 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all outline-none"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {/* Base Fare */}
                            <div className="space-y-1.5">
                                <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest ml-1 flex items-center gap-1.5">
                                    <IndianRupee className="w-3 h-3" />
                                    Base Fare
                                </label>
                                <input
                                    required
                                    type="number"
                                    name="baseFare"
                                    value={formData.baseFare}
                                    onChange={handleChange}
                                    placeholder="0.00"
                                    className="w-full px-5 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all outline-none"
                                />
                            </div>

                            {/* Per KM Rate */}
                            <div className="space-y-1.5">
                                <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest ml-1 flex items-center gap-1.5">
                                    <Plus className="w-3 h-3 rotate-45" />
                                    Per KM Rate
                                </label>
                                <input
                                    required
                                    type="number"
                                    name="perKmRate"
                                    value={formData.perKmRate}
                                    onChange={handleChange}
                                    placeholder="0.00"
                                    className="w-full px-5 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all outline-none"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {/* Capacity */}
                            <div className="space-y-1.5">
                                <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest ml-1 flex items-center gap-1.5">
                                    <Users className="w-3 h-3" />
                                    Capacity (Pax)
                                </label>
                                <input
                                    required
                                    type="text"
                                    name="capacity"
                                    value={formData.capacity}
                                    onChange={handleChange}
                                    placeholder="e.g. 2, 4"
                                    className="w-full px-5 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all outline-none"
                                />
                            </div>

                            {/* Max Weight */}
                            <div className="space-y-1.5">
                                <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest ml-1 flex items-center gap-1.5">
                                    <Weight className="w-3 h-3" />
                                    Max Weight (kg)
                                </label>
                                <input
                                    required
                                    type="text"
                                    name="maxWeight"
                                    value={formData.maxWeight}
                                    onChange={handleChange}
                                    placeholder="e.g. 500, 1000"
                                    className="w-full px-5 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 focus:bg-white transition-all outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || success}
                        className="w-full bg-amber-500 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-amber-600 transition-all shadow-xl shadow-amber-100 mt-4 disabled:opacity-50 flex items-center justify-center gap-3"
                    >
                        {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <Edit2 className="w-5 h-5" />
                        )}
                        {loading ? 'Updating...' : 'Save Changes'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default EditVehicle;
