import React, { useState } from 'react';
import { 
  Bell, 
  User, 
  LogOut, 
  Menu, 
  X, 
  Heart, 
  Search, 
  Package, 
  Clock, 
  MapPin, 
  Pill, 
  Stethoscope, 
  Eye, 
  Edit, 
  CheckCircle, 
  AlertCircle, 
  Calendar,
  Target,
  BarChart3,
  Filter,
  Plus,
  Download,
  FileText,
  Shield,
  Users,
  Phone
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NeedyDashboard = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const navigate=useNavigate();
  const { logout } = useAuth();
  
    const handleLogout = () => {
      logout();
      navigate('/auth', { replace: true });
    };

  const featureCards = [
    {
          id: 1,
          title: 'Needy Profile',
          description: 'A digital resource that contains Users verified Identity ',
          icon: <User className="h-6 w-6" />,
          action: 'Profile',
          stats: '128 lives impacted',
          link: 'needy-details'
    },
    {
      id: 2,
      title: 'Find Medicine',
      description: 'Search for available medicines by city name and medicine name',
      icon: <Search className="h-6 w-6" />,
      action: 'Search Now',
      stats: '1,200+ medicines available',
      link: 'med-finder'
    },
    {
      id: 3,
      title: 'Find Equipment',
      description: 'Locate medical equipment from verified donors',
      icon: <Stethoscope className="h-6 w-6" />,
      action: 'Find Equipment',
      stats: '350+ equipment available',
      link: 'equip-finder'
    },
    /* {
      id: 3,
      title: 'My Requests',
      description: 'Track all your medicine and equipment requests',
      icon: <FileText className="h-6 w-6" />,
      action: 'View Requests',
      stats: '23 total requests'
    },
    {
      id: 4,
      title: 'Request Medicine',
      description: 'Submit a request for specific medicines you need',
      icon: <Plus className="h-6 w-6" />,
      action: 'Create Request',
      stats: '5 pending requests'
    },
    {
      id: 5,
      title: 'Emergency Help',
      description: 'Get immediate assistance for urgent medical needs',
      icon: <AlertCircle className="h-6 w-6" />,
      action: 'Get Help',
      stats: '24/7 support available'
    }, */
    {
      id: 4,
      title: 'Profile Settings',
      description: 'Update your profile and medical information',
      icon: <User className="h-6 w-6" />,
      action: 'Edit Profile',
      stats: 'Profile 90% complete',
      link: 'update-password'
    }
  ];

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'fulfilled': return 'bg-green-100 text-green-800';
      case 'in progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency.toLowerCase()) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority.toLowerCase()) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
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
              <div className="relative">
                <Bell className="h-6 w-6 text-gray-600 hover:text-gray-800 cursor-pointer" />
                <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  2
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <img
                  src="https://images.unsplash.com/photo-1494790108755-2616c9c08b7a?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80"
                  alt="Profile"
                  className="h-8 w-8 rounded-full"
                />
                <span className="hidden md:block text-gray-700 font-medium">Abhishek Bansal</span>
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
                onClick={() => navigate("/med-finder")}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'finder' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Search className="h-5 w-5" />
                <span>Medicine Finder</span>
              </button>
              {/* <button
                onClick={() => setActiveTab('requests')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'requests' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <FileText className="h-5 w-5" />
                <span>My Requests</span>
              </button>
              <button
                onClick={() => setActiveTab('emergency')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === 'emergency' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <AlertCircle className="h-5 w-5" />
                <span>Emergency</span>
              </button> */}
              <button
                onClick={() => navigate("/needy-details")}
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
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome back, Abhishek!</h1>
            <p className="text-gray-600">Find the medicines and equipment you need from our verified donors.</p>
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

export default NeedyDashboard;