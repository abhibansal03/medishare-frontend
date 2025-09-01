import React, { useEffect, useState } from 'react';
import { Heart, Search, Edit, Trash2, Package, Building2, Calendar, Hash, Mail, Pill, User, Plus } from 'lucide-react';
import axios from 'axios';
import { jwtDecode } from "jwt-decode";
import { toast } from 'react-toastify';
import {server_url} from '../config/url';

export default function ListedMedicinesPage() {
  const [emailId, setEmailId] = useState('');
  const [medicines, setMedicines] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [editIndex, setEditIndex] = useState(null); // index of the row being edited
  const [editableMedicine, setEditableMedicine] = useState({});
  const [editData, setEditData] = useState({});

  useEffect(() => {
  const token = localStorage.getItem("token");
  if (token) {
    try {
      const decoded = jwtDecode(token);
      setEmailId(decoded.email); // now emailId will be available
    } catch (err) {
      console.error("Invalid token", err);
    }
  }
}, []);

  const handleFetch = async () => {
    if (!emailId.trim()) {
      setError('Please enter an email ID');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(emailId)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    setError('');
    setMedicines([]);

    try {
      // Replace this with your actual API endpoint
      // const response = await fetch(`/api/medicines?email=${emailId}`);
      // const data = await response.json();
      // setMedicines(data);
      let url = server_url+"/donor/medicinefetchdet";

      const formData = new URLSearchParams();
    formData.append("emailId", emailId);
     
      let resp = await axios.post(url, formData, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      if (resp.data.status == true) {
        toast.success(resp.data.msg);
        setMedicines(resp.data.obj);
      }
      else {
        toast.error(resp.data.msg);
      }
      
      // For now, simulate API call
      setTimeout(() => {
        // This will be replaced with actual database data
        
        setIsLoading(false);
      }, 1000);
    } catch (err) {
      setError('Failed to fetch medicines. Please try again.');
      setIsLoading(false);
    }
  };

  const handleEdit = (index) => {
  setEditIndex(index);
  const selected = {
    ...medicines[index],
    previousMedicine: medicines[index].medicine // required for backend update
  };
  setEditableMedicine(selected);
  setEditData(selected);
};

  const handleInputChange = (e) => {
    const { name, value } = e.target;
  setEditData((prev) => ({ ...prev, [name]: value }));
  setEditableMedicine((prev) => ({ ...prev, [name]: value }));
  };

const handleEditSave = async () => {
  try {
    const url = server_url+"/donor/editmed";
    const formData = new URLSearchParams();

    for (let key in editableMedicine) {
      formData.append(key, editableMedicine[key]);
    }

    formData.append('emailId', emailId);
    formData.append('previousMedicine', medicines[editIndex].medicine); // Use old name

    console.log("Sending payload", Object.fromEntries(formData));

    const resp = await axios.post(url, formData, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" }
    });

    toast.success(resp.data.msg);

    if (resp.data.status) {
      const updated = [...medicines];
      updated[editIndex] = editableMedicine;
      setMedicines(updated);
      setEditIndex(null);
      setEditableMedicine({});
      setEditData({});
    }
  } catch (err) {
    console.error("Save failed", err);
  }
};



  const handleDelete = async (medicineName) => {
    if (window.confirm('Are you sure you want to delete this medicine?')) {
      try {
        // Replace this with your actual API endpoint
        // await fetch(`/api/medicines/${medicineId}`, { method: 'DELETE' });

        let url = server_url+"/donor/deletemedicine";

      const formData = new URLSearchParams();
    formData.append("emailId", emailId);
    formData.append("medicine", medicineName);
     
      let resp = await axios.post(url, formData, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      if (resp.data.status == true) {
        toast.success(resp.data.msg);
        setMedicines([]);
      }
      else {
        toast.error(resp.data.msg);
      }
      
        
        setMedicines(prev => prev.filter((med) => 
          (med.id || index) !== medicineName
        ));
        // You can show a success message here
        console.log('Medicine deleted successfully');
      } catch (err) {
        console.error('Error deleting medicine:', err);
        setError('Failed to delete medicine. Please try again.');
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const isExpiringSoon = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 90 && diffDays > 0; // Expiring within 3 months
  };

  const isExpired = (expiryDate) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    return expiry < today;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-red-500 p-3 rounded-full mr-3">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-red-500">Listed Medicines</h1>
          </div>
          <p className="text-gray-600">View and manage your available medicines</p>
        </div>

        {/* Main Container */}
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6">
            <h2 className="text-2xl font-semibold text-white flex items-center">
              <User className="w-6 h-6 mr-2" />
              Medicine Inventory
            </h2>
          </div>

          <div className="p-8">
            {/* Email Input Section */}
            <div className="mb-8">
              <div className="flex flex-col md:flex-row gap-4 items-end max-w-2xl mx-auto">
                <div className="flex-1 w-full">
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <Mail className="w-4 h-4 mr-2 text-red-500" />
                    Email ID
                  </label>
                  <input
                    type="email"
                    value={emailId}
                    readOnly
                    style={{
                        backgroundColor: "#f0f0f0",
                        cursor: "not-allowed",
                        color: "#555", 
                      }}
                    onChange={(e) => {
                      setEmailId(e.target.value);
                      if (error) setError('');
                    }}
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      error ? 'border-red-500' : 'border-gray-200'
                    }`}
                    placeholder="Enter email to fetch medicines"
                  />
                  {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
                </div>
                <button
                  onClick={handleFetch}
                  disabled={isLoading}
                  className="w-full md:w-auto bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 flex items-center justify-center shadow-lg disabled:opacity-50 min-w-[120px]"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  ) : (
                    <Search className="w-5 h-5 mr-2" />
                  )}
                  {isLoading ? 'Fetching...' : 'Fetch'}
                </button>
              </div>
            </div>

            {/* Medicines List */}
{medicines.length > 0 ? (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <h3 className="text-lg font-semibold text-gray-800 flex items-center">
        <Pill className="w-5 h-5 mr-2 text-red-500" />
        Available Medicines ({medicines.length})
      </h3>
      <div className="text-sm text-gray-500">User: {emailId}</div>
    </div>

    {medicines.map((medicine, index) => (
      <div
        key={medicine.id || index}
        className={`bg-gradient-to-r from-gray-50 to-white border-2 rounded-lg p-4 md:p-6 shadow-sm hover:shadow-md transition-all duration-200 ${
          isExpired(medicine.expiryDate || medicine.expdate)
            ? 'border-red-300 bg-red-50'
            : isExpiringSoon(medicine.expiryDate || medicine.expdate)
            ? 'border-yellow-300 bg-yellow-50'
            : 'border-gray-200'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-4 gap-4">
          <div className="flex items-center flex-1">
            <div className="bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold mr-3 flex-shrink-0">
              {index + 1}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-lg font-semibold text-gray-800 flex items-center break-words">
                <Pill className="w-4 h-4 mr-2 text-red-500 flex-shrink-0" />
                {editIndex === index ? (
                  <input
                    type="text"
                    name="medicine"
                    value={editData.medicine ?? ''}
                    onChange={handleInputChange}
                    className="border p-1 rounded w-full"
                  />
                ) : (
                  medicine.medName || medicine.medicine
                )}
              </h4>
              {(isExpired(medicine.expiryDate || medicine.expdate) || isExpiringSoon(medicine.expiryDate || medicine.expdate)) && (
                <div className="flex items-center mt-1">
                  {isExpired(medicine.expiryDate || medicine.expdate) ? (
                    <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                      Expired
                    </span>
                  ) : (
                    <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                      Expiring Soon
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            {editIndex === index ? (
              <>
                <button
                  onClick={handleEditSave}
                  className="bg-green-500 text-white px-3 py-2 md:px-4 rounded-lg hover:bg-green-600 transition-colors text-sm font-medium shadow-sm"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setEditIndex(null);
                    setEditData({});
                  }}
                  className="bg-gray-400 text-white px-3 py-2 md:px-4 rounded-lg hover:bg-gray-500 transition-colors text-sm font-medium shadow-sm"
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleEdit(index, medicine)}
                  className="bg-blue-500 text-white px-3 py-2 md:px-4 rounded-lg hover:bg-blue-600 transition-colors flex items-center text-sm font-medium shadow-sm"
                >
                  <Edit className="w-4 h-4 mr-1" />
                  <span className="hidden sm:inline">Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(medicine.medicine || index)}
                  className="bg-red-500 text-white px-3 py-2 md:px-4 rounded-lg hover:bg-red-600 transition-colors flex items-center text-sm font-medium shadow-sm"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  <span className="hidden sm:inline">Delete</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4 mb-4">
          <div className="flex items-center text-sm min-w-0">
            <Hash className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0" />
            <span className="font-medium text-gray-600">Qty:</span>
            {editIndex === index ? (
              <input
                type="text"
                name="qty"
                value={editData.qty || ''}
                onChange={handleInputChange}
                className="ml-1 border p-1 rounded w-full"
              />
            ) : (
              <span className="ml-1 text-gray-800 truncate">{medicine.qty}</span>
            )}
          </div>
          <div className="flex items-center text-sm min-w-0">
            <Package className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0" />
            <span className="font-medium text-gray-600">Type:</span>
            <span className="ml-1 text-gray-800 truncate">{medicine.packingType || medicine.packing}</span>
          </div>
          <div className="flex items-center text-sm min-w-0">
            <Calendar className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0" />
            <span className="font-medium text-gray-600">Expiry:</span>
            {editIndex === index ? (
              <input
                type="date"
                name="expiryDate"
                value={editData.expiryDate || ''}
                onChange={handleInputChange}
                className="ml-1 border p-1 rounded"
              />
            ) : (
              <span className={`ml-1 truncate ${
                isExpired(medicine.expiryDate || medicine.expdate)
                  ? 'text-red-600 font-semibold'
                  : isExpiringSoon(medicine.expiryDate || medicine.expdate)
                  ? 'text-yellow-600 font-semibold'
                  : 'text-gray-800'
              }`}>
                {formatDate(medicine.expiryDate || medicine.expdate)}
              </span>
            )}
          </div>
          <div className="flex items-center text-sm min-w-0">
            <Building2 className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0" />
            <span className="font-medium text-gray-600">Company:</span>
            {editIndex === index ? (
              <input
                type="text"
                name="company"
                value={editData.company || ''}
                onChange={handleInputChange}
                className="ml-1 border p-1 rounded w-full"
              />
            ) : (
              <span className="ml-1 text-gray-800 truncate">{medicine.company}</span>
            )}
          </div>
        </div>

        {(medicine.info || medicine.otherInfo) && (
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800 break-words">
              <strong>Additional Info:</strong> {medicine.info || medicine.otherInfo}
            </p>
          </div>
        )}
      </div>
    ))}
  </div>
) : !isLoading && emailId && (
  <div className="text-center py-12">
    <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
      <Pill className="w-10 h-10 text-gray-400" />
    </div>
    <h3 className="text-lg font-semibold text-gray-600 mb-2">No Medicines Found</h3>
    <p className="text-gray-500">No medicines are currently listed for this email address.</p>
  </div>
)}

{!emailId && medicines.length === 0 && (
  <div className="text-center py-12">
    <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
      <Search className="w-10 h-10 text-blue-500" />
    </div>
    <h3 className="text-lg font-semibold text-gray-600 mb-2">Enter Email to View Medicines</h3>
    <p className="text-gray-500">Please enter an email address to fetch and display listed medicines.</p>
  </div>
)}

          </div>
        </div>
      </div>
    </div>
  );
}