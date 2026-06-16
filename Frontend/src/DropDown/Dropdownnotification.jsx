import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  X,
  Clock,
  CheckCircle2,
  MessageSquare,
  AlertCircle,
  ShieldCheck,
  ExternalLink
} from "lucide-react";
import api from "../utils/api";

const NotificationDropdown = ({ open, onClose, onUpdate }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (open) {
      fetchNotifications();
    }
  }, [open]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await api.get('/notification/all');
      // User requested: "do not show read notifications in page" 
      // Assuming the backend provides a 'read' status or we filter it locally.
      // If the API returns all, we filter for unread (isRead === false)
      const allNotifications = response.data.notifications || [];
      const unreadOnly = allNotifications.filter(n => !n.isRead);
      setNotifications(unreadOnly.slice(0, 8)); // Show recent 8 unread
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error("Error fetching navbar notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      // Specified API: http://192.168.29.245:4000/api/v1/notification/read/:Id
      await api.put(`/notification/read/${id}`);
      // Remove from local list as requested ("do not show in page")
      setNotifications(prev => prev.filter(n => n._id !== id));
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  // Close on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  if (!open) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'driver': return <ShieldCheck className="w-4 h-4 text-orange-500" />;
      case 'user': return <UserIcon className="w-4 h-4 text-purple-500" />;
      case 'alert': return <AlertCircle className="w-4 h-4 text-red-500" />;
      default: return <Bell className="w-4 h-4 text-blue-500" />;
    }
  };

  const UserIcon = ({ className }) => <MessageSquare className={className} />;

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 top-12 w-[380px] bg-white dark:bg-gray-900 rounded-[2rem] shadow-2xl border border-gray-100 dark:border-gray-800 z-[100] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
    >
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-50 dark:border-gray-800 flex items-center justify-between bg-gray-50/30 dark:bg-gray-950/30">
        <div>
          <h3 className="text-sm font-black text-gray-800 dark:text-gray-100 uppercase tracking-widest">Recent Activity</h3>
          <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-tighter mt-0.5">
            {notifications.length} New Alerts
          </p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-400 transition-all"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* List */}
      <div className="max-h-[400px] overflow-y-auto scrollbar-hide">
        {loading ? (
          <div className="p-12 text-center space-y-3 animate-pulse">
            <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full mx-auto" />
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Syncing alerts...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-16 text-center space-y-4">
            <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/10 rounded-[1.5rem] flex items-center justify-center text-blue-200 dark:text-blue-800 mx-auto">
              <Bell className="w-8 h-8 opacity-50" />
            </div>
            <p className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest">Inbox is clear</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-gray-800/50">
            {notifications.map((item) => (
              <div
                key={item._id}
                onClick={() => handleMarkAsRead(item._id)}
                className="px-6 py-5 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer group transition-all relative overflow-hidden"
              >
                <div className="flex items-start gap-4">
                  <div className={`p-2.5 rounded-xl bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-800 group-hover:scale-110 transition-transform`}>
                    {getIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0 pr-10">
                    <div className="flex items-center justify-between mb-0.5">
                      <h4 className="text-xs font-black text-gray-800 dark:text-gray-100 uppercase tracking-tight mb-0.5 truncate italic">
                        {item.title}
                      </h4>
                      <CheckCircle2 className="w-4 h-4 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity absolute right-6 top-6" />
                    </div>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium leading-snug line-clamp-2">
                      {item.message}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1.5 text-[9px] text-gray-400 font-bold uppercase tracking-tighter">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-2 border-t border-gray-50 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-950/30">
        <Link
          to="/notifications"
          onClick={onClose}
          className="flex items-center justify-center gap-2 w-full py-4 text-[10px] font-black text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-2xl transition-all uppercase tracking-[0.2em]"
        >
          Administrative Center
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
};

export default NotificationDropdown;
