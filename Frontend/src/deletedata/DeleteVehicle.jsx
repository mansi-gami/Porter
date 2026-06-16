import React, { useState } from 'react';
import axios from 'axios';
import {
    Trash2,
    X,
    AlertCircle,
    CheckCircle2,
    Loader2,
    AlertTriangle
} from 'lucide-react';

const DeleteVehicle = ({ isOpen, onClose, onSuccess, vehicleId, vehicleName }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    const handleDelete = async () => {
        setError(null);
        setLoading(true);

        try {
            await axios.delete(`http://192.168.29.245:4000/api/v1/vehicle/delete/${vehicleId}`);
            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                onSuccess();
                onClose();
            }, 2000);
        } catch (err) {
            console.error('Error deleting vehicle:', err);
            setError(err.response?.data?.message || 'Failed to delete vehicle. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="w-full max-w-sm bg-white shadow-2xl rounded-[2.5rem] flex flex-col animate-in zoom-in-95 duration-300 overflow-hidden border border-white/20">
                {/* Header */}
                <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-white">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600 shadow-sm border border-red-100">
                            <Trash2 className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-gray-800 uppercase tracking-tight">Delete Vehicle</h2>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-800 hover:bg-gray-50 rounded-xl transition-all"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-8 space-y-6">
                    {error && (
                        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 animate-in slide-in-from-top-2">
                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                            <p className="text-xs font-bold leading-tight uppercase tracking-wide">{error}</p>
                        </div>
                    )}

                    {success && (
                        <div className="p-4 bg-green-50 border border-green-100 rounded-2xl flex items-center gap-3 text-green-600 animate-in slide-in-from-top-2">
                            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                            <p className="text-xs font-bold leading-tight uppercase tracking-wide">Vehicle Deleted Successfully!</p>
                        </div>
                    )}

                    {!success && (
                        <div className="space-y-4 text-center">
                            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
                                <AlertTriangle className="w-8 h-8 text-red-500" />
                            </div>
                            <p className="text-gray-600 text-sm font-medium">
                                Are you sure you want to delete <span className="font-black text-gray-800 uppercase">"{vehicleName}"</span>?
                            </p>
                            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-black leading-relaxed">
                                This action is permanent and cannot be undone. All associated data will be removed.
                            </p>
                        </div>
                    )}

                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-gray-400 hover:bg-gray-50 transition-all text-xs"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleDelete}
                            disabled={loading || success}
                            className="flex-1 bg-red-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-red-700 transition-all shadow-xl shadow-red-100 text-xs disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Trash2 className="w-4 h-4" />
                            )}
                            {loading ? 'Deleting...' : 'Delete'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeleteVehicle;
