import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
    Search,
    UserPlus,
    MoreVertical,
    Filter,
    ShieldCheck,
    ShieldAlert,
    Mail,
    Phone,
    Calendar,
    User as UserIcon,
    RefreshCw,
    Clock,
    ExternalLink
} from 'lucide-react';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 15;

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/user/all');
            const userData = response.data.users || [];
            setUsers(userData);
            setError(null);
        } catch (err) {
            console.error('Error fetching users:', err);
            setError('Failed to fetch users. Showing demonstration data.');
            // Mock data based on user provided JSON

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

    const filteredUsers = users.filter(user =>
        (user.name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (user.phone?.includes(searchTerm)) ||
        (user.email?.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // Pagination Logic
    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);

    // Reset pagination on search
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-black text-gray-800 dark:text-gray-100 uppercase tracking-tight italic">User <span className="text-blue-600">Management</span></h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Monitor and manage registered customers</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={fetchUsers}
                        className="p-2.5 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all shadow-sm"
                        title="Refresh Data"
                    >
                        <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
                    </button>
                    <button className="bg-blue-600 text-white px-5 py-2.5 rounded-xl flex items-center space-x-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 dark:shadow-none text-sm font-bold">
                        <UserPlus className="w-4 h-4" />
                        <span>Add New User</span>
                    </button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Total Users', value: users.length, icon: UserIcon, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/30' },
                    { label: 'Verified', value: users.filter(u => u.isVerified).length, icon: ShieldCheck, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/30' },
                    { label: 'Pending', value: users.filter(u => !u.isVerified).length, icon: ShieldAlert, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/30' },
                    { label: 'New this Month', value: users.filter(u => new Date(u.createdAt).getMonth() === new Date().getMonth()).length, icon: Calendar, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/30' }
                ].map((stat, i) => (
                    <div key={i} className="bg-white dark:bg-gray-800 p-5 rounded-[2rem] border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
                        <p className={`text-[10px] font-black uppercase tracking-[0.15em] mb-1 ${stat.color}`}>{stat.label}</p>
                        <div className="flex items-end justify-between">
                            <h3 className="text-2xl font-black text-gray-800 dark:text-gray-100">{stat.value}</h3>
                            <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center`}>
                                <stat.icon className="w-5 h-5" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Content Area */}
            <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-gray-50 dark:border-gray-700 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="relative w-full md:w-96">
                        <Search className="w-4 h-4 absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                        <input
                            type="text"
                            placeholder="Search name, phone, email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3.5 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700 rounded-[1.25rem] text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:focus:ring-blue-500/10 focus:bg-white dark:focus:bg-gray-900 dark:text-gray-100 transition-all font-medium"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="flex items-center gap-2 px-5 py-3 bg-gray-50 dark:bg-gray-900 dark:text-gray-300 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-100 dark:hover:bg-gray-700 transition-all border border-gray-100 dark:border-gray-700">
                            <Filter className="w-4 h-4" />
                            <span>Filter List</span>
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50 dark:bg-gray-900/50 text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.2em]">
                                <th className="px-8 py-6">Customer Profile</th>
                                <th className="px-8 py-6 text-center">Status</th>
                                <th className="px-8 py-6">Registration Details</th>
                                <th className="px-8 py-6 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                            {loading ? (
                                [1, 2, 3, 4, 5].map(i => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-8 py-6"><div className="h-12 w-48 bg-gray-100 rounded-2xl"></div></td>
                                        <td className="px-8 py-6"><div className="h-8 w-24 bg-gray-100 rounded-full mx-auto"></div></td>
                                        <td className="px-8 py-6"><div className="h-4 w-32 bg-gray-100 rounded-lg"></div></td>
                                        <td className="px-8 py-6"><div className="h-8 w-8 bg-gray-100 rounded-lg ml-auto"></div></td>
                                    </tr>
                                ))
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-8 py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="p-4 bg-gray-50 rounded-3xl text-gray-300">
                                                <UserIcon className="w-12 h-12" />
                                            </div>
                                            <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">No users found</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                currentItems.map((user) => (
                                    <tr key={user._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-all duration-300 group">
                                        <td className="px-8 py-6 whitespace-nowrap">
                                            <div className="flex items-center gap-5">
                                                <div className="relative">
                                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-black overflow-hidden shadow-xl shadow-blue-100 dark:shadow-none transition-transform duration-500 group-hover:scale-110">
                                                        {user.image ? (
                                                            <img
                                                                src={user.image.startsWith('http') ? user.image : `http://192.168.29.245:4000/upload/${user.image}`}
                                                                alt={user.name}
                                                                className="w-full h-full object-cover"
                                                                onError={(e) => {
                                                                    e.target.style.display = 'none';
                                                                    e.target.parentElement.innerHTML = user.name?.charAt(0) || 'U';
                                                                }}
                                                            />
                                                        ) : (
                                                            <span className="text-xl">{user.name?.charAt(0) || 'U'}</span>
                                                        )}
                                                    </div>
                                                    {user.isVerified && (
                                                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 border-2 border-white dark:border-gray-800 rounded-lg flex items-center justify-center shadow-lg">
                                                            <ShieldCheck className="w-3.5 h-3.5 text-white" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="space-y-1">
                                                    <h4 className="text-sm font-black text-gray-800 dark:text-gray-100 uppercase tracking-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                        {user.name || 'Anonymous Customer'}
                                                    </h4>
                                                    <div className="flex flex-col gap-1.5 mt-1">
                                                        <div className="flex items-center gap-2 text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-wider">
                                                            <Phone className="w-3 h-3 text-blue-500/70" />
                                                            <span>{user.phone || 'N/A'}</span>
                                                        </div>
                                                        {user.email && (
                                                            <div className="flex items-center gap-2 text-[10px] text-gray-400 dark:text-gray-500 font-black tracking-wider lowercase">
                                                                <Mail className="w-3 h-3 text-purple-500/70" />
                                                                <span className="truncate max-w-[150px]">{user.email}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex justify-center">
                                                <div className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] flex items-center gap-3 border transition-all duration-300 group-hover:scale-105 ${user.isVerified
                                                    ? 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-100 dark:border-green-900/30'
                                                    : 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 border-orange-100 dark:border-orange-900/30'
                                                    }`}>
                                                    <div className={`w-2 h-2 rounded-full ${user.isVerified ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)] animate-pulse' : 'bg-orange-500'}`}></div>
                                                    {user.isVerified ? 'Trust Verified' : 'Standard'}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2.5 bg-gray-50 dark:bg-gray-900 rounded-2xl text-gray-400 dark:text-gray-500 shadow-inner group-hover:text-blue-500 transition-colors">
                                                    <Clock className="w-5 h-5 font-black" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-black text-gray-700 dark:text-gray-200">{formatDate(user.createdAt)}</p>
                                                    <p className="text-[9px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.15em] leading-none mt-1">UID: {user._id.slice(-6).toUpperCase()}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex items-center justify-end gap-3">
                                                <button className="p-3 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-2xl transition-all border border-transparent hover:border-blue-100 dark:hover:border-blue-900/30 active:scale-90">
                                                    <ExternalLink className="w-4.5 h-4.5" />
                                                </button>
                                                <button className="p-3 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-2xl transition-all border border-transparent active:scale-90">
                                                    <MoreVertical className="w-4.5 h-4.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer / Pagination */}
                {!loading && (
                    <div className="px-10 py-6 bg-gray-50/30 dark:bg-gray-900/30 border-t border-gray-50 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-6">
                        <p className="text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.2em]">
                            Found {filteredUsers.length} profile{filteredUsers.length !== 1 ? 's' : ''} out of {users.length} total users
                        </p>
                        <div className="flex items-center gap-3 overflow-hidden rounded-[1rem] border border-gray-100 dark:border-gray-700 p-1.5 bg-white dark:bg-gray-800">
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                className={`px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${currentPage === 1
                                    ? 'text-gray-300 dark:text-gray-700 cursor-not-allowed'
                                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                                    }`}
                                disabled={currentPage === 1}
                            >
                                Previous
                            </button>
                            <div className="flex items-center px-4 text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 dark:bg-blue-900/20 py-2 rounded-lg">
                                Page {currentPage} of {totalPages || 1}
                            </div>
                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                className={`px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${currentPage === totalPages || totalPages === 0
                                    ? 'text-gray-300 dark:text-gray-700 cursor-not-allowed'
                                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                                    }`}
                                disabled={currentPage === totalPages || totalPages === 0}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Users;
