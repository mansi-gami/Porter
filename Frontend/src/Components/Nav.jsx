import React, { useState, useEffect } from "react";
import Profile from "../DropDown/Profile";
import NotificationDropdown from "../DropDown/Dropdownnotification";
import { Menu, Search, Bell, Sun, Moon } from "lucide-react";
import api from "../utils/api";
import { useTheme } from "./ThemeContext";

const Nav = ({ onMenuClick, isSidebarOpen }) => {
  const [openProfile, setOpenProfile] = useState(false);
  const [openNotification, setOpenNotification] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const [adminInfo, setAdminInfo] = useState(null);
  const [hasUnread, setHasUnread] = useState(false);

  useEffect(() => {
    const info = localStorage.getItem('adminInfo');
    if (info) {
      try {
        setAdminInfo(JSON.parse(info));
      } catch (e) {
        console.error("Error parsing admin info", e);
      }
    }
    checkNotifications();

    // Check for updates every 2 minutes
    const interval = setInterval(checkNotifications, 120000);
    return () => clearInterval(interval);
  }, []);

  const checkNotifications = async () => {
    try {
      const response = await api.get('/notification/all');
      const allNotifications = response.data.notifications || [];
      const unread = allNotifications.some(n => !n.isRead);
      setHasUnread(unread);
    } catch (error) {
      console.error("Error checking unread status:", error);
    }
  };

  return (
    <nav className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-6 sticky top-0 z-40 transition-colors duration-300">
      <div className="flex items-center space-x-4">
        <button
          onClick={onMenuClick}
          className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="hidden md:flex items-center relative">
          <Search className="w-4 h-4 absolute left-3 text-gray-400 dark:text-gray-500" />
          <input
            type="text"
            placeholder="Search orders, drivers..."
            className="pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-gray-800 transition-all dark:text-gray-200"
          />
        </div>
      </div>

      <div className="flex items-center space-x-3">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl transition-all duration-500 flex items-center justify-center group relative overflow-hidden bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 hover:shadow-lg dark:hover:shadow-none hover:scale-110 active:scale-95"
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          <div className="relative z-10">
            {theme === 'light' ? (
              <Moon className="w-5 h-5 text-gray-600 group-hover:text-indigo-600 transition-colors duration-300" />
            ) : (
              <Sun className="w-5 h-5 text-yellow-400 group-hover:text-yellow-300 transition-colors duration-300 animate-pulse" />
            )}
          </div>
          <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${theme === 'light' ? 'bg-indigo-50/50' : 'bg-yellow-400/5'
            }`} />
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setOpenNotification(!openNotification);
              setOpenProfile(false);
            }}
            className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg relative transition-colors"
          >
            <Bell className="w-6 h-6" />
            {hasUnread && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-gray-800" />
            )}
          </button>

          <NotificationDropdown
            open={openNotification}
            onClose={() => setOpenNotification(false)}
            onUpdate={checkNotifications}
          />
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => {
              setOpenProfile(!openProfile);
              setOpenNotification(false);
            }}
            className="flex items-center space-x-2 p-1 pl-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 leading-tight">
                {adminInfo?.firstName || "Admin User"}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {adminInfo?.role || "Super Admin"}
              </p>
            </div>
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-300 font-bold border-2 border-blue-200 dark:border-blue-800 overflow-hidden shadow-inner">
              {adminInfo?.image ? (
                <img
                  src={`http://192.168.29.245:4000/upload/${adminInfo.image}`}
                  alt=""
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = `<span class="text-xs">${adminInfo.firstName?.charAt(0) || 'A'}</span>`;
                  }}
                />
              ) : (
                "AD"
              )}
            </div>
          </button>

          <Profile
            open={openProfile}
            onClose={() => setOpenProfile(false)}
          />
        </div>
      </div>
    </nav>
  );
};

export default Nav;
