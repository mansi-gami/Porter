import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Truck,
  Bike,
  Users,
  IndianRupee,
  BarChart3,
  Settings,
  Bell,
  Gift,
  HelpCircle,
  X
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const menuItems = [
    { title: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { title: 'Orders', icon: ShoppingBag, path: '/orders' },
    { title: 'Drivers', icon: Truck, path: '/drivers' },
    { title: 'Vehicles', icon: Bike, path: '/vehicles' },
    { title: 'Users', icon: Users, path: '/users' },
    { title: IndianRupee, isIcon: true, label: 'Earnings', icon: IndianRupee, path: '/earnings' },
    // { title: 'Reports', icon: BarChart3, path: '/reports' },
    { title: 'Notifications', icon: Bell, path: '/notifications' },
    { title: 'Refer & Earn', icon: Gift, path: '/refer-earn' },
    { title: 'Help & Support', icon: HelpCircle, path: '/help-support' },
    { title: 'Charges', icon: IndianRupee, path: '/charges' },
  ];

  return (
    <div className={`fixed left-0 top-0 h-full w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 z-50 transition-all duration-300 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">P</span>
          </div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 italic tracking-tight">Porter <span className="text-blue-600">Clone</span></h2>
        </div>
        <button onClick={onClose} className="p-1 lg:hidden text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
          <X className="w-6 h-6" />
        </button>
      </div>

      <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100%-80px)]">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-bold shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-200'
              }`
            }
          >
            <item.icon className={`w-5 h-5 ${item.isIcon ? 'text-current' : ''}`} />
            <span className="text-sm tracking-wide">{typeof item.title === 'string' ? item.title : item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;