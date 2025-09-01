import React, { useState } from 'react';
import { Search, MapPin, User, Phone, Mail, Calendar, Building, Activity } from 'lucide-react';
import axios from 'axios';
import {server_url} from '../config/url';

const MedicineFinder = () => {
  const [searchData, setSearchData] = useState({
    city: '',
    medicineName: ''
  });
  
  const [medicines, setMedicines] = useState([]);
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
  const { city, medicineName } = searchData;

  if (!city || !medicineName) return;

  setLoading(true);
  try {
    const res = await axios.post(
      server_url+"/needy/medicinefinder",
      ({ city, medicineName }), // since you're using x-www-form-urlencoded
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      }
    );

    // Expected response: { success: true, data: [...] }
    setMedicines(res.data.obj || []);
  } catch (err) {
    console.error("Search failed", err);
    setMedicines([]);
  } finally {
    setLoading(false);
  }
};


 async function showDonorDetails (emailId) {
    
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

  const closeDonorModal = () => {
    setShowDonorModal(false);
    setSelectedDonor(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white-50 to-whitesmoke-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 bg-white shadow-lg border-b-4 border-gradient-to-r from-purple-500 to-blue-500">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Medicine Finder</h1>
          <p className="text-gray-600">Find available medicines from verified donors in your city</p>
        </div>

        {/* Search Form */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="grid md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="inline w-4 h-4 mr-1" />
                City
              </label>
              <input
                type="text"
                name="city"
                value={searchData.city}
                onChange={handleInputChange}
                placeholder="Enter city name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Activity className="inline w-4 h-4 mr-1" />
                Medicine Name
              </label>
              <input
                type="text"
                name="medicineName"
                value={searchData.medicineName}
                onChange={handleInputChange}
                placeholder="Enter medicine name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <button
              onClick={handleSearch}
              disabled={loading}
              className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <Search className="w-5 h-5" />
              )}
              Find Now
            </button>
          </div>
        </div>

        {/* Results */}
        {medicines.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Available Medicines ({medicines.length} found)
            </h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {medicines.map((medicine) => (
                <div key={medicine._id} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 p-4">
                      <div>
                        <h3 className="text-xl font-bold text-white">{medicine.medicine}</h3>
                        <p className="text-purple-100">Brand: {medicine.company}</p>
                      </div>

                      {/* <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        medicine.donor.verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {medicine.donor.verified ? 'Verified' : 'Pending'}
                      </div>
                       */}
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="w-4 h-4 mr-2" />
                        Expires: {new Date(medicine.expiryDate).toLocaleDateString()}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Activity className="w-4 h-4 mr-2" />
                        Quantity: {medicine.qty} units
                      </div>
                      
                    </div>
                    
                    <p className="text-gray-700 text-sm mb-4">{medicine.otherInfo}</p>
                    
                    <button
                      onClick={() => showDonorDetails(medicine.emailId)}
                      className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-2 px-4 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                    >
                      <User className="w-4 h-4" />
                      Donor Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Results */}
        {medicines.length === 0 && searchData.city && searchData.medicineName && !loading && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Activity className="w-16 h-16 mx-auto" />
            </div>
            <h3 className="text-xl font-medium text-gray-600 mb-2">No medicines found</h3>
            <p className="text-gray-500">
              Try searching with different city or medicine name
            </p>
          </div>
        )}

        {/* Donor Details Modal */}
        {showDonorModal && selectedDonor && (
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6">
              <div className="flex items-center justify-between mb-4 bg-gradient-to-r from-purple-500 to-blue-500 p-6 text-white rounded">
                <h3 className="text-2xl font-bold">Donor Details</h3>
                
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <User className="w-5 h-5 text-gray-400 mr-3" />
                  <div>
                    <p className="font-medium text-gray-800">{selectedDonor.name}</p>
                    <p className="text-sm text-gray-600">
                     {/*  {selectedDonor.verified ? 'Verified Donor' : 'Verification Pending'} */}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <Mail className="w-5 h-5 text-gray-400 mr-3" />
                  <p className="text-gray-700">{selectedDonor.email}</p>
                </div>
                
                <div className="flex items-center">
                  <Phone className="w-5 h-5 text-gray-400 mr-3" />
                  <p className="text-gray-700">{selectedDonor.phone}</p>
                </div>
                
                <div className="flex items-center">
                  <Building className="w-5 h-5 text-gray-400 mr-3" />
                  <p className="text-gray-700">{selectedDonor.occupation}</p>
                </div>
                
                <div className="flex items-start">
                  <MapPin className="w-5 h-5 text-gray-400 mr-3 mt-1" />
                  <p className="text-gray-700">{selectedDonor.address}</p>
                </div>
              </div>
              
               <div className="mt-6 flex gap-3">
                <button 
                onClick={() => window.open(`tel:${selectedDonor.phone}`)}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-medium transition-colors duration-200">
                  Contact Donor
                </button>
                <button
                  onClick={closeDonorModal}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-lg font-medium transition-colors duration-200"
                >
                  Close
                </button>
              </div> 
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicineFinder;