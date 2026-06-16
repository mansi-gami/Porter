import React, { useState, useEffect } from 'react';
import {
    Bell,
    Search,
    Filter,
    Plus,
    User,
    Truck,
    Send,
    Clock,
    CheckCircle2,
    X,
    MessageSquare,
    Users,
    AlertCircle,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import api from '../utils/api';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState('all'); // 'all', 'user', 'driver'
    const [formData, setFormData] = useState({ title: '', message: '' });
    const [sending, setSending] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 20;

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await api.get('/notification/all');
            // Fetching all notifications as requested
            setNotifications(response.data.notifications || []);
            setError(null);
        } catch (err) {
            console.error('Error fetching notifications:', err);
            setError('Failed to fetch notifications.');
            // Fallback for UI visualization
            setNotifications([
                { _id: '1', title: 'System Maintenance', message: 'The platform will be down for 2 hours tonight.', type: 'all', createdAt: new Date() },
                { _id: '2', title: 'New Registration', message: 'A new driver has registered in your area.', type: 'driver', createdAt: new Date(Date.now() - 3600000) },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            await api.put(`/notification/read/${id}`);
            // Update local state to reflect 'Read' status without removing from page
            setNotifications(prev => prev.map(n =>
                n._id === id ? { ...n, isRead: true } : n
            ));
        } catch (error) {
            console.error("Error marking notification as read:", error);
        }
    };

    const handleOpenModal = (type) => {
        setModalType(type);
        setFormData({ title: '', message: '' });
        setIsModalOpen(true);
    };

    const handleSendNotification = async (e) => {
        e.preventDefault();
        setSending(true);
        try {
            // Placeholder endpoints based on standard naming conventions
            const endpoint = modalType === 'all' ? '/notification/sendall' :
                modalType === 'driver' ? '/notification/sendalldrivers' :
                    '/notification/send';

            await api.post(endpoint, formData);
            setIsModalOpen(false);
            fetchNotifications(); // Refresh list
            showToast(`Notification sent to ${modalType === 'all' ? 'everyone' : modalType + 's'} successfully!`, 'success');
        } catch (err) {
            console.error('Error sending notification:', err);
            showToast('Failed to send notification. Please check backend integration.', 'error');
        } finally {
            setSending(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ ...toast, show: false }), 4000);
    };

    const filteredNotifications = notifications.filter(n =>
        n.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.type?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredNotifications.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
        // Scroll list to top when changing page
        document.querySelector('.overflow-x-auto')?.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 dark:text-gray-100 tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-100 dark:shadow-none">
                            <Bell className="w-6 h-6" />
                        </div>
                        Broadcast <span className="text-blue-600">Center</span>
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">Manage platform notifications and targeted communication channels.</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        onClick={() => handleOpenModal('driver')}
                        className="flex-1 sm:flex-none flex items-center justify-center space-x-2 px-5 py-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl text-[11px] font-black uppercase tracking-widest text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm active:scale-95"
                    >
                        <Truck className="w-4 h-4 text-orange-500" />
                        <span>Send Driver Push</span>
                    </button>
                    <button
                        onClick={() => handleOpenModal('user')}
                        className="flex-1 sm:flex-none flex items-center justify-center space-x-2 px-5 py-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl text-[11px] font-black uppercase tracking-widest text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all shadow-sm active:scale-95"
                    >
                        <User className="w-4 h-4 text-purple-500" />
                        <span>Send User Push</span>
                    </button>
                    <button
                        onClick={() => handleOpenModal('all')}
                        className="flex-1 sm:flex-none flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 dark:shadow-none active:scale-95"
                    >
                        <Send className="w-4 h-4" />
                        <span>Broadcast All</span>
                    </button>
                </div>
            </div>

            {/* List Section */}
            <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
                <div className="p-8 border-b border-gray-50 dark:border-gray-700 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="relative w-full md:w-96">
                        <Search className="w-4 h-4 absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                        <input
                            type="text"
                            placeholder="Search broadcasts..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3.5 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-500/10 focus:bg-white dark:focus:bg-gray-900 dark:text-gray-100 transition-all font-medium"
                        />
                    </div>
                </div>

                <div className="flex-1">
                    {loading ? (
                        <div className="p-20 text-center space-y-4 animate-pulse">
                            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-full mx-auto"></div>
                            <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Loading logs...</p>
                        </div>
                    ) : filteredNotifications.length === 0 ? (
                        <div className="p-20 text-center flex flex-col items-center gap-4">
                            <div className="w-20 h-20 bg-gray-50 dark:bg-gray-900 rounded-[2rem] flex items-center justify-center text-gray-300">
                                <MessageSquare className="w-10 h-10" />
                            </div>
                            <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">No broadcast history found</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-gray-50/50 dark:bg-gray-900/50 text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.2em]">
                                        <th className="px-10 py-6">Notification Detail</th>
                                        <th className="px-10 py-6 text-center">Target</th>
                                        <th className="px-10 py-6">Sent At</th>
                                        <th className="px-10 py-5 text-right" style={{ marginRight: "20px" }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                                    {currentItems.map((n) => (
                                        <tr key={n._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-all duration-300">
                                            <td className="px-10 py-6 max-w-md">
                                                <div className="flex items-start gap-5">
                                                    <div className={`p-3 rounded-2xl shrink-0 ${n.type === 'driver' ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-500' :
                                                        n.type === 'user' ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-500' :
                                                            'bg-blue-50 dark:bg-blue-900/20 text-blue-500'
                                                        }`}>
                                                        <Bell className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <h4 className="text-sm font-black text-gray-800 dark:text-gray-100 uppercase tracking-tight mb-1">{n.title}</h4>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium leading-relaxed">{n.message}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <div className="flex justify-center">
                                                    <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${n.type === 'driver' ? 'bg-orange-50 dark:bg-orange-900/10 text-orange-600 border-orange-100 dark:border-orange-900/30' :
                                                        n.type === 'user' ? 'bg-purple-50 dark:bg-purple-900/10 text-purple-600 border-purple-100 dark:border-purple-900/30' :
                                                            'bg-blue-50 dark:bg-blue-900/10 text-blue-600 border-blue-100 dark:border-blue-900/30'
                                                        }`}>
                                                        {n.type || 'all'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6">
                                                <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
                                                    <Clock className="w-4 h-4" />
                                                    <span className="text-xs font-bold">{formatDate(n.createdAt)}</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-6 text-right">
                                                {n.isRead ? (
                                                    <div className="flex items-center justify-end gap-2 text-green-600 font-black text-[10px] uppercase tracking-widest">
                                                        <CheckCircle2 className="w-4 h-4" />
                                                        Read
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => handleMarkAsRead(n._id)}
                                                        className="flex items-center justify-end gap-2 text-blue-600 hover:text-blue-700 font-black text-[10px] uppercase tracking-widest transition-colors group"
                                                    >
                                                        <Bell className="w-4 h-4 group-hover:animate-bounce" />
                                                        Unread (Mark Read)
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Pagination Footer */}
                {totalPages > 1 && (
                    <div className="px-8 py-6 border-t border-gray-50 dark:border-gray-700 flex items-center justify-between bg-gray-50/30 dark:bg-gray-900/30">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                            Showing <span className="text-gray-900 dark:text-gray-100">{indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredNotifications.length)}</span> of <span className="text-gray-900 dark:text-gray-100">{filteredNotifications.length}</span> Logs
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="p-2.5 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95 shadow-sm"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>

                            <div className="flex items-center gap-1">
                                {[...Array(totalPages)].map((_, i) => (
                                    <button
                                        key={i + 1}
                                        onClick={() => handlePageChange(i + 1)}
                                        className={`w-10 h-10 rounded-xl text-[11px] font-black transition-all active:scale-95 ${currentPage === i + 1
                                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-100 dark:shadow-none'
                                            : 'bg-white dark:bg-gray-800 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-100 dark:border-gray-700'
                                            }`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="p-2.5 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95 shadow-sm"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Broadcast Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="w-full max-w-xl bg-white dark:bg-gray-800 rounded-[3rem] shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-10 pb-0 flex justify-between items-start">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 dark:text-gray-100 uppercase tracking-tight italic">
                                    Send <span className="text-blue-600">{modalType}</span> Notification
                                </h2>
                                <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">This will be sent as a push notification.</p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-2xl transition-all">
                                <X className="w-6 h-6 text-gray-400" />
                            </button>
                        </div>

                        <form onSubmit={handleSendNotification} className="p-10 space-y-8">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-2">Notification Title</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="Enter headline..."
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 dark:bg-gray-950 border border-transparent focus:border-blue-500 dark:focus:border-blue-500 rounded-[1.5rem] outline-none transition-all font-bold text-gray-800 dark:text-gray-100 shadow-inner"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-2">Main Message</label>
                                    <textarea
                                        required
                                        rows="4"
                                        placeholder="Compose your broadcast message..."
                                        value={formData.message}
                                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 dark:bg-gray-950 border border-transparent focus:border-blue-500 dark:focus:border-blue-500 rounded-[1.5rem] outline-none transition-all font-bold text-gray-800 dark:text-gray-100 shadow-inner resize-none"
                                    ></textarea>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={sending}
                                className="w-full py-5 bg-blue-600 text-white rounded-[2rem] font-black uppercase tracking-widest text-sm hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 dark:shadow-none active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50"
                            >
                                {sending ? (
                                    <>
                                        <Clock className="w-5 h-5 animate-spin" />
                                        Transmitting...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-5 h-5" />
                                        Dispatch Notification
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Toast Notification */}
            {toast.show && (
                <div className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-[200] px-8 py-4 rounded-[2rem] shadow-2xl border flex items-center gap-4 animate-in slide-in-from-bottom-5 duration-500 ${toast.type === 'success'
                    ? 'bg-white dark:bg-gray-800 border-green-100 dark:border-green-900/30 text-green-600'
                    : 'bg-white dark:bg-gray-800 border-red-100 dark:border-red-900/30 text-red-600'
                    }`}>
                    {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                    <span className="text-xs font-black uppercase tracking-widest">{toast.message}</span>
                    <button onClick={() => setToast({ ...toast, show: false })} className="p-1 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg">
                        <X className="w-4 h-4 text-gray-400" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default Notifications;
