import React, { useState } from 'react';
import api from '../utils/api';
import {
    CheckCircle2,
    XCircle,
    Loader2,
    AlertCircle
} from 'lucide-react';

const ApproveStatus = ({ driverId, onStatusChange, currentVerifiedStatus }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleVerify = async (status) => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.put(`/driver/update/${driverId}`, {
                adminVerified: status === 'approved',
                status: status
            });

            if (response.data) {
                onStatusChange(response.data.driver || response.data);
            }
        } catch (err) {
            console.error('Error verifying driver:', err);
            setError(err.response?.data?.message || 'Failed to update status');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full space-y-4">
            {error && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-2xl flex items-center gap-3 text-red-600 dark:text-red-400 text-xs font-black animate-in slide-in-from-top-2">
                    <AlertCircle className="w-5 h-5" />
                    {error}
                </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4">
                <button
                    onClick={() => handleVerify('approved')}
                    disabled={loading || currentVerifiedStatus}
                    className="flex-1 bg-blue-600 text-white py-5 rounded-[1.5rem] font-black tracking-tight hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 dark:shadow-none disabled:opacity-50 flex items-center justify-center gap-3 active:scale-95"
                >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                    {loading ? 'Processing...' : 'Approve Application'}
                </button>

                <button
                    onClick={() => handleVerify('rejected')}
                    disabled={loading}
                    className="flex-1 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 py-5 rounded-[1.5rem] font-black tracking-tight hover:bg-red-100 dark:hover:bg-red-900/20 border border-red-100 dark:border-red-900/20 transition-all disabled:opacity-50 flex items-center justify-center gap-3 active:scale-95"
                >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <XCircle className="w-5 h-5" />}
                    Reject Application
                </button>
            </div>
        </div>
    );
};

export default ApproveStatus;
