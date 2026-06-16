import React, { useRef, useEffect } from "react";
import { User, Settings, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/api";

const DropsownProfile = ({ open, onClose }) => {
  const dropdownRef = useRef(null);
  const [adminInfo, setAdminInfo] = React.useState(null);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // Call backend logout API
      await api.get('/admin/logout');
    } catch (error) {
      console.error("Logout API error:", error);
    } finally {
      // Clear local storage regardless of API success
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminInfo');
      onClose();
      navigate('/login');
    }
  };

  useEffect(() => {
    const info = localStorage.getItem('adminInfo');
    if (info) {
      try {
        setAdminInfo(JSON.parse(info));
      } catch (e) {
        console.error("Error parsing admin info", e);
      }
    }
  }, [open]);

  // Close when click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  if (!open) return null;

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 top-12 w-64 bg-white dark:bg-gray-900 rounded-[1.5rem] shadow-2xl shadow-gray-200 dark:shadow-none border border-gray-100 dark:border-gray-800 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200"
    >
      <div className="p-5 border-b border-gray-50 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-950/30 flex items-center space-x-4">
        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-2xl overflow-hidden flex items-center justify-center text-blue-600 dark:text-blue-300 font-bold border border-blue-100 dark:border-blue-800 shadow-inner">
          {adminInfo?.image ? (
            <img src={`http://192.168.29.245:4000/upload/${adminInfo.image}`} alt="" className="w-full h-full object-cover" />
          ) : (
            "AD"
          )}
        </div>
        <div>
          <p className="text-sm font-black text-gray-800 dark:text-gray-100 leading-tight">
            {adminInfo?.firstName} {adminInfo?.lastName}
          </p>
          <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">
            {adminInfo?.role}
          </p>
        </div>
      </div>

      <Link
        to="/profile"
        className="flex items-center gap-3 px-4 py-4 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        onClick={onClose}
      >
        <User size={18} className="text-blue-500" />
        Admin Profile
      </Link>

      <Link
        to="/settings"
        className="flex items-center gap-3 px-4 py-4 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
        onClick={onClose}
      >
        <Settings size={18} className="text-gray-400" />
        System Settings
      </Link>

      <div className="p-1 border-t border-gray-50 dark:border-gray-800">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-4 py-4 text-sm font-black text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors uppercase tracking-widest"
        >
          <LogOut size={18} />
          Terminate Session
        </button>
      </div>
    </div>
  );
};

export default DropsownProfile;
