import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
    IndianRupee,
    TrendingUp,
    Wallet,
    Calendar,
    ArrowUpRight,
    ArrowDownRight,
    Search,
    Filter,
    Download,
    Eye,
    ChevronRight,
    LayoutDashboard,
    ChevronLeft,
    X,
    User,
    Phone,
    Mail,
    Truck,
    ShieldCheck,
    CheckCircle2,
    Clock,
    MapPin
} from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color, trend, trendValue, isCurrency }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 group hover:shadow-md transition-all duration-300">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl ${color} shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                <Icon className="w-6 h-6 text-white" />
            </div>
            {trend && (
                <div className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${trend === 'up' ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                    }`}>
                    {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    <span>{trendValue}%</span>
                </div>
            )}
        </div>
        <div>
            <p className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">{title}</p>
            <div className="flex items-baseline space-x-1">
                {isCurrency && <span className="text-lg font-black text-gray-800 dark:text-gray-200">₹</span>}
                <h3 className="text-2xl font-black text-gray-800 dark:text-gray-100 tracking-tight">{value}</h3>
            </div>
        </div>
    </div>
);

const Earning = () => {
    const [earningData, setEarningData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 15;
    const [selectedDriver, setSelectedDriver] = useState(null);
    const [isDriverModalOpen, setIsDriverModalOpen] = useState(false);

    useEffect(() => {
        const fetchEarnings = async () => {
            try {
                setLoading(true);
                const response = await api.get('/order/adminearning');
                console.log("Earnings Data:", response.data);

                // Process the data to match expected component structure
                const rawData = response.data;
                const rides = rawData.rides || [];

                // Calculate today's earnings
                const today = new Date().setHours(0, 0, 0, 0);
                const todayEarning = rides
                    .filter(o => new Date(o.createdAt).setHours(0, 0, 0, 0) === today)
                    .reduce((sum, o) => sum + (o.adminCommission || 0), 0);

                // Calculate pending earning
                const pendingEarning = rides
                    .filter(o => o.status === 'pending')
                    .reduce((sum, o) => sum + (o.adminCommission || 0), 0);

                setEarningData({
                    totalEarning: rawData.totalAdminEarning || 0,
                    todayEarning: todayEarning,
                    pendingEarning: pendingEarning,
                    completedOrders: rawData.completedRides || 0,
                    recentTransactions: rides // rides array from backend
                });
                setError(null);
            } catch (err) {
                console.error('Error fetching earnings:', err);
                setError('Failed to fetch earning data. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchEarnings();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-500 font-medium animate-pulse">Calculating your earnings...</p>
            </div>
        );
    }

    const filteredTransactions = (earningData?.recentTransactions || []).filter(tx =>
        tx._id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentTransactions = filteredTransactions.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    const openDriverDetails = (driver) => {
        if (!driver) return;
        setSelectedDriver(driver);
        setIsDriverModalOpen(true);
    };

    const closeDriverModal = () => {
        setSelectedDriver(null);
        setIsDriverModalOpen(false);
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight">Earnings Analytics</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 font-medium">Detailed breakdown of your platform revenue and transactions.</p>
                </div>
                <div className="flex items-center space-x-3">
                    <button className="flex items-center space-x-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <Download className="w-4 h-4" />
                        <span>Export Report</span>
                    </button>
                    <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 rounded-xl text-sm font-semibold text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 dark:shadow-none">
                        <Calendar className="w-4 h-4" />
                        <span>Date Range</span>
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Revenue"
                    value={earningData?.totalEarning?.toLocaleString() || '0'}
                    icon={IndianRupee}
                    color="bg-blue-600"
                    trend="up"
                    trendValue="12.5"
                    isCurrency={true}
                />
                <StatCard
                    title="Today's Earnings"
                    value={earningData?.todayEarning?.toLocaleString() || '0'}
                    icon={TrendingUp}
                    color="bg-green-600"
                    trend="up"
                    trendValue="8.2"
                    isCurrency={true}
                />
                <StatCard
                    title="Pending Payouts"
                    value={earningData?.pendingEarning?.toLocaleString() || '0'}
                    icon={Wallet}
                    color="bg-orange-600"
                    trend="down"
                    trendValue="3.1"
                    isCurrency={true}
                />
                <StatCard
                    title="Finished Jobs"
                    value={earningData?.completedOrders || '0'}
                    icon={LayoutDashboard}
                    color="bg-purple-600"
                    trend="up"
                    trendValue="5.4"
                />
            </div>

            {/* Error Message if any */}
            {error && (
                <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-r-xl">
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <span className="text-orange-500 text-xl">⚠️</span>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-orange-700 font-medium">{error}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Transactions Section */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-50 dark:border-gray-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">Recent Transactions</h3>
                    <div className="flex items-center space-x-4">
                        <div className="relative">
                            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                            <input
                                type="text"
                                placeholder="Search by Order ID or User..."
                                className="pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-64 transition-all dark:text-gray-200"
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button className="p-2 bg-gray-50 dark:bg-gray-700 rounded-xl text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors">
                            <Filter className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50 dark:bg-gray-900/50 text-gray-400 dark:text-gray-500 text-[11px] font-bold uppercase tracking-widest">
                                <th className="px-8 py-4">Order ID</th>
                                <th className="px-8 py-4">Customer Details</th>
                                <th className="px-8 py-4">Date & Time</th>
                                <th className="px-8 py-4">Vehicle</th>
                                <th className="px-8 py-4">Status</th>
                                <th className="px-8 py-4">Admin Earning</th>
                                <th className="px-8 py-4"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                            {currentTransactions.map((tx) => (
                                <tr key={tx._id} className="hover:bg-gray-50/80 dark:hover:bg-gray-700/50 transition-colors group">
                                    <td className="px-8 py-5">
                                        <span className="text-sm font-bold text-blue-600 dark:text-blue-400">#{tx._id.slice(-6).toUpperCase()}</span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-bold text-gray-800 dark:text-gray-200">{tx.userId?.name || 'Customer'}</span>
                                            <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">{tx.userId?.phone || 'No phone'}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-sm text-gray-500 dark:text-gray-400 font-medium">
                                        {formatDate(tx.createdAt)}
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center space-x-2">
                                            <div className="w-2 h-2 rounded-full bg-blue-400 dark:bg-blue-500"></div>
                                            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{tx.vehicleSnapshot?.name || 'N/A'}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${tx.status === 'completed' ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' :
                                            tx.status === 'pending' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' :
                                                tx.status === 'cancelled' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                                            }`}>
                                            {tx.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className="text-sm font-black text-gray-900 dark:text-gray-100 border-b-2 border-green-200 dark:border-green-800">₹{tx.adminCommission?.toFixed(2) || '0.00'}</span>
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <button
                                            onClick={() => openDriverDetails(tx.driverId || tx.userId)}
                                            className="p-2 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                            title="View Driver Details"
                                        >
                                            <Eye className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="p-6 border-t border-gray-50 dark:border-gray-700 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-sm text-gray-400 dark:text-gray-500 font-medium">
                        Showing {filteredTransactions.length > 0 ? indexOfFirstItem + 1 : 0}-{Math.min(indexOfLastItem, filteredTransactions.length)} of {filteredTransactions.length} revenue entries
                    </p>

                    {totalPages > 1 && (
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => paginate(currentPage - 1)}
                                disabled={currentPage === 1}
                                className={`p-2 rounded-xl border transition-all ${currentPage === 1
                                    ? 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-300 dark:text-gray-700 cursor-not-allowed'
                                    : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-blue-500 hover:text-blue-600'
                                    }`}
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>

                            <div className="flex items-center gap-1 mx-2">
                                {[...Array(totalPages)].map((_, i) => {
                                    if (totalPages > 5) {
                                        if (i + 1 === 1 || i + 1 === totalPages || (i + 1 >= currentPage - 1 && i + 1 <= currentPage + 1)) {
                                            return (
                                                <button
                                                    key={i}
                                                    onClick={() => paginate(i + 1)}
                                                    className={`w-9 h-9 rounded-xl text-xs font-black transition-all ${currentPage === i + 1
                                                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-100 dark:shadow-none'
                                                        : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                                                        }`}
                                                >
                                                    {i + 1}
                                                </button>
                                            );
                                        } else if (i + 1 === currentPage - 2 || i + 1 === currentPage + 2) {
                                            return <span key={i} className="text-gray-300 dark:text-gray-700">...</span>;
                                        }
                                        return null;
                                    }
                                    return (
                                        <button
                                            key={i}
                                            onClick={() => paginate(i + 1)}
                                            className={`w-9 h-9 rounded-xl text-xs font-black transition-all ${currentPage === i + 1
                                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-100 dark:shadow-none'
                                                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                                                }`}
                                        >
                                            {i + 1}
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={() => paginate(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className={`p-2 rounded-xl border transition-all ${currentPage === totalPages
                                    ? 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-300 dark:text-gray-700 cursor-not-allowed'
                                    : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-blue-500 hover:text-blue-600'
                                    }`}
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    )}

                    <button className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center space-x-1 group">
                        <span>View Full Statement</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </div>

            {/* Driver Details Modal */}
            {isDriverModalOpen && selectedDriver && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md transition-opacity">
                    <div className="w-full max-w-2xl max-h-[95vh] bg-white dark:bg-gray-800 shadow-2xl rounded-[2.5rem] flex flex-col animate-in zoom-in-95 duration-300 overflow-hidden border border-gray-100 dark:border-gray-700">
                        {/* Header */}
                        <div className="p-8 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm sticky top-0 z-10">
                            <div className="flex items-center space-x-6">
                                <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-blue-100 dark:shadow-none overflow-hidden relative group">
                                    {selectedDriver.profileImage ? (
                                        <img src={selectedDriver.profileImage} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                    ) : (
                                        <span>{selectedDriver.name?.charAt(0) || 'D'}</span>
                                    )}
                                    <div className="absolute inset-0 bg-blue-600/10 dark:bg-transparent"></div>
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-gray-800 dark:text-gray-100 tracking-tight">{selectedDriver.name || 'Driver Details'}</h2>
                                    <div className="flex items-center gap-3">
                                        <p className="text-sm text-gray-400 dark:text-gray-500 font-bold">{selectedDriver.phone || 'No phone'}</p>
                                        <span className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-widest rounded-lg border ${selectedDriver.adminVerified
                                            ? 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 border-green-100 dark:border-green-900/20'
                                            : 'bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 border-orange-100 dark:border-orange-900/20'
                                            }`}>
                                            {selectedDriver.adminVerified ? 'Verified Pilot' : 'Pending Verification'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={closeDriverModal}
                                className="p-3 text-gray-400 dark:text-gray-500 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-2xl transition-all"
                            >
                                <X className="w-8 h-8" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-8 md:p-10 space-y-10">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="flex items-center space-x-4 p-5 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800 transition-all group">
                                    <div className="p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm dark:shadow-none group-hover:scale-110 transition-transform">
                                        <Phone className="w-5 h-5 text-blue-500" />
                                    </div>
                                    <div>
                                        <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.15em] mb-0.5">Contact Number</p>
                                        <p className="text-sm font-black text-gray-700 dark:text-gray-200">{selectedDriver.phone || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4 p-5 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800 transition-all group">
                                    <div className="p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm dark:shadow-none group-hover:scale-110 transition-transform">
                                        <Mail className="w-5 h-5 text-blue-500" />
                                    </div>
                                    <div>
                                        <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.15em] mb-0.5">Email Address</p>
                                        <p className="text-sm font-black text-gray-700 dark:text-gray-200">{selectedDriver.email || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4 p-5 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800 transition-all group">
                                    <div className="p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm dark:shadow-none group-hover:scale-110 transition-transform">
                                        <MapPin className="w-5 h-5 text-blue-500" />
                                    </div>
                                    <div>
                                        <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.15em] mb-0.5">Main Operation Base</p>
                                        <p className="text-sm font-black text-gray-700 dark:text-gray-200">{selectedDriver.address || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4 p-5 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800 transition-all group">
                                    <div className="p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm dark:shadow-none group-hover:scale-110 transition-transform">
                                        <Truck className="w-5 h-5 text-blue-500" />
                                    </div>
                                    <div>
                                        <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.15em] mb-0.5">Vehicle Identity</p>
                                        <p className="text-sm font-black text-gray-700 dark:text-gray-200 uppercase tracking-tight">
                                            {selectedDriver.vehicleType || 'N/A'} • {selectedDriver.vehicleNumber || 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 bg-blue-50/30 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-[2rem] flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className={`w-3 h-3 rounded-full ${selectedDriver.adminVerified ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                                    <p className="text-xs font-black text-gray-600 dark:text-gray-300 uppercase tracking-widest">
                                        Current Status: {selectedDriver.adminVerified ? 'Active Service' : 'Awaiting Review'}
                                    </p>
                                </div>
                                <button className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline transition-all">
                                    Full History
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Earning;
