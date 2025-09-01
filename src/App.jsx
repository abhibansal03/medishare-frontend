import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Auth from './pages/Auth';
import ProtectedRoute from './components/auth/ProtectedRoute';
import DonorDashboard from './pages/DonorDashboard';
import NeedyDashboard from './pages/NeedyDashboard';
import DonorForm from './pages/DonorForm';
import AvailMedicineForm from './pages/AvailMedicineForm';
import ListedMedicinesPage from './pages/ListedMedicines';
import MedicalEquipmentForm from './pages/MedicalEquipment';
import NeedyProfileForm from './pages/NeedyForm';
import MedicineFinder from './pages/MedicineFinder';
import MedicalEquipmentFinder from './pages/EquipmentFinder';
import ProfileSettings from './pages/ProfileSettings';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  return (
     <AuthProvider>
      <Router>
        <ToastContainer 
        position="top-right"
        autoClose={3000}   // 3 seconds
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
      />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute userType="donor" />}>
            <Route path="/donor-dashboard" element={<DonorDashboard />} />
            {/* You can add nested routes for donor here */}
            <Route path="/donor-details" element={<DonorForm />}  />
            <Route path="/med-details" element={<AvailMedicineForm />} />
            <Route path="/listed-med" element={<ListedMedicinesPage />} />
            <Route path='/equip-details' element={<MedicalEquipmentForm />} />
            <Route path='/update-password' element={<ProfileSettings />} />
          </Route>

          <Route element={<ProtectedRoute userType="needy" />}>
            <Route path="/needy-dashboard" element={<NeedyDashboard />} />
            {/* Add nested routes for needy users here */}
            <Route path="/needy-details" element={<NeedyProfileForm />} />
            <Route path="/med-finder" element={<MedicineFinder />} />
            <Route path="/equip-finder" element={<MedicalEquipmentFinder />} />
            <Route path='/update-password' element={<ProfileSettings />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;