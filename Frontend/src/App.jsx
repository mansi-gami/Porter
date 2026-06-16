import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './Components/Layout'
import Dashboard from './Pages/Dashboard'
import Users from './Pages/Users'
import Login from './Pages/Login'
import Drivers from './Pages/Drivers'
import Orders from './Pages/Orders'
import Vehicles from './Pages/Vehicles'
import Earning from './Pages/Earning'
import SettingsPage from './Pages/SettingsPage'
import AdminProfile from './Pages/AdminProfile'
import Notifications from './Pages/Notifications'
import ReferEarn from './Pages/ReferEarn'
import HelpSupport from './Pages/HelpSupport'
import DropsownProfile from './DropDown/Profile'
import NotificationDropdown from './DropDown/Dropdownnotification'
import ProtectedRoute from './Components/ProtectedRoute'

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="drivers" element={<Drivers />} />
        <Route path="orders" element={<Orders />} />
        <Route path="vehicles" element={<Vehicles />} />
        <Route path="earnings" element={<Earning />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="reports" element={<div className="p-6 text-2xl font-bold text-gray-800">Reports <span className="text-sm font-normal text-gray-500 block">This module is currently being developed.</span></div>} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="refer-earn" element={<ReferEarn />} />
        <Route path="help-support" element={<HelpSupport />} />
        <Route path="charges" element={<SettingsPage />} />
      </Route>


    </Routes>
  )
}

export default App
