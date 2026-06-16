import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
    Search,
    Truck,
    MoreVertical,
    Filter,
    ShieldCheck,
    X,
    Mail,
    Phone,
    MapPin,
    Eye,
    FileText,
    User,
    CheckCircle2,
    Clock,
    UserCircle,
    XCircle
} from 'lucide-react';
import ApproveStatus from './ApproveStatus';

const Drivers = () => {
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedDriver, setSelectedDriver] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        fetchDrivers();
    }, []);

    const fetchDrivers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/driver/all');
            // Mapping based on user provided JSON structure
            const driverData = response.data.drivers || [];
            setDrivers(driverData);
            setError(null);
        } catch (err) {
            console.error('Error fetching drivers:', err);
            setError('Failed to fetch drivers. Please make sure the backend is running.');
            // Mock data based on user structure for UI demonstration
            setDrivers([
                {
                    _id: "demo1",
                    phone: "9773127207",
                    adminVerified: false,
                    status: "pending",
                    isAvailable: true,
                    address: "ahmedabad",
                    email: "valiya@gmail.com",
                    name: "chandresh",
                    vehicleNumber: "7845",
                    vehicleType: "motercycle",
                    profileImage: "http://192.168.29.245:4000/upload/1771406371093.PNG",
                },
                {
                    _id: "demo2",
                    phone: "9773127208",
                    adminVerified: true,
                    status: "approved",
                    isAvailable: true,
                    address: "ahmedabad",
                    email: "prasad@gmail.com",
                    name: "prasad raval",
                    vehicleNumber: "GJ01-7845",
                    vehicleType: "motercycle",
                    profileImage: "http://192.168.29.245:4000/upload/1771406667695.PNG",
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const openDetails = (driver) => {
        setSelectedDriver(driver);
        setIsModalOpen(true);
    };

    const closeDetails = () => {
        setSelectedDriver(null);
        setIsModalOpen(false);
    };

    const handleDriverUpdate = (updatedDriver) => {
        setDrivers(prev => prev.map(d => d._id === updatedDriver._id ? updatedDriver : d));
        setSelectedDriver(updatedDriver);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 italic tracking-tight">Driver <span className="text-blue-600">Management</span></h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Review applications and manage active drivers</p>
                </div>
                <div className="flex gap-2">
                    <button className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-xl text-sm font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm">
                        Pending Approval ({drivers.filter(d => !d.adminVerified).length})
                    </button>
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center space-x-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 dark:shadow-none text-sm font-bold">
                        <Truck className="w-4 h-4" />
                        <span>Add New Driver</span>
                    </button>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Total Drivers', value: drivers.length, color: 'text-gray-800 dark:text-gray-100' },
                    { label: 'Verified', value: drivers.filter(d => d.adminVerified).length, color: 'text-blue-600 dark:text-blue-400' },
                    { label: 'Pending', value: drivers.filter(d => !d.adminVerified && d.status !== 'rejected').length, color: 'text-orange-500' },
                    { label: 'Rejected', value: drivers.filter(d => d.status === 'rejected').length, color: 'text-red-500' }
                ].map((stat, i) => (
                    <div key={i} className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
                        <p className="text-gray-400 dark:text-gray-500 text-[10px] font-black uppercase tracking-[0.15em]">{stat.label}</p>
                        <h3 className={`text-2xl font-black mt-1 ${stat.color}`}>{stat.value}</h3>
                    </div>
                ))}
            </div>

            {/* Filters & Search */}
            <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="relative w-full md:w-96">
                    <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search drivers by name, phone..."
                        className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-transparent dark:border-gray-700 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-gray-800 dark:text-gray-100 transition-all"
                    />
                </div>
                <button onClick={fetchDrivers} className="px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl text-sm font-bold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all">
                    Refresh List
                </button>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 dark:bg-gray-900/50 text-gray-400 dark:text-gray-500 text-[10px] font-black uppercase tracking-[0.2em]">
                                <th className="px-8 py-5">Driver Info</th>
                                <th className="px-8 py-5">Vehicle</th>
                                <th className="px-8 py-5">Verification</th>
                                <th className="px-8 py-5">Activity</th>
                                <th className="px-8 py-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                            {loading ? (
                                [1, 2, 3].map(i => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-6 py-4"><div className="h-10 w-48 bg-gray-100 rounded"></div></td>
                                        <td className="px-6 py-4"><div className="h-4 w-24 bg-gray-100 rounded"></div></td>
                                        <td className="px-6 py-4"><div className="h-6 w-24 bg-gray-100 rounded-full"></div></td>
                                        <td className="px-6 py-4"><div className="h-4 w-20 bg-gray-100 rounded"></div></td>
                                        <td className="px-6 py-4"><div className="h-4 w-8 bg-gray-100 rounded ml-auto"></div></td>
                                    </tr>
                                ))
                            ) : (
                                drivers.map((driver) => (
                                    <tr key={driver._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-all duration-200">
                                        <td className="px-8 py-5 whitespace-nowrap">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl overflow-hidden flex items-center justify-center font-black text-lg border border-gray-100 dark:border-gray-700 shadow-inner">
                                                    {driver.profileImage && !driver.profileImage.includes('upload/') ? (
                                                        <span>{driver.name?.charAt(0) || 'D'}</span>
                                                    ) : (
                                                        <img src={driver.profileImage} alt="" className="w-full h-full object-cover" onError={(e) => {
                                                            e.target.style.display = 'none';
                                                            e.target.parentElement.innerHTML = `<span>${driver.name?.charAt(0) || 'D'}</span>`;
                                                        }} />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-gray-800 dark:text-gray-100 flex items-center gap-1.5">
                                                        {driver.name}
                                                        {driver.adminVerified && <ShieldCheck className="w-4 h-4 text-blue-500 fill-blue-50 dark:fill-none" />}
                                                    </p>
                                                    <p className="text-xs text-gray-400 dark:text-gray-500 font-bold">{driver.phone}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="text-sm">
                                                <p className="text-gray-800 dark:text-gray-200 font-bold capitalize">{driver.vehicleType}</p>
                                                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest leading-none mt-1">{driver.vehicleNumber}</p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={`px-3 py-1.5 text-[10px] rounded-xl font-black uppercase tracking-widest flex items-center w-fit gap-2 border ${driver.adminVerified
                                                ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-100 dark:border-green-900/30'
                                                : driver.status === 'rejected'
                                                    ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-100 dark:border-red-900/30'
                                                    : 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border-orange-100 dark:border-orange-900/30'
                                                }`}>
                                                {driver.adminVerified ? (
                                                    <><CheckCircle2 className="w-3.5 h-3.5" /> Verified</>
                                                ) : driver.status === 'rejected' ? (
                                                    <><XCircle className="w-3.5 h-3.5" /> Rejected</>
                                                ) : (
                                                    <><Clock className="w-3.5 h-3.5" /> Pending</>
                                                )}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2.5">
                                                <span className={`w-2.5 h-2.5 rounded-full ${driver.adminVerified ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'bg-gray-300 dark:bg-gray-600'
                                                    }`}></span>
                                                <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-tight">{driver.adminVerified ? 'Active' : 'Offline'}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <button
                                                onClick={() => openDetails(driver)}
                                                className="text-xs font-black text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 px-4 py-2 bg-blue-50 dark:bg-blue-900/30 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-all border border-blue-100 dark:border-blue-900/30"
                                            >
                                                Details
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Driver Details Modal */}
            {isModalOpen && selectedDriver && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md transition-opacity">
                    <div className="w-full max-w-2xl max-h-[95vh] bg-white dark:bg-gray-800 shadow-2xl rounded-[2.5rem] flex flex-col animate-in zoom-in-95 duration-300 overflow-hidden border border-gray-100 dark:border-gray-700">
                        {/* Header */}
                        <div className="p-8 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm sticky top-0 z-10">
                            <div className="flex items-center space-x-6">
                                <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-blue-100 dark:shadow-none overflow-hidden relative group">
                                    <img src={selectedDriver.profileImage} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-blue-600/10 dark:bg-transparent"></div>
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-gray-800 dark:text-gray-100 tracking-tight">{selectedDriver.name}</h2>
                                    <div className="flex items-center gap-3">
                                        <p className="text-sm text-gray-400 dark:text-gray-500 font-bold">{selectedDriver.phone}</p>
                                        {selectedDriver.status === 'rejected' && (
                                            <span className="px-2.5 py-1 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-[9px] font-black uppercase tracking-widest rounded-lg border border-red-100 dark:border-red-900/20">Rejected</span>
                                        )}
                                        {selectedDriver.adminVerified && (
                                            <span className="px-2.5 py-1 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-[9px] font-black uppercase tracking-widest rounded-lg border border-green-100 dark:border-green-900/20">Verified</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={closeDetails}
                                className="p-3 text-gray-400 dark:text-gray-500 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-2xl transition-all"
                            >
                                <X className="w-8 h-8" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-8 md:p-10 space-y-10">
                            {/* Quick Info Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="flex items-center space-x-4 p-5 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800 transition-all group">
                                    <div className="p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm dark:shadow-none group-hover:scale-110 transition-transform">
                                        <Phone className="w-5 h-5 text-blue-500" />
                                    </div>
                                    <div>
                                        <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.15em] mb-0.5">Contact Number</p>
                                        <p className="text-sm font-black text-gray-700 dark:text-gray-200">{selectedDriver.phone}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4 p-5 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800 transition-all group">
                                    <div className="p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm dark:shadow-none group-hover:scale-110 transition-transform">
                                        <Mail className="w-5 h-5 text-blue-500" />
                                    </div>
                                    <div>
                                        <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.15em] mb-0.5">Email Address</p>
                                        <p className="text-sm font-black text-gray-700 dark:text-gray-200 truncate max-w-[150px]">{selectedDriver.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4 p-5 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800 transition-all group">
                                    <div className="p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm dark:shadow-none group-hover:scale-110 transition-transform">
                                        <MapPin className="w-5 h-5 text-blue-500" />
                                    </div>
                                    <div>
                                        <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.15em] mb-0.5">Current Address</p>
                                        <p className="text-sm font-black text-gray-700 dark:text-gray-200">{selectedDriver.address}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4 p-5 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800 transition-all group">
                                    <div className="p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm dark:shadow-none group-hover:scale-110 transition-transform">
                                        <Truck className="w-5 h-5 text-blue-500" />
                                    </div>
                                    <div>
                                        <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.15em] mb-0.5">Vehicle Details</p>
                                        <p className="text-sm font-black text-gray-700 dark:text-gray-200 uppercase">
                                            {selectedDriver.vehicleType} | {selectedDriver.vehicleNumber}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Documents Section */}
                            <div className="space-y-6">
                                <h3 className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] px-1 flex items-center gap-3">
                                    <FileText className="w-5 h-5 text-blue-500" />
                                    Verification Documents
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {[
                                        { label: 'Aadhar Card', key: 'adharCard' },
                                        { label: 'Driving Licence', key: 'licence' },
                                        { label: 'RC Book (Registration)', key: 'rcBook' },
                                        { label: 'PUC Certificate', key: 'puc' }
                                    ].map((doc) => (
                                        selectedDriver[doc.key] && (
                                            <div key={doc.key} className="group relative aspect-video bg-gray-100 dark:bg-gray-900 rounded-[2rem] overflow-hidden border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all duration-500">
                                                <img
                                                    src={selectedDriver[doc.key]}
                                                    alt={doc.label}
                                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-end p-8">
                                                    <p className="text-white text-base font-black mb-4 tracking-tight">{doc.label}</p>
                                                    <a
                                                        href={selectedDriver[doc.key]}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center space-x-3 bg-white text-gray-900 px-6 py-3 rounded-2xl text-xs font-black shadow-xl hover:bg-blue-50 transition-all active:scale-95"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        <span>Full Document</span>
                                                    </a>
                                                </div>
                                            </div>
                                        )
                                    ))}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="pt-8 border-t border-gray-100 dark:border-gray-700 flex flex-wrap gap-5">
                                {selectedDriver.status !== 'approved' && !selectedDriver.adminVerified ? (
                                    <ApproveStatus
                                        driverId={selectedDriver._id}
                                        onStatusChange={handleDriverUpdate}
                                        currentVerifiedStatus={selectedDriver.adminVerified}
                                    />
                                ) : (
                                    <>
                                        <button className={`flex-1 py-5 rounded-[1.5rem] font-black tracking-tight transition-all min-w-[150px] shadow-sm active:scale-95 ${selectedDriver.status === 'blocked'
                                            ? 'bg-green-50 dark:bg-green-900/10 text-green-600 dark:text-green-400 hover:bg-green-100 border border-green-100 dark:border-green-900/20'
                                            : 'bg-orange-50 dark:bg-orange-900/10 text-orange-600 dark:text-orange-400 hover:bg-orange-100 border border-orange-100 dark:border-orange-900/20'
                                            }`}>
                                            {selectedDriver.status === 'blocked' ? 'Unblock Driver Account' : 'Restrict Driver Access'}
                                        </button>
                                        <button className="flex-1 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 py-5 rounded-[1.5rem] font-black tracking-tight hover:bg-red-100 border border-red-100 dark:border-red-900/20 transition-all min-w-[150px] active:scale-95">
                                            Permanent Delete
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Drivers;
