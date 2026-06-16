import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import {
    Settings,
    Save,
    RefreshCw,
    Percent,
    IndianRupee,
    TrendingUp,
    ShieldCheck,
    AlertCircle,
    CheckCircle2
} from 'lucide-react';

const SettingsPage = () => {
    const [settings, setSettings] = useState({
        commissionPercent: '',
        platformFee: '',
        surgeMultiplier: '',
        driverSubscriptionCommission: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const response = await api.get('/settings/get');
            if (response.data.settings) {
                // Ensure values are numbers or empty strings
                const s = response.data.settings;
                setSettings({
                    commissionPercent: s.commissionPercent ?? '',
                    platformFee: s.platformFee ?? '',
                    surgeMultiplier: s.surgeMultiplier ?? '',
                    driverSubscriptionCommission: s.driverSubscriptionCommission ?? ''
                });
            }
            setError(null);
        } catch (err) {
            console.error('Error fetching settings:', err);
            setError('Failed to load settings. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            setSuccess(false);

            // Convert empty strings to 0 for submission if needed, or keep as is
            const submissionData = {
                commissionPercent: Number(settings.commissionPercent) || 0,
                platformFee: Number(settings.platformFee) || 0,
                surgeMultiplier: Number(settings.surgeMultiplier) || 0,
                driverSubscriptionCommission: Number(settings.driverSubscriptionCommission) || 0
            };

            const response = await api.put('/settings/update', submissionData);
            const s = response.data.settings;
            setSettings({
                commissionPercent: s.commissionPercent ?? '',
                platformFee: s.platformFee ?? '',
                surgeMultiplier: s.surgeMultiplier ?? '',
                driverSubscriptionCommission: s.driverSubscriptionCommission ?? ''
            });
            setSuccess(true);
            setError(null);

            // Hide success message after 3 seconds
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            console.error('Error updating settings:', err);
            setError('Failed to update settings. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        // Allow empty string or numbers
        setSettings(prev => ({
            ...prev,
            [name]: value === '' ? '' : Number(value)
        }));
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-500 font-medium">Loading platform configurations...</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight flex items-center gap-3">
                        <IndianRupee className="w-8 h-8 text-blue-600" />
                        System Charges
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 font-medium">Manage global commissions, service fees, and pricing modifiers.</p>
                </div>
                <button
                    onClick={fetchSettings}
                    className="flex items-center space-x-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                    <RefreshCw className={`w-4 h-4 ${saving ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                </button>
            </div>

            {/* Alert Messages */}
            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 rounded-r-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    <p className="text-sm text-red-700 dark:text-red-300 font-medium">{error}</p>
                </div>
            )}

            {success && (
                <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 p-4 rounded-r-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <p className="text-sm text-green-700 dark:text-green-300 font-medium">Settings updated successfully!</p>
                </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden divide-y divide-gray-50 dark:divide-gray-700">
                    {/* Commission Percent */}
                    <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-2xl text-blue-600 dark:text-blue-400">
                                <Percent className="w-6 h-6" />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-800 dark:text-gray-200 text-lg">Admin Commission</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium max-w-sm">The percentage of each booking that the platform takes as profit.</p>
                            </div>
                        </div>
                        <div className="relative w-full md:w-32">
                            <input
                                name="commissionPercent"
                                type="number"
                                value={settings.commissionPercent}
                                onChange={handleChange}
                                placeholder="0"
                                className="w-full pl-4 pr-10 py-3 bg-gray-50 dark:bg-gray-900 border-2 border-transparent rounded-2xl text-lg font-bold text-gray-800 dark:text-gray-100 focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 outline-none transition-all"
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">%</span>
                        </div>
                    </div>

                    {/* Platform Fee */}
                    <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-green-50 dark:bg-green-900/30 rounded-2xl text-green-600 dark:text-green-400">
                                <IndianRupee className="w-6 h-6" />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-800 dark:text-gray-200 text-lg">Platform Fee</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium max-w-sm">A fixed fee added to every order for maintenance and processing.</p>
                            </div>
                        </div>
                        <div className="relative w-full md:w-32">
                            <input
                                name="platformFee"
                                type="number"
                                value={settings.platformFee}
                                onChange={handleChange}
                                placeholder="0"
                                className="w-full pl-4 pr-10 py-3 bg-gray-50 dark:bg-gray-900 border-2 border-transparent rounded-2xl text-lg font-bold text-gray-800 dark:text-gray-100 focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 outline-none transition-all"
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                        </div>
                    </div>

                    {/* Surge Multiplier */}
                    <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-orange-50 dark:bg-orange-900/30 rounded-2xl text-orange-600 dark:text-orange-400">
                                <TrendingUp className="w-6 h-6" />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-800 dark:text-gray-200 text-lg">Surge Multiplier</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium max-w-sm">Multiply the base fare during peak hours or high demand areas.</p>
                            </div>
                        </div>
                        <div className="relative w-full md:w-32">
                            <input
                                name="surgeMultiplier"
                                type="number"
                                step="0.1"
                                value={settings.surgeMultiplier}
                                onChange={handleChange}
                                placeholder="1.0"
                                className="w-full pl-4 pr-10 py-3 bg-gray-50 dark:bg-gray-900 border-2 border-transparent rounded-2xl text-lg font-bold text-gray-800 dark:text-gray-100 focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 outline-none transition-all"
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">x</span>
                        </div>
                    </div>

                    {/* Driver Subscription */}
                    <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-purple-50 dark:bg-purple-900/30 rounded-2xl text-purple-600 dark:text-purple-400">
                                <ShieldCheck className="w-6 h-6" />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-800 dark:text-gray-200 text-lg">Driver Subscription Comm.</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium max-w-sm">Reduced commission percentage for premium subscription drivers.</p>
                            </div>
                        </div>
                        <div className="relative w-full md:w-32">
                            <input
                                name="driverSubscriptionCommission"
                                type="number"
                                value={settings.driverSubscriptionCommission}
                                onChange={handleChange}
                                placeholder="0"
                                className="w-full pl-4 pr-10 py-3 bg-gray-50 dark:bg-gray-900 border-2 border-transparent rounded-2xl text-lg font-bold text-gray-800 dark:text-gray-100 focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 outline-none transition-all"
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">%</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-end pt-4">
                    <button
                        type="submit"
                        disabled={saving}
                        className={`
                            flex items-center space-x-3 px-8 py-4 rounded-2xl font-bold text-white transition-all shadow-xl
                            ${saving ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-200 dark:hover:shadow-none active:scale-95'}
                        `}
                    >
                        {saving ? (
                            <>
                                <RefreshCw className="w-5 h-5 animate-spin" />
                                <span>Saving Changes...</span>
                            </>
                        ) : (
                            <>
                                <Save className="w-5 h-5" />
                                <span>Save System Configuration</span>
                            </>
                        )}
                    </button>
                </div>
            </form>

            <div className="bg-blue-50 dark:bg-blue-900/10 rounded-3xl p-6 border border-blue-100 dark:border-blue-900/30 flex items-start gap-4">
                <AlertCircle className="w-6 h-6 text-blue-500 dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                    <h5 className="font-bold text-blue-900 dark:text-blue-300">Security Note</h5>
                    <p className="text-sm text-blue-700 dark:text-blue-400/80 leading-relaxed mt-1">
                        Any changes made here will apply immediately to all new bookings. Existing pending orders will remain on the commission rates they were created with. Please double-check values before saving.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
