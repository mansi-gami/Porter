import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Users,
    Truck,
    Package,
    TrendingUp,
    Bike,
    Download,
    Loader2,
    Calendar,
    ArrowUpRight,
    ArrowDownRight,
    RefreshCw,
    AlertCircle
} from 'lucide-react';
import api from '../utils/api';
import { useTheme } from '../Components/ThemeContext';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const StatCard = ({ title, value, icon: Icon, color, trend, loading }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center space-x-4 transition-all duration-300 hover:shadow-md group">
        <div className={`p-4 rounded-2xl ${color} shadow-lg transition-transform group-hover:scale-110`}>
            <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
            <p className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">{title}</p>
            {loading ? (
                <div className="h-8 w-24 bg-gray-100 dark:bg-gray-700 animate-pulse rounded-lg"></div>
            ) : (
                <h3 className="text-2xl font-black text-gray-800 dark:text-gray-100 tracking-tight">{value}</h3>
            )}
            {trend !== undefined && !loading && (
                <div className={`flex items-center gap-1 mt-1 font-bold text-[10px] ${trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    <span>{Math.abs(trend)}%</span>
                    <span className="text-gray-400 font-medium ml-1">last month</span>
                </div>
            )}
        </div>
    </div>
);

const Dashboard = () => {
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const navigate = useNavigate();

    const [stats, setStats] = useState(null);
    const [revenueData, setRevenueData] = useState(null);
    const [bookingData, setBookingData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [recentOrders, setRecentOrders] = useState([]);

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            setLoading(true);
            console.log('Fetching dashboard analytics data...');
            const [statsRes, revenueRes, bookingRes, ordersRes] = await Promise.all([
                api.get('/analytics/dashboard'),
                api.get('/analytics/revenue'),
                api.get('/analytics/bookings'),
                api.get('/order/all')
            ]);

            console.log('Stats Response:', statsRes.data);
            console.log('Revenue Response:', revenueRes.data);
            console.log('Bookings Response:', bookingRes.data);
            console.log('Orders Response:', ordersRes.data);

            // Detailed extraction for Stats
            const rawStats = statsRes.data?.analytics || statsRes.data?.data || statsRes.data?.stats || statsRes.data?.dashboard || statsRes.data;

            // Normalize stats keys (mapping common backend names to frontend keys)
            const normalizedStats = {
                totalUsers: rawStats.totalUsers || rawStats.usersCount || rawStats.users || 0,
                totalDrivers: rawStats.totalDrivers || rawStats.driversCount || rawStats.drivers || 0,
                totalVehicles: rawStats.totalVehicles || rawStats.totalCategories || rawStats.vehicles || 0,
                todayOrders: rawStats.todaysOrders || rawStats.todayOrders || rawStats.ordersToday || rawStats.todayBookings || 0,
                totalEarnings: rawStats.totalEarnings || rawStats.totalRevenue || rawStats.revenue || rawStats.totalFare || 0,
                userTrend: rawStats.userTrend || 0,
                driverTrend: rawStats.driverTrend || 0,
                vehicleTrend: rawStats.vehicleTrend || 0,
                orderTrend: rawStats.orderTrend || 0,
                earningTrend: rawStats.earningTrend || 0
            };
            setStats(normalizedStats);

            // Detailed extraction for Revenue
            const rawRevenue = revenueRes.data?.revenueData || revenueRes.data?.data || revenueRes.data?.revenue || revenueRes.data;
            let normalizedRevenue = { labels: [], values: [] };

            const processRevArray = (arr) => ({
                labels: arr.map(item => item.month || item.label || item.date || item._id || '').filter(Boolean),
                values: arr.map(item => item.revenue || item.totalRevenue || item.amount || item.totalFare || item.totalAmount || item.value || item.total || 0)
            });

            if (rawRevenue && typeof rawRevenue === 'object' && rawRevenue.labels && rawRevenue.values) {
                normalizedRevenue = rawRevenue;
            } else if (Array.isArray(rawRevenue)) {
                normalizedRevenue = processRevArray(rawRevenue);
            } else if (rawRevenue && rawRevenue.revenue && Array.isArray(rawRevenue.revenue)) {
                normalizedRevenue = processRevArray(rawRevenue.revenue);
            }
            setRevenueData(normalizedRevenue);

            // Detailed extraction for Bookings
            const rawBookings = bookingRes.data?.bookingsData || bookingRes.data?.data || bookingRes.data?.bookings || bookingRes.data;
            let normalizedBookings = { dailyLabels: [], dailyValues: [], recentOrders: [] };

            const processBookArray = (arr) => ({
                dailyLabels: arr.map(item => {
                    const label = item.day || item.label || item.date || item._id || '';
                    if (typeof label === 'string' && label.match(/^\d{4}-\d{2}-\d{2}$/)) {
                        const d = new Date(label);
                        return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
                    }
                    return label;
                }).filter(Boolean),
                dailyValues: arr.map(item => item.bookings || item.orders || item.count || item.totalOrders || item.value || item.total || 0)
            });

            if (rawBookings && typeof rawBookings === 'object' && rawBookings.dailyLabels && rawBookings.dailyValues) {
                normalizedBookings = { ...normalizedBookings, ...rawBookings };
            } else if (Array.isArray(rawBookings.dailyStats)) {
                const processed = processBookArray(rawBookings.dailyStats);
                normalizedBookings.dailyLabels = processed.dailyLabels;
                normalizedBookings.dailyValues = processed.dailyValues;
            } else if (Array.isArray(rawBookings)) {
                const processed = processBookArray(rawBookings);
                normalizedBookings.dailyLabels = processed.dailyLabels;
                normalizedBookings.dailyValues = processed.dailyValues;
            } else if (rawBookings && rawBookings.bookings && Array.isArray(rawBookings.bookings)) {
                const processed = processBookArray(rawBookings.bookings);
                normalizedBookings.dailyLabels = processed.dailyLabels;
                normalizedBookings.dailyValues = processed.dailyValues;
            }

            normalizedBookings.recentOrders = rawBookings.recentOrders || rawBookings.orders || [];
            setBookingData(normalizedBookings);

            // Extract recent orders from dedicated orders API
            const rawOrders = ordersRes.data?.orders || ordersRes.data?.data || ordersRes.data || [];
            // Sort by date (reverse to get newest first if they are in ascending order)
            const sortedOrders = Array.isArray(rawOrders) ? [...rawOrders].reverse() : [];
            const slicedOrders = sortedOrders.slice(0, 5);
            setRecentOrders(slicedOrders);

            console.log('Final Normalized Revenue:', normalizedRevenue);
            console.log('Final Normalized Bookings:', normalizedBookings);
            console.log('Final Recent Orders:', slicedOrders);

            setError(null);
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError(err.response?.data?.message || err.message || 'Failed to load real-time analytics.');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadPDF = () => {
        window.print();
    };

    const lineChartData = {
        labels: (revenueData?.labels?.length > 0) ? revenueData.labels : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
        datasets: [
            {
                fill: true,
                label: 'Revenue (₹)',
                data: (revenueData?.values?.length > 0) ? revenueData.values : [30000, 35000, 32000, 40000, 45000, 42000, 48000],
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: isDark ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.05)',
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 6,
            },
        ],
    };

    const barChartData = {
        labels: (bookingData?.dailyLabels?.length > 0) ? bookingData.dailyLabels : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
            {
                label: 'Bookings',
                data: (bookingData?.dailyValues?.length > 0) ? bookingData.dailyValues : [65, 59, 80, 81, 56, 55, 40],
                backgroundColor: isDark ? 'rgba(249, 115, 22, 0.8)' : 'rgba(249, 115, 22, 0.6)',
                borderRadius: 8,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    usePointStyle: true,
                    padding: 20,
                    color: isDark ? '#9ca3af' : '#4b5563', // Gray-400 for dark, Gray-600 for light
                },
            },
            tooltip: {
                backgroundColor: isDark ? '#1f2937' : '#ffffff',
                titleColor: isDark ? '#ffffff' : '#111827',
                bodyColor: isDark ? '#d1d5db' : '#374151',
                borderColor: isDark ? '#374151' : '#e5e7eb',
                borderWidth: 1,
                padding: 12,
                titleFont: { size: 14, weight: 'bold' },
                bodyFont: { size: 14 },
                displayColors: false,
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    drawBorder: false,
                    color: isDark ? 'rgba(156, 163, 175, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                },
                ticks: {
                    color: isDark ? '#9ca3af' : '#6b7280', // Gray-400 for dark, Gray-500 for light
                }
            },
            x: {
                grid: {
                    display: false,
                },
                ticks: {
                    color: isDark ? '#9ca3af' : '#6b7280', // Gray-400 for dark, Gray-500 for light
                }
            },
        },
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700 print:p-0">
            <style>
                {`
                    @media print {
                        .sidebar, .topbar, button:not(.download-btn), select { display: none !important; }
                        .content { margin: 0 !important; padding: 0 !important; }
                        .bg-white { border: none !important; box-shadow: none !important; }
                        .rounded-xl, .rounded-2xl { border-radius: 0 !important; }
                    }
                `}
            </style>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-800 dark:text-gray-100 uppercase tracking-tighter italic">
                        Fleet <span className="text-blue-600">Analytics</span>
                    </h1>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="flex w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        <span className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Real-time Performance Metrics</span>
                    </div>
                </div>
                <div className="flex items-center gap-3 no-print">
                    <button
                        onClick={fetchAllData}
                        className="p-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl text-gray-400 hover:text-blue-600 transition-all active:scale-90"
                    >
                        <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
                    </button>
                    <button
                        onClick={handleDownloadPDF}
                        className="bg-blue-600 text-white px-6 py-3 rounded-2xl flex items-center gap-3 hover:bg-blue-700 transition-all font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-100 dark:shadow-none active:scale-95"
                    >
                        <Download className="w-4 h-4" />
                        <span>Export Report</span>
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 p-4 rounded-2xl flex items-center gap-3 text-red-600 dark:text-red-400 text-xs font-bold uppercase tracking-wide">
                    <AlertCircle className="w-5 h-5" />
                    {error}
                </div>
            )}

            {/* Grid for Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                <StatCard
                    title="Total Users"
                    value={stats?.totalUsers || '0'}
                    icon={Users}
                    color="bg-blue-600"
                    trend={stats?.userTrend}
                    loading={loading}
                />
                <StatCard
                    title="Total Drivers"
                    value={stats?.totalDrivers || '0'}
                    icon={Truck}
                    color="bg-orange-500"
                    trend={stats?.driverTrend}
                    loading={loading}
                />
                <StatCard
                    title="Categories"
                    value={stats?.totalVehicles || '0'}
                    icon={Bike}
                    color="bg-purple-600"
                    trend={stats?.vehicleTrend}
                    loading={loading}
                />
                <StatCard
                    title="Today Order"
                    value={stats?.todayOrders || '0'}
                    icon={Package}
                    color="bg-green-600"
                    trend={stats?.orderTrend}
                    loading={loading}
                />
                <StatCard
                    title="Total Revenue"
                    value={`₹${stats?.totalEarnings?.toLocaleString('en-IN') || '0'}`}
                    icon={TrendingUp}
                    color="bg-indigo-600"
                    trend={stats?.earningTrend}
                    loading={loading}
                />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 p-8 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h3 className="text-sm font-black text-gray-800 dark:text-gray-100 uppercase tracking-widest">Revenue Flow</h3>
                            <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Income Analysis</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5 text-blue-500" />
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Periodic</span>
                        </div>
                    </div>
                    <div className="h-72">
                        <Line options={options} data={lineChartData} />
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-8 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h3 className="text-sm font-black text-gray-800 dark:text-gray-100 uppercase tracking-widest">Operational Load</h3>
                            <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Daily Bookings</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <TrendingUp className="w-3.5 h-3.5 text-orange-500" />
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Activity</span>
                        </div>
                    </div>
                    <div className="h-72">
                        <Bar options={options} data={barChartData} />
                    </div>
                </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-8 border-b border-gray-50 dark:border-gray-700 flex justify-between items-center">
                    <div>
                        <h3 className="text-sm font-black text-gray-800 dark:text-gray-100 uppercase tracking-widest">Recent Activity</h3>
                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">Live Order Stream</p>
                    </div>
                    <button
                        onClick={() => navigate('/orders')}
                        className="px-5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-xl text-[10px] font-black text-blue-600 uppercase tracking-widest hover:bg-white dark:hover:bg-gray-800 transition-all active:scale-95 no-print uppercase"
                    >
                        View All History
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50 dark:bg-gray-900/50 text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.2em]">
                                <th className="px-8 py-6">Order ID</th>
                                <th className="px-8 py-6">Customer Name</th>
                                <th className="px-8 py-6">Assigned Pilot</th>
                                <th className="px-8 py-6 text-center">Status</th>
                                <th className="px-8 py-6 text-right">Fare</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                            {loading ? (
                                [1, 2, 3, 4, 5].map(i => (
                                    <tr key={i} className="animate-pulse">
                                        <td className="px-8 py-6"><div className="h-4 w-20 bg-gray-100 dark:bg-gray-700 rounded"></div></td>
                                        <td className="px-8 py-6"><div className="h-4 w-32 bg-gray-100 dark:bg-gray-700 rounded"></div></td>
                                        <td className="px-8 py-6"><div className="h-4 w-32 bg-gray-100 dark:bg-gray-700 rounded"></div></td>
                                        <td className="px-8 py-6"><div className="h-6 w-20 bg-gray-100 dark:bg-gray-700 rounded-full mx-auto"></div></td>
                                        <td className="px-8 py-6"><div className="h-4 w-16 bg-gray-100 dark:bg-gray-700 rounded ml-auto"></div></td>
                                    </tr>
                                ))
                            ) : recentOrders.filter(Boolean).map((order, i) => { // Added .filter(Boolean)
                                const isOrderObj = order && typeof order === 'object';
                                // Strict extraction based on user JSON
                                const orderId = isOrderObj ? (order._id || order.id) : `BK-${i}`;
                                const customerName = isOrderObj ? (order.userId?.name || order.user?.name || order.userName || 'Anonymous') : `Guest ${i + 1}`;
                                const driverName = isOrderObj ? (order.driverId?.name || order.driverName || (typeof order.driverId === 'string' ? `Pilot #${order.driverId.slice(-4)}` : 'Pending')) : 'Unassigned';
                                const status = (isOrderObj ? order.status : 'pending')?.toLowerCase() || 'pending';
                                const fareValue = isOrderObj ? (order.totalFare || order.amount || 0) : (500 + i * 100);

                                return (
                                    <tr key={orderId} className="hover:bg-blue-50/20 dark:hover:bg-blue-900/5 transition-colors group">
                                        <td className="px-8 py-6 text-xs font-black text-blue-600 dark:text-blue-400 tracking-tighter uppercase italic">
                                            #{String(orderId).slice(-8).toUpperCase()}
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-900 flex items-center justify-center text-[10px] font-black text-gray-400">
                                                    {String(customerName).charAt(0).toUpperCase()}
                                                </div>
                                                <span className="text-xs font-bold text-gray-700 dark:text-gray-200">
                                                    {customerName}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-tight">
                                            {driverName}
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-lg border ${status === 'completed' || status === 'delivered'
                                                ? 'bg-green-50 text-green-600 border-green-100'
                                                : status === 'pending'
                                                    ? 'bg-orange-50 text-orange-600 border-orange-100'
                                                    : status === 'accepted' || status === 'confirmed'
                                                        ? 'bg-blue-50 text-blue-600 border-blue-100'
                                                        : status === 'cancelled' || status === 'rejected'
                                                            ? 'bg-red-50 text-red-600 border-red-100'
                                                            : 'bg-gray-50 text-gray-600 border-gray-100'
                                                }`}>
                                                {status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right text-xs font-black text-gray-800 dark:text-gray-100 tracking-tight tabular-nums">
                                            ₹{fareValue.toLocaleString('en-IN')}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
