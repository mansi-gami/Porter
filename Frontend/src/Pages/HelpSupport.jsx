import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
    HelpCircle,
    MessageCircle,
    Phone,
    Mail,
    RefreshCw,
    Loader2,
    AlertCircle,
    CheckCircle2,
    Clock,
    Send,
    User,
    ShieldCheck,
    Search,
    Filter,
    X,
    MessageSquare,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

const HelpSupport = () => {
    const [queries, setQueries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [replyModal, setReplyModal] = useState({ show: false, query: null });
    const [replyText, setReplyText] = useState('');
    const [sendingReply, setSendingReply] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 15;

    useEffect(() => {
        fetchQueries();
    }, []);

    const fetchQueries = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await api.get('/help/all');
            console.log('Help API Response:', response.data);

            // Per JSON: Main array is in "helpSupports"
            const data = response.data.helpSupports ||
                response.data.helpRequests ||
                (Array.isArray(response.data) ? response.data : []);

            setQueries(data);
            console.log('Queries state successfully updated with:', data.length, 'items');
        } catch (err) {
            console.error('Error fetching help requests:', err);
            setError(`Failed to load data: ${err.message || 'Unknown error'}`);
        } finally {
            setLoading(false);
        }
    };

    const handleReply = async (e) => {
        e.preventDefault();
        if (!replyText.trim() || !replyModal.query) return;

        try {
            setSendingReply(true);
            const response = await api.put(`/help/admin/reply/${replyModal.query._id}`, {
                reply: replyText
            });

            if (response.data) {
                // Update local state to reflect the reply
                setQueries(queries.map(q =>
                    q._id === replyModal.query._id
                        ? { ...q, reply: replyText, status: 'replied' }
                        : q
                ));
                setReplyModal({ show: false, query: null });
                setReplyText('');
            }
        } catch (err) {
            console.error('Error sending reply:', err);
            alert('Failed to send reply. Please try again.');
        } finally {
            setSendingReply(false);
        }
    };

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

    const filteredQueries = queries.filter(q => {
        const search = searchTerm.toLowerCase();
        return (
            q.name?.toLowerCase().includes(search) ||
            q.userId?.name?.toLowerCase().includes(search) ||
            q.email?.toLowerCase().includes(search) ||
            q.userId?.email?.toLowerCase().includes(search) ||
            q.description?.toLowerCase().includes(search) ||
            q.message?.toLowerCase().includes(search)
        );
    });

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    // Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentQueries = filteredQueries.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredQueries.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    const stats = {
        total: queries.length,
        pending: queries.filter(q => q.status !== 'resolved' && !q.reply).length,
        resolved: queries.filter(q => q.status === 'resolved' || q.reply).length
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-gray-800 dark:text-gray-100 italic tracking-tight uppercase">Help & <span className="text-blue-600">Support</span></h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm font-bold mt-1 tracking-wide">Customer assistance and administrative guidance system</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={fetchQueries}
                        className="p-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl text-gray-400 hover:text-blue-600 transition-all hover:scale-105 active:scale-95 shadow-sm"
                        title="Refresh Data"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin text-blue-600" /> : <RefreshCw className="w-5 h-5" />}
                    </button>
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-2xl flex items-center gap-3 shadow-lg shadow-blue-100 dark:shadow-none font-black text-xs uppercase tracking-widest">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Admin Terminal</span>
                    </div>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'All Queries', value: stats.total, icon: HelpCircle, color: 'text-blue-600', bg: 'bg-blue-50', sub: 'Total Received' },
                    { label: 'Unreplied', value: stats.pending, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50', sub: 'Pending Action' },
                    { label: 'Resolved', value: stats.resolved, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50', sub: 'Closed Tickets' }
                ].map((stat, i) => (
                    <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-500 group border-b-4 hover:border-b-blue-600">
                        <div className="flex items-start justify-between mb-4">
                            <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 duration-500 shadow-inner`}>
                                <stat.icon className="w-5 h-5" />
                            </div>
                            <span className="text-[9px] font-black uppercase tracking-tighter text-gray-400 bg-gray-50 dark:bg-gray-900 px-2 py-1 rounded-lg">{stat.sub}</span>
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-1 text-gray-400 group-hover:text-blue-600 transition-colors">{stat.label}</p>
                        <h3 className="text-3xl font-black text-gray-800 dark:text-gray-100 tracking-tighter tabular-nums">{stat.value}</h3>
                    </div>
                ))}
            </div>

            {/* Support Inbox */}
            <div className="bg-white dark:bg-gray-800 rounded-[3rem] border border-gray-100 dark:border-gray-700 shadow-2xl shadow-gray-200/50 dark:shadow-none overflow-hidden">
                <div className="p-8 border-b border-gray-50 dark:border-gray-700 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-b from-gray-50/50 to-white dark:from-gray-900/50 dark:to-gray-800">
                    <div className="relative w-full md:w-96">
                        <Search className="w-4.5 h-4.5 absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 dark:text-gray-500" />
                        <input
                            type="text"
                            placeholder="Find by name, email or topic..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-14 pr-6 py-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/50 dark:text-gray-100 transition-all font-bold placeholder:text-gray-300"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Status: {loading ? 'Syncing...' : 'Connected'}</span>
                    </div>
                </div>

                <div className="divide-y divide-gray-50 dark:divide-gray-700">
                    {loading ? (
                        [1, 2, 3].map(i => (
                            <div key={i} className="p-8 animate-pulse flex flex-col gap-4">
                                <div className="h-6 w-48 bg-gray-100 dark:bg-gray-700 rounded-lg"></div>
                                <div className="h-4 w-96 bg-gray-50 dark:bg-gray-800 rounded-lg"></div>
                            </div>
                        ))
                    ) : error ? (
                        <div className="p-20 text-center flex flex-col items-center gap-4">
                            <AlertCircle className="w-12 h-12 text-red-500" />
                            <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">{error}</p>
                            <button onClick={fetchQueries} className="mt-4 px-8 py-3 bg-blue-600 text-white rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">Reconnect</button>
                        </div>
                    ) : filteredQueries.length === 0 ? (
                        <div className="p-20 text-center flex flex-col items-center opacity-30 gap-4">
                            <MessageSquare className="w-16 h-16 text-gray-400" />
                            <p className="text-xs font-black uppercase tracking-[0.3em]">No help requests found</p>
                        </div>
                    ) : (
                        currentQueries.map((query) => (
                            <div key={query._id} className="p-8 hover:bg-blue-50/20 dark:hover:bg-blue-900/5 transition-all group relative border-l-4 border-transparent hover:border-blue-600">
                                <div className="flex flex-col lg:flex-row justify-between gap-6">
                                    <div className="space-y-3 flex-1">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-900 flex items-center justify-center text-gray-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-all">
                                                <User className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-black text-gray-800 dark:text-gray-100 uppercase tracking-tighter">
                                                    {query.name || query.userId?.name || query.user?.name || 'Anonymous User'}
                                                </h4>
                                                <p className="text-[10px] text-gray-400 font-bold">
                                                    {query.email || query.userId?.email || query.user?.email || 'No Email Provided'}
                                                </p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${query.reply
                                                ? 'bg-green-50 text-green-600 border-green-100'
                                                : 'bg-orange-50 text-orange-600 border-orange-100 animate-pulse'
                                                }`}>
                                                {query.reply ? 'Resolved' : 'Awaiting Reply'}
                                            </span>
                                        </div>
                                        <div className="pl-14">
                                            <h5 className="text-xs font-black text-gray-600 dark:text-gray-300 uppercase tracking-tight mb-1">{query.description || 'No Description Available'}</h5>
                                            {query.phone || query.userId?.phone ? (
                                                <p className="text-[10px] text-blue-500 font-bold mb-2 flex items-center gap-1">
                                                    <Phone className="w-3 h-3" />
                                                    {query.phone || query.userId?.phone}
                                                </p>
                                            ) : null}
                                        </div>

                                        {query.reply && (
                                            <div className="pl-14 mt-4">
                                                <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-700 relative">
                                                    <span className="absolute -top-3 left-4 bg-white dark:bg-gray-800 px-2 py-0.5 text-[8px] font-black text-blue-600 uppercase tracking-widest border border-gray-100 dark:border-gray-700 rounded-md">Admin Reply</span>
                                                    <p className="text-xs text-gray-600 dark:text-gray-300 font-bold leading-relaxed">{query.reply}</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex flex-col lg:items-end justify-between">
                                        <div className="text-[10px] text-gray-400 font-bold flex items-center gap-2">
                                            <Clock className="w-3.5 h-3.5" />
                                            {formatDate(query.createdAt)}
                                        </div>
                                        {!query.reply && (
                                            <button
                                                onClick={() => setReplyModal({ show: true, query })}
                                                className="mt-4 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-200 transition-all flex items-center gap-2 group/btn active:scale-95"
                                            >
                                                <Send className="w-3.5 h-3.5 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                                                Send Reply
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Pagination Controls */}
                {!loading && !error && totalPages > 1 && (
                    <div className="p-8 border-t border-gray-50 dark:border-gray-700 flex flex-col md:flex-row items-center justify-between gap-6 bg-gray-50/30 dark:bg-gray-900/30">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                            Showing <span className="text-gray-600 dark:text-gray-300">
                                {filteredQueries.length > 0 ? indexOfFirstItem + 1 : 0}-{Math.min(indexOfLastItem, filteredQueries.length)}
                            </span> of {filteredQueries.length} support requests
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => paginate(currentPage - 1)}
                                disabled={currentPage === 1}
                                className={`p-2.5 rounded-xl border transition-all ${currentPage === 1
                                    ? 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-300 dark:text-gray-700 cursor-not-allowed'
                                    : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-blue-500 hover:text-blue-600 font-bold'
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
                                className={`p-2.5 rounded-xl border transition-all ${currentPage === totalPages
                                    ? 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-300 dark:text-gray-700 cursor-not-allowed'
                                    : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-blue-500 hover:text-blue-600 font-bold'
                                    }`}
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Simple Contact Cards at Bottom */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-6 group hover:shadow-md transition-all">
                    <div className="w-14 h-14 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform">
                        <Phone className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-gray-800 dark:text-gray-100 uppercase tracking-tight">Direct Emergency Line</h3>
                        <p className="text-xs font-bold text-gray-500 dark:text-gray-400">+91 1800-PORTER-HELP</p>
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-8 rounded-[2rem] border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-6 group hover:shadow-md transition-all">
                    <div className="w-14 h-14 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform">
                        <Mail className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-gray-800 dark:text-gray-100 uppercase tracking-tight">Technical Escalation</h3>
                        <p className="text-xs font-bold text-gray-500 dark:text-gray-400">admin-support@porter-clone.com</p>
                    </div>
                </div>
            </div>

            {/* Reply Modal */}
            {replyModal.show && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-gray-800 w-full max-w-xl rounded-[3rem] border border-gray-100 dark:border-gray-700 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-8 border-b border-gray-50 dark:border-gray-700 flex items-center justify-between bg-gray-50/50 dark:bg-gray-900/50">
                            <div>
                                <h3 className="text-xl font-black text-gray-800 dark:text-gray-100 uppercase tracking-tight italic">Admin <span className="text-blue-600">Response</span></h3>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Replying to: {replyModal.query?.name || 'Anonymous'}</p>
                            </div>
                            <button
                                onClick={() => setReplyModal({ show: false, query: null })}
                                className="p-2 hover:bg-white dark:hover:bg-gray-700 rounded-xl transition-all text-gray-400 hover:text-red-500"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleReply} className="p-8 space-y-6">
                            <div className="p-4 bg-blue-50/30 dark:bg-blue-900/10 rounded-2xl border border-blue-100/50 dark:border-blue-900/30">
                                <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                                    <HelpCircle className="w-3 h-3" />
                                    Original Message
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 font-bold leading-relaxed italic">
                                    "{replyModal.query?.description || replyModal.query?.message || 'No content'}"
                                </p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Compose Reply</label>
                                <textarea
                                    required
                                    rows="5"
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder="Provide detailed assistance or guidance..."
                                    className="w-full p-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-3xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/50 text-gray-800 dark:text-gray-100 transition-all font-medium placeholder:text-gray-300 resize-none shadow-inner"
                                ></textarea>
                            </div>
                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setReplyModal({ show: false, query: null })}
                                    className="flex-1 py-4 bg-gray-50 dark:bg-gray-700 text-gray-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-100 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={sendingReply || !replyText.trim()}
                                    className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-100 dark:shadow-none hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {sendingReply ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="w-4 h-4" />
                                            Submit Reply
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HelpSupport;
