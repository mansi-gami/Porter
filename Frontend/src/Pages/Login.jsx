import React, { useState } from 'react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, AlertCircle, Eye, EyeOff } from 'lucide-react';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            setError('Please enter both email and password.');
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const response = await api.post('/admin/login', {
                email,
                password
            });

            // Assuming API returns token and admin info
            const { token, admin } = response.data;
            if (token) {
                localStorage.setItem('adminToken', token);
                localStorage.setItem('adminInfo', JSON.stringify(admin));
                navigate('/'); // Redirect to dashboard
            }
        } catch (err) {
            console.error('Login error:', err);
            setError(err.response?.data?.message || 'Authentication failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col justify-center items-center p-4 transition-colors duration-500">
            {/* Logo Section */}
            <div className="mb-10 text-center">
                <div className="w-20 h-20 bg-blue-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-blue-200 dark:shadow-none transform rotate-12 relative group cursor-default">
                    <span className="text-white font-black text-4xl -rotate-12">P</span>
                    <div className="absolute inset-0 bg-white/10 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
                <h1 className="text-4xl font-black text-gray-900 dark:text-gray-100 tracking-tight italic">Porter <span className="text-blue-600">Clone</span></h1>
                <p className="text-gray-500 dark:text-gray-400 mt-3 font-medium">Control Center • Administrative Access</p>
            </div>

            {/* Login Card */}
            <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-2xl shadow-gray-200 dark:shadow-none border border-gray-100 dark:border-gray-800 overflow-hidden">
                <div className="p-10">
                    <form onSubmit={handleLogin} className="space-y-8">
                        {error && (
                            <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-5 flex items-start space-x-4 rounded-r-2xl animate-in slide-in-from-top-4">
                                <AlertCircle className="w-6 h-6 text-red-500 mt-0.5" />
                                <p className="text-sm text-red-700 dark:text-red-400 font-bold">{error}</p>
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] ml-1">Master Account</label>
                            <div className="relative group">
                                <Mail className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 group-focus-within:text-blue-500 transition-colors" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-gray-950 border border-transparent dark:border-gray-800 rounded-2xl text-sm font-black text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-gray-900 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-600"
                                    placeholder="admin@porterclone.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between ml-1">
                                <label className="text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em]">Secret Key</label>
                                <a href="#" className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest hover:underline">Reset</a>
                            </div>
                            <div className="relative group">
                                <Lock className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 group-focus-within:text-blue-500 transition-colors" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-12 pr-14 py-4 bg-gray-50 dark:bg-gray-950 border border-transparent dark:border-gray-800 rounded-2xl text-sm font-black text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-gray-900 transition-all placeholder:text-gray-400 dark:placeholder:text-gray-600"
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center ml-1">
                            <input
                                type="checkbox"
                                id="remember"
                                className="w-5 h-5 text-blue-600 bg-gray-50 dark:bg-gray-950 border-gray-200 dark:border-gray-800 rounded-lg focus:ring-blue-500/20 cursor-pointer transition-all"
                            />
                            <label htmlFor="remember" className="ml-3 text-xs font-black text-gray-500 dark:text-gray-400 cursor-pointer select-none uppercase tracking-widest">Keep me authenticated</label>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-5 rounded-2xl font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center space-x-3 transition-all duration-500 ${loading
                                ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed border border-gray-100 dark:border-gray-700'
                                : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-2xl hover:shadow-blue-500/30 active:scale-[0.97]'
                                }`}
                        >
                            {loading ? (
                                <div className="w-6 h-6 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    <LogIn className="w-5 h-5" />
                                    <span>Access Profile</span>
                                </>
                            )}
                        </button>
                    </form>
                </div>
                <div className="px-10 py-6 bg-gray-50/50 dark:bg-gray-950/50 border-t border-gray-100 dark:border-gray-800 text-center">
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.2em]">
                        Administrative Protocol: Unauthorized Access is strictly prohibited.
                    </p>
                </div>
            </div>

            {/* Help Link */}
            <p className="mt-10 text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase tracking-[0.2em]">
                System Issues? <a href="#" className="text-blue-600 dark:text-blue-400 hover:underline">Contact Network Intelligence</a>
            </p>
        </div>
    );
};

export default Login;
