import React, { useState } from 'react';
import { Search, MapPin, Stethoscope, User, Phone, Mail, Calendar, Package, Heart, Activity, Shield, HelpCircle } from 'lucide-react';
import axios from 'axios';
import {server_url} from '../config/url';

const MedicalEquipmentFinder = () => {
  const [searchData, setSearchData] = useState({
    city: '',
    equipmentName: ''
  });
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDonor, setSelectedDonor] = useState(null);
  const [showDonorModal, setShowDonorModal] = useState(false);

  const handleInputChange = (e) => {
    setSearchData({
      ...searchData,
      [e.target.name]: e.target.value
    });
  };

  const handleSearch = async () => {
    if (!searchData.city || !searchData.equipmentName) {
      alert('Please fill in both city and equipment name');
      return;
    }

    setLoading(true);
  try {
    const params = new URLSearchParams();
    params.append('city', searchData.city);
    params.append('equipmentName', searchData.equipmentName);

    const res = await axios.post(
      server_url+"/needy/equipfinder",
      params, // since you're using x-www-form-urlencoded
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      }
    );

    // Expected response: { success: true, data: [...] }
    setEquipment(res.data.obj || []);
  } catch (err) {
    console.error("Search failed", err);
    setEquipment([]);
  } finally {
    setLoading(false);
  }
  };

  const handleDonorDetails = async (emailId) => {
    try {
    const res = await axios.post(server_url+"/donor/fetchdetails", {
      emailId,
    });

    if (res.data.status) {
      const donor = res.data.obj;

      setSelectedDonor({
        name: donor.name,
        email: donor.emailId,
        phone: donor.contactNumber,
        address: donor.currentAddress,
        city: donor.currentCity,
        occupation: donor.occupation,
      });

      setShowDonorModal(true);
    } else {
      alert("Donor not found");
    }
  } catch (err) {
    console.error("Error fetching donor:", err);
    alert("Unable to fetch donor details.");
  }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  const getConditionColor = (condition) => {
    switch (condition.toLowerCase()) {
      case 'excellent': return 'bg-green-100 text-green-800';
      case 'good': return 'bg-blue-100 text-blue-800';
      case 'like new': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category) => {
    if (!category || typeof category !== 'string') return <HelpCircle />;
    switch (category.toLowerCase()) {
      case 'diagnostic equipment': return <Activity className="h-4 w-4" />;
      case 'mobility aid': return <Shield className="h-4 w-4" />;
      case 'respiratory equipment': return <Heart className="h-4 w-4" />;
      default: return <Stethoscope className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-lg border-b-4 border-gradient-to-r from-purple-500 to-blue-500">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-4xl font-bold text-gray-800 text-center mb-2">
            Medical Equipment Finder
          </h1>
          <p className="text-gray-600 text-center">Find available medical equipment in your city</p>
        </div>
      </div>

      {/* Search Section */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-100">
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="relative">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                City
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  name="city"
                  value={searchData.city}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                  placeholder="Enter your city"
                />
              </div>
            </div>
            
            <div className="relative">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Equipment Name
              </label>
              <div className="relative">
                <Stethoscope className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  name="equipmentName"
                  value={searchData.equipmentName}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
                  placeholder="Enter equipment name"
                />
              </div>
            </div>
          </div>
          
          <button
            onClick={handleSearch}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-600 hover:to-blue-600 transform hover:scale-105 transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              <>
                <Search className="h-5 w-5" />
                Find Now
              </>
            )}
          </button>
        </div>

        {/* Results Section */}
        {equipment.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Available Equipment ({equipment.length} found)
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {equipment.map((item) => (
                <div key={item._id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden">
                  <div className="bg-gradient-to-r from-purple-500 to-blue-500 p-4">
                    <h3 className="text-xl font-bold text-white">{item.equipmentName}</h3>
                    <p className="text-purple-100">{item.brand}</p>
                  </div>
                  
                  <div className="p-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getConditionColor(item.condition)}`}>
                          {item.condition}
                        </span>
                        <span className="text-sm text-gray-600 font-medium">
                          Qty: {item.quantity}
                        </span>
                      </div>
                      
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-2">
                          {getCategoryIcon(item.equipmentType)}
                          <span className="text-sm font-medium text-gray-700">
                            {item.equipmentType}
                          </span>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Description</p>
                          <p className="text-sm text-gray-700">{item.description}</p>
                        </div>
                        
                        <div>
                          <p className="text-xs text-gray-500 font-medium">Purchase Year </p>
                          <p className="text-sm text-gray-700">{item.purchaseYear}</p>
                        </div>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleDonorDetails(item.donorEmail)}
                      className="w-full mt-6 bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 px-4 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-600 transform hover:scale-105 transition-all duration-200 shadow-md flex items-center justify-center gap-2"
                    >
                      <User className="h-4 w-4" />
                      Donor Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Results */}
        {equipment.length === 0 && searchData.city && searchData.equipmentName && !loading && (
          <div className="text-center py-12">
            <div className="bg-white rounded-xl shadow-lg p-8 max-w-md mx-auto">
              <Stethoscope className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No equipment found</h3>
              <p className="text-gray-500">Try searching with different keywords or city name.</p>
            </div>
          </div>
        )}
      </div>

      {/* Donor Details Modal */}
      {showDonorModal && selectedDonor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-purple-500 to-blue-500 p-6 text-white rounded-t-2xl">
              <h3 className="text-2xl font-bold">Donor Details</h3>
              
            </div>
            
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Full Name</p>
                  <p className="font-semibold text-gray-800">{selectedDonor.name}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Phone Number</p>
                  <p className="font-semibold text-gray-800">{selectedDonor.phone}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Email Address</p>
                  <p className="font-semibold text-gray-800">{selectedDonor.email}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Address</p>
                  <p className="font-semibold text-gray-800">{selectedDonor.address}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Stethoscope className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Occupation</p>
                  <p className="font-semibold text-gray-800">{selectedDonor.occupation}</p>
                </div>
              </div>
              
              
            </div>
            
            <div className="p-6 border-t border-gray-200 flex gap-3">
              <button
                onClick={() => setShowDonorModal(false)}
                className="flex-1 bg-gray-500 text-white py-3 px-4 rounded-lg font-semibold hover:bg-gray-600 transition-colors duration-200"
              >
                Close
              </button>
              <button
                onClick={() => window.open(`tel:${selectedDonor.phone}`)}
                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Phone className="h-4 w-4" />
                Call Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalEquipmentFinder;