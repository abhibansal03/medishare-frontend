import React, { useState } from 'react';
import { 
  Bell, 
  User, 
  LogOut, 
  Menu, 
  X, 
  Heart, 
  Plus, 
  Package, 
  Users, 
  TrendingUp, 
  Clock, 
  MapPin, 
  Pill, 
  Stethoscope, 
  Eye, 
  Edit, 
  Trash2, 
  CheckCircle, 
  AlertCircle, 
  Calendar,
  Award,
  Target,
  BarChart3,
  Search,
  Filter,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jwtDecode } from "jwt-decode";

const DonorDashboard = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const navigate=useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/auth', { replace: true });
  };

  const token = localStorage.getItem("token");
  let decoded = null;
  if (token) {
    decoded = jwtDecode(token);
    console.log(decoded);
  }

  const featureCards = [
    {
      id: 1,
      title: 'Donor Profile',
      description: 'A digital resource that contains Users verified Identity ',
      icon: <User className="h-6 w-6" />,
      action: 'Profile',
      stats: '128 lives impacted',
      link: 'donor-details'
    },
    {
      id: 2,
      title: 'Add Medicine',
      description: 'Donate unused medicines to help those in need',
      icon: <Pill className="h-6 w-6" />,
      action: 'Donate Now',
      stats: '32 medicines donated',
      link: 'med-details'
    },
    {
      id: 3,
      title: 'Add Equipment',
      description: 'Share medical equipment with healthcare facilities',
      icon: <Stethoscope className="h-6 w-6" />,
      action: 'Add Equipment',
      stats: '13 equipment donated',
      link: 'equip-details'
    },
    {
      id: 4,
      title: 'Medicine Donations',
      description: 'Track and manage all your donation activities',
      icon: <Package className="h-6 w-6" />,
      action: 'View All',
      stats: '45 total donations',
      link: 'listed-med'
    },
    
    /* {
      id: 5,
      title: 'Donation Requests',
      description: 'View and respond to specific donation requests',
      icon: <Heart className="h-6 w-6" />,
      action: 'View Requests',
      stats: '12 pending requests'
    }, */
    {
      id: 5,
      title: 'Profile Settings',
      description: 'Update your donor profile and preferences',
      icon: <User className="h-6 w-6" />,
      action: 'Edit Profile',
      stats: 'Profile 95% complete',
      link: 'update-password'
    }
  ];

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in transit': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Menu */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="md:hidden text-gray-600 hover:text-gray-800"
              >
                <Menu className="h-6 w-6" />
              </button>
              <div className="flex items-center space-x-2">
                <div className="bg-gradient-to-r from-blue-500 to-green-500 p-2 rounded-lg">
                  <Heart className="h-6 w-6 text-white" />
                </div>
                <span className="text-xl font-bold text-gray-800">MediShare</span>
              </div>
            </div>

            {/* Right Side */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <img
                  src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
                  alt="Profile"
                  className="h-8 w-8 rounded-full"
                />
                <span className="hidden md:block text-gray-700 font-medium">{decoded?.fullName || "Donor"}</span>
              </div>
              <LogOut onClick={handleLogout} className="h-6 w-6 text-gray-600 hover:text-gray-800 cursor-pointer" />
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <div className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out fixed md:static inset-y-0 left-0 z-50 w-64 bg-white shadow-lg`}>
          <div className="p-6">
            <div className="space-y-2">
              <button
                onClick={() => setActiveTab('overview')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'overview' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <BarChart3 className="h-5 w-5" />
                <span>Overview</span>
              </button>
              <button
                onClick={() => navigate("/listed-med")}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'donations' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Package className="h-5 w-5" />
                <span>Medicine Donations</span>
              </button>
              {/* <button
                onClick={() => setActiveTab('requests')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'requests' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Heart className="h-5 w-5" />
                <span>Requests</span>
              </button> */}
              <button
                onClick={() => navigate("/donor-details")}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'profile' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <User className="h-5 w-5" />
                <span>Profile</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome back, {decoded?.fullName || "Donor"}!</h1>
            <p className="text-gray-600">Here's what's happening with your donations today.</p>
          </div>



          {/* Feature Cards */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featureCards.map((card) => (
                <div
                  key={card.id}
                  className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200 p-6 group"
                >
                  <div className="flex items-start space-x-4 mb-4">
                    <div className="bg-gray-100 p-3 rounded-lg group-hover:bg-blue-50 transition-colors duration-200">
                      <div className="text-gray-600 group-hover:text-blue-600 transition-colors duration-200">
                        {card.icon}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">{card.title}</h3>
                      <p className="text-gray-600 text-sm leading-relaxed">{card.description}</p>
                    </div>
                  </div>
                  
                  <div className="border-t border-gray-100 pt-4">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-gray-500">{card.stats}</span>
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    </div>
                    <button onClick={()=>navigate("/"+card.link)} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-4 rounded-lg font-medium transition-colors duration-200">
                      {card.action}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default DonorDashboard;