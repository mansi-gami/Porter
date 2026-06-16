import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
    User,
    Mail,
    Phone,
    MapPin,
    ShieldCheck,
    Edit2,
    Camera,
    Calendar,
    Lock,
    ArrowLeft
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminProfile = () => {
    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        operationalArea: '',
        password: ''
    });
    const navigate = useNavigate();

    useEffect(() => {
        const fetchAdminProfile = async () => {
            try {
                setLoading(true);
                // Fetching specific admin profile using configured api instance
                const response = await api.get('/admin/profile/69996eaa44b8b1eb4b854a6c');
                const adminData = response.data.admin;
                setAdmin(adminData);
                setFormData({
                    firstName: adminData.firstName || '',
                    lastName: adminData.lastName || '',
                    email: adminData.email || '',
                    phone: adminData.phone || '', // Keep tracking these as placeholders
                    operationalArea: adminData.operationalArea || '',
                    password: '' // Don't pre-fill password for security
                });
                setError(null);
            } catch (err) {
                console.error('Error fetching admin profile:', err);
                setError('Failed to load profile data. Please ensure the server is running.');
            } finally {
                setLoading(false);
            }
        };

        fetchAdminProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleUpdate = async (e) => {
        if (e) e.preventDefault();
        try {
            setIsUpdating(true);

            // Prepare data to send - optionally exclude password if empty
            const updateData = { ...formData };
            if (!updateData.password) {
                delete updateData.password;
            }

            // Using the configured api instance for updates
            const response = await api.put('/admin/update/69996eaa44b8b1eb4b854a6c', updateData);

            if (response.data) {
                const updatedAdmin = { ...admin, ...formData, password: undefined };
                setAdmin(updatedAdmin); // Update local state

                // Update localStorage to reflect changes globally
                localStorage.setItem('adminInfo', JSON.stringify(updatedAdmin));

                setFormData(prev => ({ ...prev, password: '' })); // Clear password field
                setIsEditing(false);
                setShowSuccess(true);
                setTimeout(() => setShowSuccess(false), 3000);
            }
        } catch (err) {
            console.error('Error updating profile:', err);
            setError('Failed to update profile. Please try again.');
        } finally {
            setIsUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-500 dark:text-gray-400 font-medium animate-pulse">Loading administrative profile...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-2xl mx-auto mt-10 p-8 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-xl">
                <div className="flex items-center space-x-3 text-red-600 dark:text-red-400">
                    <ShieldCheck className="w-6 h-6" />
                    <h3 className="font-bold text-lg">System Error</h3>
                </div>
                <p className="mt-2 text-red-700 dark:text-red-300 font-medium">{error}</p>
                <div className="mt-4 flex space-x-4">
                    <button
                        onClick={() => window.location.reload()}
                        className="px-6 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-colors"
                    >
                        Retry Connection
                    </button>
                    <button
                        onClick={() => setError(null)}
                        className="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg font-bold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                        Dismiss
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
            {/* Success Toast */}
            {showSuccess && (
                <div className="fixed top-24 right-8 bg-green-500 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center space-x-3 z-50 animate-in slide-in-from-right-8 fade-in">
                    <ShieldCheck className="w-5 h-5" />
                    <span className="font-bold uppercase tracking-widest text-xs">Profile Updated Successfully</span>
                </div>
            )}

            {/* Breadcrumb / Back Button */}
            <button
                onClick={() => navigate(-1)}
                className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors group"
            >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                <span className="font-bold uppercase tracking-widest text-xs">Back to System</span>
            </button>

            {/* Header / Cover Section */}
            <div className="relative group">
                <div className="h-48 w-full bg-gradient-to-r from-blue-600 to-indigo-700 rounded-[2.5rem] shadow-xl overflow-hidden relative">
                    <div className="absolute inset-0 bg-white/10 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="absolute top-6 right-8">
                        <span className="px-4 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-xs font-black text-white uppercase tracking-widest border border-white/30">
                            Root Administrator
                        </span>
                    </div>
                </div>
                <div className="absolute -bottom-16 left-12 flex items-end space-x-6">
                    <div className="relative">
                        <div className="w-32 h-32 rounded-3xl bg-white dark:bg-gray-800 p-1 shadow-2xl border-4 border-white dark:border-gray-900 overflow-hidden">
                            <div className="w-full h-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-300">
                                {admin?.image ? (
                                    <img
                                        src={`http://192.168.29.245:4000/upload/${admin.image}`}
                                        alt="Profile"
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = ''; // Fallback to icon if image fails
                                        }}
                                    />
                                ) : (
                                    <User className="w-16 h-16" />
                                )}
                            </div>
                        </div>
                        <button className="absolute bottom-1 right-1 p-2 bg-blue-600 text-white rounded-xl shadow-lg border-2 border-white dark:border-gray-800 hover:scale-110 active:scale-95 transition-all">
                            <Camera className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="pb-4">
                        <h1 className="text-3xl font-black text-white drop-shadow-md tracking-tight">
                            {admin?.firstName ? `${admin.firstName} ${admin.lastName || ''}` : 'Administrator'}
                        </h1>
                        <p className="text-blue-100 font-bold opacity-80 flex items-center space-x-2">
                            <ShieldCheck className="w-4 h-4" />
                            <span className="text-xs uppercase tracking-[0.2em]">{admin?.role || 'Superuser'}</span>
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-24">
                {/* Information Cards */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] shadow-2xl shadow-gray-200 dark:shadow-none border border-gray-100 dark:border-gray-800 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4">
                            {!isEditing ? (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                                >
                                    <Edit2 className="w-5 h-5" />
                                </button>
                            ) : (
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => setIsEditing(false)}
                                        className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-gray-200"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleUpdate}
                                        disabled={isUpdating}
                                        className="px-6 py-2 bg-blue-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 shadow-lg shadow-blue-200 dark:shadow-none disabled:opacity-50"
                                    >
                                        {isUpdating ? 'Saving...' : 'Save Profile'}
                                    </button>
                                </div>
                            )}
                        </div>

                        <h3 className="text-xl font-black text-gray-800 dark:text-gray-100 mb-8 flex items-center space-x-3 italic">
                            <div className="w-2 h-8 bg-blue-600 rounded-full"></div>
                            <span>{isEditing ? 'Editing Profile' : 'Core Credentials'}</span>
                        </h3>

                        {isEditing ? (
                            <form className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1">First Name</label>
                                    <input
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        className="w-full p-4 bg-gray-50 dark:bg-gray-950 border border-transparent dark:border-gray-800 rounded-2xl text-sm font-bold text-gray-700 dark:text-gray-200 focus:border-blue-500 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1">Last Name</label>
                                    <input
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        className="w-full p-4 bg-gray-50 dark:bg-gray-950 border border-transparent dark:border-gray-800 rounded-2xl text-sm font-bold text-gray-700 dark:text-gray-200 focus:border-blue-500 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1">Communication</label>
                                    <input
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="w-full p-4 bg-gray-50 dark:bg-gray-950 border border-transparent dark:border-gray-800 rounded-2xl text-sm font-bold text-gray-700 dark:text-gray-200 focus:border-blue-500 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1">Verified Phone</label>
                                    <input
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className="w-full p-4 bg-gray-50 dark:bg-gray-950 border border-transparent dark:border-gray-800 rounded-2xl text-sm font-bold text-gray-700 dark:text-gray-200 focus:border-blue-500 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1">New Secret Key (Password)</label>
                                    <div className="relative group">
                                        <Lock className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 group-focus-within:text-blue-500 transition-colors" />
                                        <input
                                            name="password"
                                            type="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="Leave empty to keep current"
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-950 border border-transparent dark:border-gray-800 rounded-2xl text-sm font-bold text-gray-700 dark:text-gray-200 focus:border-blue-500 outline-none transition-all placeholder:text-[10px] placeholder:font-black placeholder:uppercase"
                                        />
                                    </div>
                                </div>
                                {/* <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1">Operational Area</label>
                                    <input
                                        name="operationalArea"
                                        value={formData.operationalArea}
                                        onChange={handleChange}
                                        className="w-full p-4 bg-gray-50 dark:bg-gray-950 border border-transparent dark:border-gray-800 rounded-2xl text-sm font-bold text-gray-700 dark:text-gray-200 focus:border-blue-500 outline-none transition-all"
                                    />
                                </div> */}
                            </form>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1">Full Identity</label>
                                    <div className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-950 rounded-2xl border border-transparent dark:border-gray-800">
                                        <User className="w-5 h-5 text-blue-500" />
                                        <span className="font-bold text-gray-700 dark:text-gray-200">
                                            {admin?.firstName} {admin?.lastName}
                                        </span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1">Communication</label>
                                    <div className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-950 rounded-2xl border border-transparent dark:border-gray-800">
                                        <Mail className="w-5 h-5 text-indigo-500" />
                                        <span className="font-bold text-gray-700 dark:text-gray-200">{admin?.email}</span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1">Verified Phone</label>
                                    <div className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-950 rounded-2xl border border-transparent dark:border-gray-800">
                                        <Phone className="w-5 h-5 text-green-500" />
                                        <span className="font-bold text-gray-700 dark:text-gray-200">{admin?.phone || '+91 98765-43210'}</span>
                                    </div>
                                </div>
                                {/* <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1">Operational Area</label>
                                    <div className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-950 rounded-2xl border border-transparent dark:border-gray-800">
                                        <MapPin className="w-5 h-5 text-red-500" />
                                        <span className="font-bold text-gray-700 dark:text-gray-200">{admin?.operationalArea || 'Global HQ'}</span>
                                    </div>
                                </div> */}
                            </div>
                        )}
                    </div>

                    <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] shadow-2xl shadow-gray-200 dark:shadow-none border border-gray-100 dark:border-gray-800">
                        <h3 className="text-xl font-black text-gray-800 dark:text-gray-100 mb-8 flex items-center space-x-3 italic">
                            <div className="w-2 h-8 bg-green-500 rounded-full"></div>
                            <span>Account Security</span>
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-green-50/50 dark:bg-green-900/10 rounded-2xl border border-green-100 dark:border-green-900/30">
                                <div className="flex items-center space-x-4">
                                    <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-xl">
                                        <Lock className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-black text-gray-800 dark:text-gray-200 uppercase tracking-widest">Master Key</p>
                                        <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold">Last rotated 12 days ago</p>
                                    </div>
                                </div>
                                <button className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest hover:underline">Revoke</button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-gray-900 to-black dark:from-gray-800 dark:to-gray-950 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute -right-8 -bottom-8 opacity-10 group-hover:scale-110 transition-transform">
                            <ShieldCheck className="w-48 h-48" />
                        </div>
                        <h4 className="text-sm font-black uppercase tracking-[0.3em] text-blue-400 mb-6">Activity Metrics</h4>
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Access Created</span>
                                <span className="text-xs font-black">{admin?.createdAt ? new Date(admin.createdAt).toLocaleDateString() : 'N/A'}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">System Stability</span>
                                <span className="text-xs font-black text-green-400">99.9%</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Clearance</span>
                                <span className="text-xs font-black text-yellow-400 uppercase">Level 5</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900/20 p-8 rounded-[2.5rem] border border-blue-100 dark:border-blue-900/30">
                        <div className="flex items-center space-x-3 mb-4 text-blue-600 dark:text-blue-400">
                            <Calendar className="w-5 h-5" />
                            <span className="text-xs font-black uppercase tracking-widest">Access Logs</span>
                        </div>
                        <div className="space-y-4">
                            <p className="text-xs font-bold text-gray-600 dark:text-gray-400 leading-relaxed">
                                Your session is being monitored for administrative security protocol.
                            </p>
                            <button className="w-full py-3 bg-white dark:bg-gray-800 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all border border-gray-100 dark:border-gray-700">
                                Download Audit Trail
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminProfile;
