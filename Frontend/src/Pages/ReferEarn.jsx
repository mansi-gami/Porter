import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
    Search,
    Gift,
    MoreVertical,
    Filter,
    Users as UsersIcon,
    RefreshCw,
    Clock,
    TrendingUp,
    Calendar,
    Phone,
    User,
    ArrowUpRight,
    Loader2,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Copy,
    Share2,
    ShieldCheck,
    ChevronDown,
    ChevronUp,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

const ReferEarn = () => {
    const [referrals, setReferrals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedRows, setExpandedRows] = useState(new Set());
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 15;

    useEffect(() => {
        fetchReferrals();
    }, []);

    const fetchReferrals = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await api.get('/refer/all');
            console.log('API Response:', response.data);

            // Handle the structure: { count, message, referrals: [...] }
            const referralsArray = response.data.referrals ||
                (response.data.referEarn ? [response.data.referEarn] : []) ||
                (Array.isArray(response.data) ? response.data : []);

            setReferrals(referralsArray);

        } catch (err) {
            console.error('Error fetching referrals:', err);
            setError('Unable to fetch referral information. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const toggleRow = (id) => {
        const newExpanded = new Set(expandedRows);
        if (newExpanded.has(id)) {
            newExpanded.delete(id);
        } else {
            newExpanded.add(id);
        }
        setExpandedRows(newExpanded);
    };

    const filteredReferrals = Array.isArray(referrals) ? referrals.filter(ref => {
        if (!searchTerm) return true;
        const search = searchTerm.toLowerCase();

        const referrerName = ref.referrerId?.name || '';
        const referrerEmail = ref.referrerId?.email || '';
        const referCode = ref.referralCode || '';

        return referrerName.toLowerCase().includes(search) ||
            referrerEmail.toLowerCase().includes(search) ||
            referCode.toLowerCase().includes(search) ||
            ref._id?.toLowerCase().includes(search);
    }) : [];

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    // Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentReferrals = filteredReferrals.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredReferrals.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    // Aggregated Stats
    const totalEarnings = referrals.reduce((acc, curr) => acc + (curr.totalEarnings || 0), 0);
    const totalReferralsCount = referrals.reduce((acc, curr) => acc + (curr.totalReferrals || 0), 0);
    const activeNodes = referrals.filter(ref => ref.isActive).length;

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-700">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-black text-gray-800 dark:text-gray-100 uppercase tracking-tight italic">Referral <span className="text-blue-600">Hub</span></h2>
                    <p className="text-gray-400 dark:text-gray-500 text-sm font-bold tracking-wide mt-1">Management and tracking of all referral nodes</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={fetchReferrals}
                        className="p-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:scale-105 active:scale-95 transition-all shadow-sm"
                        title="Sync Data"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin text-blue-600" /> : <RefreshCw className="w-5 h-5" />}
                    </button>
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-2xl flex items-center space-x-3 shadow-lg shadow-blue-100 dark:shadow-none">
                        <TrendingUp className="w-5 h-5" />
                        <span className="text-sm font-black tracking-widest uppercase">System Analytics</span>
                    </div>
                </div>
            </div>

            {/* Premium Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Platform Earnings', value: `₹${totalEarnings}`, icon: Gift, color: 'text-green-600', bg: 'bg-green-50', sub: 'Across all nodes' },
                    { label: 'Total Referrals', value: totalReferralsCount, icon: UsersIcon, color: 'text-blue-600', bg: 'bg-blue-50', sub: 'Network growth' },
                    { label: 'Active Nodes', value: activeNodes, icon: CheckCircle2, color: 'text-purple-600', bg: 'bg-purple-50', sub: 'Participating users' },
                    { label: 'Avg Earnings', value: `₹${referrals.length ? Math.round(totalEarnings / referrals.length) : 0}`, icon: TrendingUp, color: 'text-orange-500', bg: 'bg-orange-50', sub: 'Per referrer' }
                ].map((stat, i) => (
                    <div key={i} className="group bg-white dark:bg-gray-800 p-6 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-2xl hover:shadow-blue-500/5 transition-all duration-500 cursor-default border-b-4 hover:border-b-blue-600">
                        <div className="flex items-start justify-between mb-4">
                            <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 duration-500 shadow-inner`}>
                                <stat.icon className="w-6 h-6" />
                            </div>
                            <span className="text-[9px] font-black uppercase tracking-tighter text-gray-400 bg-gray-50 dark:bg-gray-900 px-2 py-1 rounded-lg">{stat.sub}</span>
                        </div>
                        <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 text-gray-400 group-hover:text-blue-600 transition-colors`}>{stat.label}</p>
                        <h3 className="text-3xl font-black text-gray-800 dark:text-gray-100 tracking-tighter tabular-nums">{stat.value}</h3>
                    </div>
                ))}
            </div>

            {/* All Referrals Table */}
            <div className="bg-white dark:bg-gray-800 rounded-[3rem] border border-gray-100 dark:border-gray-700 shadow-2xl shadow-gray-200/50 dark:shadow-none overflow-hidden group/table">
                <div className="p-8 border-b border-gray-50 dark:border-gray-700 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-b from-gray-50/50 to-white dark:from-gray-900/50 dark:to-gray-800">
                    <div className="relative w-full md:w-[450px]">
                        <Search className="w-4.5 h-4.5 absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 dark:text-gray-500 group-focus-within/table:text-blue-600 transition-colors" />
                        <input
                            type="text"
                            placeholder="Identify by name, email or code..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-14 pr-6 py-4.5 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-3xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500/50 dark:text-gray-100 transition-all font-bold placeholder:text-gray-300 tabular-nums shadow-sm"
                        />
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Nodes: {filteredReferrals.length}</span>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/30 dark:bg-gray-900/30 text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.25em]">
                                <th className="px-10 py-8">Referrer Node</th>
                                <th className="px-10 py-8 text-center">Referral Code</th>
                                <th className="px-10 py-8 text-center">Success (Nodes)</th>
                                <th className="px-10 py-8 text-center">Earnings</th>
                                <th className="px-10 py-8 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                            {loading ? (
                                [1, 2, 3].map(i => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-10 py-8"><div className="h-14 w-60 bg-gray-100 dark:bg-gray-700 rounded-3xl"></div></td>
                                        <td className="px-10 py-8 text-center"><div className="h-8 w-24 bg-gray-100 dark:bg-gray-700 rounded-xl mx-auto"></div></td>
                                        <td className="px-10 py-8 text-center"><div className="h-8 w-16 bg-gray-100 dark:bg-gray-700 rounded-xl mx-auto"></div></td>
                                        <td className="px-10 py-8 text-center"><div className="h-8 w-20 bg-gray-100 dark:bg-gray-700 rounded-xl mx-auto"></div></td>
                                        <td className="px-10 py-8 text-right"><div className="h-10 w-10 bg-gray-100 dark:bg-gray-700 rounded-xl ml-auto"></div></td>
                                    </tr>
                                ))
                            ) : error ? (
                                <tr>
                                    <td colSpan="5" className="px-10 py-32 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <AlertCircle className="w-12 h-12 text-red-500" />
                                            <p className="text-gray-500 font-bold">{error}</p>
                                            <button onClick={fetchReferrals} className="px-6 py-2 bg-blue-600 text-white rounded-xl text-xs font-black uppercase">Retry</button>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredReferrals.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-10 py-24 text-center">
                                        <div className="flex flex-col items-center gap-4 opacity-50 grayscale">
                                            <div className="p-6 bg-blue-50 dark:bg-blue-900/10 rounded-[2.5rem] text-blue-300">
                                                <UsersIcon className="w-16 h-16" />
                                            </div>
                                            <p className="text-gray-400 font-black uppercase tracking-[0.3em] text-xs">No referral records found</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                currentReferrals.map((ref, idx) => (
                                    <React.Fragment key={ref._id || idx}>
                                        <tr className="hover:bg-blue-50/20 dark:hover:bg-blue-900/5 transition-all duration-300 group/row border-l-4 border-transparent hover:border-blue-500">
                                            <td className="px-10 py-8 whitespace-nowrap">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-[1rem] bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-lg group-hover/row:scale-110 transition-transform">
                                                        {(ref.referrerId?.name || 'U').charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <h4 className="text-sm font-black text-gray-800 dark:text-gray-100 uppercase tracking-tighter">
                                                            {ref.referrerId?.name || 'Unknown User'}
                                                        </h4>
                                                        <p className="text-[9px] text-gray-400 font-black tracking-widest uppercase">
                                                            {ref.referrerId?.email || 'No Email'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-8 text-center">
                                                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-xl text-[10px] font-black text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                                                    <Gift className="w-3 h-3 text-blue-500" />
                                                    {ref.referralCode}
                                                </div>
                                            </td>
                                            <td className="px-10 py-8 text-center">
                                                <span className="text-base font-black text-gray-800 dark:text-gray-100 tabular-nums">
                                                    {ref.totalReferrals || 0}
                                                </span>
                                            </td>
                                            <td className="px-10 py-8 text-center">
                                                <div className="flex flex-col items-center">
                                                    <span className="text-base font-black text-green-600 dark:text-green-400 tabular-nums">
                                                        ₹{ref.totalEarnings || 0}
                                                    </span>
                                                    <span className="text-[9px] text-gray-400 font-black uppercase tracking-tighter">Accumulated</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-8 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => toggleRow(ref._id)}
                                                        className={`p-3 rounded-xl transition-all border flex items-center gap-2 text-[9px] font-black uppercase tracking-widest ${expandedRows.has(ref._id)
                                                            ? 'bg-blue-600 text-white border-blue-600'
                                                            : 'bg-white dark:bg-gray-900 text-gray-400 border-gray-100 dark:border-gray-700 hover:text-blue-600'
                                                            }`}
                                                    >
                                                        {expandedRows.has(ref._id) ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                                        <span>{expandedRows.has(ref._id) ? 'Hide' : 'View'}</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                        {/* Expanded Child Table for Referred Users */}
                                        {expandedRows.has(ref._id) && (
                                            <tr>
                                                <td colSpan="5" className="px-10 py-0 bg-gray-50/50 dark:bg-gray-900/30">
                                                    <div className="py-8 animate-in slide-in-from-top-2 duration-300">
                                                        <div className="border border-gray-100 dark:border-gray-700 rounded-[2rem] bg-white dark:bg-gray-800 overflow-hidden shadow-xl">
                                                            <div className="px-8 py-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                                                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                                                    Referred Sub-Network
                                                                </span>
                                                                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">
                                                                    Total: {ref.referredUsers?.length || 0} users
                                                                </span>
                                                            </div>
                                                            {ref.referredUsers?.length > 0 ? (
                                                                <table className="w-full text-left">
                                                                    <thead>
                                                                        <tr className="bg-gray-50/10 dark:bg-gray-900/10 text-[9px] text-gray-400 font-black uppercase tracking-widest">
                                                                            <th className="px-8 py-4">User Identity</th>
                                                                            <th className="px-8 py-4 text-center">Verification</th>
                                                                            <th className="px-8 py-4 text-center">Reward</th>
                                                                            <th className="px-8 py-4 text-right">Date Join</th>
                                                                        </tr>
                                                                    </thead>
                                                                    <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                                                                        {ref.referredUsers.map((user, uIdx) => (
                                                                            <tr key={user._id || uIdx} className="hover:bg-blue-50/10 dark:hover:bg-blue-900/10">
                                                                                <td className="px-8 py-4">
                                                                                    <div className="flex items-center gap-3">
                                                                                        <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-900 flex items-center justify-center text-gray-400 font-black text-xs">
                                                                                            {(user.userId?.name || 'U').charAt(0).toUpperCase()}
                                                                                        </div>
                                                                                        <div>
                                                                                            <p className="text-xs font-black text-gray-700 dark:text-gray-300 tracking-tight">{user.userId?.name || 'Secret User'}</p>
                                                                                            <p className="text-[9px] text-gray-400 font-bold">{user.userId?.email || user.userId?.phone || 'Private contact'}</p>
                                                                                        </div>
                                                                                    </div>
                                                                                </td>
                                                                                <td className="px-8 py-4 text-center">
                                                                                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest ${user.isVerified ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                                                                                        }`}>
                                                                                        {user.isVerified ? <ShieldCheck className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                                                                        {user.isVerified ? 'Verified' : 'Pending'}
                                                                                    </div>
                                                                                </td>
                                                                                <td className="px-8 py-4 text-center">
                                                                                    <span className="text-xs font-black text-gray-800 dark:text-gray-200">₹{user.earnedAmount || 0}</span>
                                                                                </td>
                                                                                <td className="px-8 py-4 text-right text-[10px] text-gray-400 font-bold">
                                                                                    {formatDate(user.referredAt)}
                                                                                </td>
                                                                            </tr>
                                                                        ))}
                                                                    </tbody>
                                                                </table>
                                                            ) : (
                                                                <div className="px-8 py-10 text-center opacity-30">
                                                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Empty Network Segment</p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer Section & Pagination */}
                {!loading && !error && (
                    <div className="px-12 py-8 bg-gray-50/50 dark:bg-gray-900/50 border-t border-gray-50 dark:border-gray-700 flex flex-col items-center justify-between gap-6">
                        <div className="w-full flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="flex flex-col gap-2">
                                <p className="text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.25em]">
                                    Multi-Node Synchronization Active
                                </p>
                                <p className="text-[9px] text-gray-400 font-bold">
                                    Showing <span className="text-gray-600 dark:text-gray-300">
                                        {filteredReferrals.length > 0 ? indexOfFirstItem + 1 : 0}-{Math.min(indexOfLastItem, filteredReferrals.length)}
                                    </span> of {filteredReferrals.length} main nodes
                                </p>
                            </div>

                            {totalPages > 1 && (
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
                            )}

                            <div className="flex items-center gap-3">
                                <div className="flex -space-x-2">
                                    {referrals.slice(0, 3).map((r, i) => (
                                        <div key={i} className="w-6 h-6 rounded-full bg-blue-500 border-2 border-white dark:border-gray-800 flex items-center justify-center text-[8px] text-white font-black">
                                            {(r.referrerId?.name || 'U').charAt(0).toUpperCase()}
                                        </div>
                                    ))}
                                    {referrals.length > 3 && (
                                        <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 border-2 border-white dark:border-gray-800 flex items-center justify-center text-[8px] text-gray-500 font-black">
                                            +{referrals.length - 3}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReferEarn;
