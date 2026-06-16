import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
    Search,
    ShoppingBag,
    MoreVertical,
    MapPin,
    Clock,
    X,
    Truck,
    User,
    Phone,
    Mail,
    Calendar,
    Weight,
    Maximize,
    AlertCircle,
    FileText,
    CreditCard,
    Navigation,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('All');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 16;

    useEffect(() => {
        fetchOrders();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const response = await api.get('/order/all');
            const orderData = response.data.orders || [];
            setOrders(orderData);
            setError(null);
        } catch (err) {
            console.error('Error fetching orders:', err);
            setError('Failed to fetch orders.');
            // Mock data based on user provided JSON
            setOrders([
                {
                    _id: "demo_order_1",
                    pickupLocation: "Surat",
                    dropLocation: "Ahmedabad",
                    totalFare: 3890,
                    status: "pending",
                    createdAt: new Date().toISOString(),
                    vehicleSnapshot: { name: "Tempo", image: "http://192.168.29.245:4000/upload1771220305961.jpg" },
                    userId: { name: "User", phone: "9773127207" }
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const tabs = ['All', 'pending', 'accepted', 'confirmed', 'completed', 'cancelled'];
    const filteredOrders = activeTab === 'All' ? orders : orders.filter(o => o.status === activeTab);

    // Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentOrders = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    const openDetails = (order) => {
        setSelectedOrder(order);
        setIsModalOpen(true);
    };

    const closeDetails = () => {
        setSelectedOrder(null);
        setIsModalOpen(false);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 italic tracking-tight">Order Dispatch <span className="text-blue-600">Panel</span></h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Monitor live trips and manage booking assignments</p>
                </div>
                <div className="flex gap-2">
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center space-x-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 dark:shadow-none text-sm font-bold">
                        <ShoppingBag className="w-4 h-4" />
                        <span>Create Manual Order</span>
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto scrollbar-hide">
                {tabs.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-3 text-sm font-bold transition-all whitespace-nowrap capitalize ${activeTab === tab
                            ? 'border-b-2 border-blue-600 text-blue-600'
                            : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                            }`}
                    >
                        {tab}
                        <span className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === tab
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                            }`}>
                            {tab === 'All' ? orders.length : orders.filter(o => o.status === tab).length}
                        </span>
                    </button>
                ))}
            </div>

            {/* Orders Grid/List */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {loading ? (
                    [1, 2, 3, 4].map(i => (
                        <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm animate-pulse h-48"></div>
                    ))
                ) : (
                    currentOrders.map((order) => (
                        <div key={order._id} className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-xl dark:hover:shadow-none transition-all duration-300 relative overflow-hidden group">
                            {/* Status Ribbon */}
                            <div className={`absolute top-0 right-0 px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-bl-2xl capitalize ${order.status === 'pending' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' :
                                order.status === 'accepted' || order.status === 'confirmed' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                                    order.status === 'completed' ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                                }`}>
                                {order.status}
                            </div>

                            <div className="flex justify-between items-start mb-6">
                                <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center font-bold text-lg shadow-inner">
                                        {order.vehicleSnapshot?.name?.charAt(0) || 'O'}
                                    </div>
                                    <div>
                                        <h4 className="font-black text-gray-800 dark:text-gray-100 text-base leading-tight">#{order._id.slice(-6).toUpperCase()}</h4>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-tight">{order.userId?.name || 'Customer'}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-black text-gray-900 dark:text-gray-100">₹{order.totalFare}</p>
                                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold flex items-center justify-end gap-1 uppercase tracking-tighter">
                                        <Clock className="w-3 h-3" /> {formatDate(order.createdAt)}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4 relative px-2">
                                {/* Vertical Line */}
                                <div className="absolute left-[13px] top-4 bottom-4 w-px border-l-2 border-dashed border-gray-100 dark:border-gray-700"></div>

                                <div className="flex items-start space-x-5">
                                    <div className="w-3 h-3 rounded-full bg-blue-500 border-2 border-white dark:border-gray-800 shadow-md z-10 shrink-0 mt-1"></div>
                                    <div className="min-w-0">
                                        <p className="text-gray-400 dark:text-gray-500 font-black uppercase text-[9px] tracking-widest mb-0.5">Pickup Point</p>
                                        <p className="text-gray-700 dark:text-gray-300 font-bold text-xs truncate leading-relaxed">{order.pickupLocation}</p>
                                    </div>
                                </div>

                                <div className="flex items-start space-x-5">
                                    <div className="w-3 h-3 rounded-full bg-green-500 border-2 border-white dark:border-gray-800 shadow-md z-10 shrink-0 mt-1"></div>
                                    <div className="min-w-0">
                                        <p className="text-gray-400 dark:text-gray-500 font-black uppercase text-[9px] tracking-widest mb-0.5">Drop Destination</p>
                                        <p className="text-gray-700 dark:text-gray-300 font-bold text-xs truncate leading-relaxed">{order.dropLocation}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 pt-5 border-t border-gray-50 dark:border-gray-700 flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <span className="px-3 py-1 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-[9px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide border border-gray-100 dark:border-gray-700">
                                        {order.vehicleSnapshot?.name}
                                    </span>
                                    {order.fragileItem && (
                                        <span className="px-3 py-1 bg-red-50 dark:bg-red-900/20 rounded-lg text-[9px] font-bold text-red-600 dark:text-red-400 flex items-center gap-1.5 border border-red-100 dark:border-red-900/30">
                                            <AlertCircle className="w-3 h-3" /> Fragile
                                        </span>
                                    )}
                                </div>
                                <div className="flex space-x-2">
                                    <button
                                        onClick={() => openDetails(order)}
                                        className="text-xs font-black text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 px-5 py-2.5 bg-blue-50 dark:bg-blue-900/20 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all border border-blue-100 dark:border-blue-900/30"
                                    >
                                        View Details
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between bg-white dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm mt-8">
                    <div className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                        Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredOrders.length)} of {filteredOrders.length}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => paginate(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`p-2.5 rounded-xl border transition-all ${currentPage === 1
                                ? 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-300 dark:text-gray-700 cursor-not-allowed'
                                : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-blue-500 hover:text-blue-600'
                                }`}
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>

                        <div className="flex items-center gap-1 mx-2">
                            {[...Array(totalPages)].map((_, i) => {
                                // Simple logic to show current, first, last, and surrounding pages if many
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
                            className={`p-2.5 rounded-xl border transition-all ${currentPage === totalPages
                                ? 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-300 dark:text-gray-700 cursor-not-allowed'
                                : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-blue-500 hover:text-blue-600'
                                }`}
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}

            {/* Order Details Modal */}
            {isModalOpen && selectedOrder && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md transition-opacity">
                    <div className="w-full max-w-2xl max-h-[95vh] bg-white dark:bg-gray-800 shadow-2xl rounded-[2.5rem] flex flex-col animate-in zoom-in-95 duration-300 overflow-hidden border border-gray-100 dark:border-gray-700">
                        {/* Header */}
                        <div className="p-8 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm sticky top-0 z-10">
                            <div className="flex items-center space-x-5">
                                <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-xl font-bold shadow-xl shadow-blue-100 dark:shadow-none">
                                    <Truck className="w-7 h-7" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-gray-800 dark:text-gray-100 tracking-tight">Order #{selectedOrder._id.slice(-8).toUpperCase()}</h2>
                                    <p className="text-xs text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">{formatDate(selectedOrder.createdAt)}</p>
                                </div>
                            </div>
                            <button
                                onClick={closeDetails}
                                className="p-3 text-gray-400 dark:text-gray-500 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-2xl transition-all"
                            >
                                <X className="w-7 h-7" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-8 md:p-10 space-y-10">
                            {/* Status & Fare Banner */}
                            <div className="flex flex-wrap gap-6 items-center justify-between p-6 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-700">
                                <div className="flex items-center gap-4">
                                    <div className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest ${selectedOrder.status === 'pending' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' :
                                        selectedOrder.status === 'accepted' || selectedOrder.status === 'confirmed' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                                            selectedOrder.status === 'completed' ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                                        }`}>
                                        {selectedOrder.status}
                                    </div>
                                    <span className="text-gray-300 dark:text-gray-700">|</span>
                                    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                                        <Navigation className="w-4 h-4" />
                                        <span className="text-sm font-black tracking-tight">{selectedOrder.distance} km</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.2em] leading-none mb-1.5">Total Fare</p>
                                    <p className="text-3xl font-black text-gray-800 dark:text-gray-100">₹{selectedOrder.totalFare}</p>
                                </div>
                            </div>

                            {/* Trip Info */}
                            <div className="space-y-6">
                                <h3 className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] px-1">Trip Details</h3>
                                <div className="relative space-y-10 px-2">
                                    <div className="absolute left-[9px] top-2 bottom-2 w-0.5 border-l-2 border-dashed border-gray-100 dark:border-gray-700 z-0"></div>

                                    <div className="relative flex items-start gap-6 z-10">
                                        <div className="w-5 h-5 rounded-full bg-blue-500 border-4 border-white dark:border-gray-800 shadow-lg mt-1 shrink-0"></div>
                                        <div>
                                            <p className="text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.15em] mb-1.5">Pickup Location</p>
                                            <p className="text-base font-bold text-gray-800 dark:text-gray-200 leading-snug">{selectedOrder.pickupLocation}</p>
                                        </div>
                                    </div>

                                    <div className="relative flex items-start gap-6 z-10">
                                        <div className="w-5 h-5 rounded-full bg-green-500 border-4 border-white dark:border-gray-800 shadow-lg mt-1 shrink-0"></div>
                                        <div>
                                            <p className="text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.15em] mb-1.5">Drop Destination</p>
                                            <p className="text-base font-bold text-gray-800 dark:text-gray-200 leading-snug">{selectedOrder.dropLocation}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Customer Info */}
                                <div className="space-y-4">
                                    <h3 className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] px-1">Customer Info</h3>
                                    <div className="p-6 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-[2rem] shadow-sm space-y-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex items-center justify-center shadow-inner">
                                                <User className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="text-base font-black text-gray-800 dark:text-gray-100">{selectedOrder.userId?.name || selectedOrder.contactInfo?.name || 'Guest User'}</p>
                                                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">ID: {selectedOrder.userId?._id?.slice(-6)}</p>
                                            </div>
                                        </div>
                                        <div className="space-y-3 pt-1">
                                            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400 font-bold">
                                                <Phone className="w-4 h-4 text-blue-500" />
                                                <span>{selectedOrder.contactInfo?.phone || selectedOrder.userId?.phone}</span>
                                            </div>
                                            {(selectedOrder.contactInfo?.email || selectedOrder.userId?.email) && (
                                                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400 font-bold">
                                                    <Mail className="w-4 h-4 text-blue-500" />
                                                    <span className="truncate">{selectedOrder.contactInfo?.email || selectedOrder.userId?.email}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Load Info */}
                                <div className="space-y-4">
                                    <h3 className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] px-1">Vehicle & Load</h3>
                                    <div className="p-6 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-[2rem] shadow-sm space-y-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-2xl flex items-center justify-center font-black text-lg shadow-inner">
                                                {selectedOrder.vehicleSnapshot?.name?.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-base font-black text-gray-800 dark:text-gray-100">{selectedOrder.vehicleSnapshot?.name}</p>
                                                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">Type: Heavy Carrier</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4 pt-1">
                                            <div className="space-y-1">
                                                <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest">Load</p>
                                                <p className="text-xs font-black text-gray-700 dark:text-gray-300">{selectedOrder.loadType || 'General'}</p>
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest">Weight</p>
                                                <p className="text-xs font-black text-gray-700 dark:text-gray-300">{selectedOrder.weight ? `${selectedOrder.weight} kg` : 'N/A'}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Driver Info Section */}
                            {selectedOrder.driverId && (
                                <div className="space-y-4">
                                    <h3 className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] px-1">Assigned Pilot</h3>
                                    <div className="p-6 bg-blue-50/30 dark:bg-blue-900/10 border border-blue-100/50 dark:border-blue-900/20 rounded-[2rem] shadow-sm space-y-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                                                <User className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="text-base font-black text-gray-800 dark:text-gray-100">
                                                    {typeof selectedOrder.driverId === 'object' ? selectedOrder.driverId.name : 'Assigned Pilot'}
                                                </p>
                                                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">
                                                    {typeof selectedOrder.driverId === 'object' ? `ID: ${selectedOrder.driverId._id?.slice(-8).toUpperCase()}` : `ID: ${selectedOrder.driverId.slice(-8).toUpperCase()}`}
                                                </p>
                                            </div>
                                        </div>

                                        {typeof selectedOrder.driverId === 'object' && (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                                                <div className="space-y-3">
                                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400 font-bold">
                                                        <Phone className="w-4 h-4 text-blue-500" />
                                                        <span>{selectedOrder.driverId.phone}</span>
                                                    </div>
                                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400 font-bold">
                                                        <Mail className="w-4 h-4 text-blue-500" />
                                                        <span className="truncate">{selectedOrder.driverId.email}</span>
                                                    </div>
                                                </div>
                                                <div className="space-y-3">
                                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400 font-bold">
                                                        <Truck className="w-4 h-4 text-blue-500" />
                                                        <span>{selectedOrder.driverId.vehicleNumber}</span>
                                                    </div>
                                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400 font-bold">
                                                        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-lg text-[10px] uppercase font-black tracking-widest">
                                                            {selectedOrder.driverId.vehicleType}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Additional Info */}
                            {selectedOrder.specialInstruction && (
                                <div className="p-6 bg-red-50/50 dark:bg-red-900/10 border border-red-100/30 dark:border-red-900/10 rounded-2xl">
                                    <h4 className="text-[10px] text-red-500 dark:text-red-400 font-black uppercase tracking-[0.2em] mb-1.5 flex items-center gap-2">
                                        <AlertCircle className="w-3.5 h-3.5" /> Instruction
                                    </h4>
                                    <p className="text-sm text-red-700 dark:text-red-300 font-bold leading-relaxed">{selectedOrder.specialInstruction}</p>
                                </div>
                            )}

                            {/* Trip Timeline / Created At Info */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="p-5 bg-gray-50 dark:bg-gray-700/30 rounded-[2rem] border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center text-center">
                                    <Calendar className="w-5 h-5 text-gray-400 mb-2" />
                                    <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest mb-0.5">Created</p>
                                    <p className="text-xs font-bold text-gray-800 dark:text-gray-200">{formatDate(selectedOrder.createdAt)}</p>
                                </div>
                                <div className="p-5 bg-gray-50 dark:bg-gray-700/30 rounded-[2rem] border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center text-center">
                                    <Maximize className="w-5 h-5 text-gray-400 mb-2" />
                                    <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest mb-0.5">Size</p>
                                    <p className="text-xs font-bold text-gray-800 dark:text-gray-200">{selectedOrder.loadDimension || 'N/A'}</p>
                                </div>
                                <div className="p-5 bg-gray-50 dark:bg-gray-700/30 rounded-[2rem] border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center text-center">
                                    <CreditCard className="w-5 h-5 text-gray-400 mb-2" />
                                    <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest mb-0.5">Rate</p>
                                    <p className="text-xs font-black text-gray-800 dark:text-gray-200">₹{selectedOrder.vehicleSnapshot?.perKmRate}/km</p>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="pt-8 border-t border-gray-100 dark:border-gray-700 grid grid-cols-2 gap-5">
                                {selectedOrder.status === 'pending' ? (
                                    <>
                                        <button className="bg-blue-600 text-white py-5 rounded-[1.5rem] font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 dark:shadow-none active:scale-[0.98]">
                                            Accept Order
                                        </button>
                                        <button className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 py-5 rounded-[1.5rem] font-black hover:bg-red-100 dark:hover:bg-red-900/40 transition-all border border-red-100 dark:border-red-900/10 active:scale-[0.98]">
                                            Cancel Order
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-200 py-5 rounded-[1.5rem] font-black hover:bg-gray-200 dark:hover:bg-gray-600 transition-all border border-gray-200 dark:border-gray-600 active:scale-[0.98]">
                                            Update Status
                                        </button>
                                        <button className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 py-5 rounded-[1.5rem] font-black hover:bg-red-100 dark:hover:bg-red-900/40 transition-all border border-red-100 dark:border-red-900/10 active:scale-[0.98]">
                                            Refund Details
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

export default Orders;
