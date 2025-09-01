import React, { useEffect, useState } from 'react';
import { Heart, Calendar, Package, Building2, Pill, Mail, Info, CheckCircle, Edit } from 'lucide-react';
import axios from "axios";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jwtDecode } from "jwt-decode";
import { toast } from 'react-toastify';
import {server_url} from '../config/url';

export default function AvailMedicineForm() {
  const navigate=useNavigate();
  const { logout } = useAuth();

    const [token,setToken]=useState(null);

  useEffect(()=>{
      const storedToken=localStorage.getItem("token");
      if(storedToken){
        //console.log("Token found: ",storedToken);
        setToken(storedToken);
      }
      else{
        console.log("Token Missing");
        //alert("Session expired! Please try login again");
        logout(); 
      }
    }, []);

    const dectoken = localStorage.getItem("token");
    let decoded = null;
      if (dectoken) {
        decoded = jwtDecode(dectoken);
      }

  const [formData, setFormData] = useState({
    emailId: decoded?.email || "",
    medicine: '',
    company: '',
    expiryDate: '',
    packing: '',
    qty: '',
    otherInfo: ''
  });

  const [errors, setErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.emailId) newErrors.emailId = 'Email ID is required';
    else if (!/\S+@\S+\.\S+/.test(formData.emailId)) newErrors.emailId = 'Invalid email format';
    
    if (!formData.medicine) newErrors.medicine = 'Medicine name is required';
    if (!formData.company) newErrors.company = 'Company name is required';
    if (!formData.expiryDate) newErrors.expiryDate = 'Expiry date is required';
    if (!formData.packing) newErrors.packing = 'Packing information is required';
    if (!formData.qty) newErrors.qty = 'Quantity is required';
    else if (isNaN(formData.qty) || parseInt(formData.qty) <= 0) newErrors.qty = 'Valid quantity is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  async function handleAvailToPublic () {
    try{
    let url = server_url+"/donor/medicinedetails";
    let token=localStorage.getItem("token");
    console.log(token);

    if(!token){
      toast.error("No token found. Please login again.");
      navigate("/auth"); 
      return;
    }

    if (!validateForm()) {
      toast.error("Please fill all required fields correctly before submitting.");
      return;
    }
     
      let resp = await axios.post(url, formData, {
        headers: { "Content-Type": "application/x-www-form-urlencoded",'authorization' : `Bearer ${token}` },
      });
      
      //alert(JSON.stringify(resp.data));
      if (resp.data.status == true) 
        toast.success(resp.data.msg);
      else {
        toast.error(resp.data.msg);
      }

    if (validateForm()) {
      toast.success('Medicine made available to public successfully!');
      console.log('Avail to Public:', formData);
    }
  }catch(err){
    if (err.response) {
      toast.error("Session expired. Please login again.");
      localStorage.removeItem('token');
      logout();
    navigate('/auth');
    } else {
      console.log("Fetch Failed ", err);f
      toast.error("Error fetching data");
    }
  }
  };

  async function handleUpdate ()  {
    try{
    let url = server_url+"/donor/medicinesupdate";
    let token=localStorage.getItem("token");
    console.log(token);

    if (!token) {
  toast.error("No token found. Please login again.");
  navigate("/auth");
  return;
}
     
      let resp = await axios.post(url, formData, {
        headers: { "Content-Type": "application/x-www-form-urlencoded", 'authorization' : `Bearer ${token}` },
      });
      //alert(JSON.stringify(resp.data));
      if (resp.data.status == true) 
        toast.success(resp.data.msg);
      else {
        toast.error(resp.data.msg);
      }

    if (validateForm()) {
      toast.success('Medicine information updated successfully!');
      console.log('Update:', formData);
    }
    }catch(err){
    if (err.response) {
      toast.error("Session expired. Please login again.");
      localStorage.removeItem('token');
      logout();
    navigate('/auth');
    } else {
      console.log("Fetch Failed ", err);f
      toast.error("Error fetching data");
    }
  }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-red-500 p-3 rounded-full mr-3">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-red-500">AvailMed.jsx</h1>
          </div>
          <p className="text-gray-600">Make medicines available to the public</p>
        </div>

        {/* Main Form Container */}
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6">
            <h2 className="text-2xl font-semibold text-white flex items-center">
              <Pill className="w-6 h-6 mr-2" />
              Medicine Availability Form
            </h2>
          </div>

          <div className="p-8">
            <div className="max-w-4xl mx-auto">
              {/* Form Section */}
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Email ID */}
                  <div className="md:col-span-2">
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <Mail className="w-4 h-4 mr-2 text-red-500" />
                      Email Id
                    </label>
                    <input
                      type="email"
                      name="emailId"
                      value={decoded?.email || "" }
                      readOnly
                      onChange={handleInputChange}
                      required
                      style={{
                        backgroundColor: "#f0f0f0",
                        cursor: "not-allowed",
                        color: "#555", 
                      }}
                      className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        errors.emailId ? 'border-red-500' : 'border-gray-200'
                      }`}
                      placeholder="Enter your email address"
                    />
                    {errors.emailId && <p className="text-red-500 text-sm mt-1">{errors.emailId}</p>}
                  </div>

                  {/* Medicine */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <Pill className="w-4 h-4 mr-2 text-red-500" />
                      Medicine
                    </label>
                    <input
                      type="text"
                      name="medicine"
                      value={formData.medicine}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        errors.medicine ? 'border-red-500' : 'border-gray-200'
                      }`}
                      placeholder="Medicine name"
                    />
                    {errors.medicine && <p className="text-red-500 text-sm mt-1">{errors.medicine}</p>}
                  </div>

                  {/* Company */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <Building2 className="w-4 h-4 mr-2 text-red-500" />
                      Company
                    </label>
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        errors.company ? 'border-red-500' : 'border-gray-200'
                      }`}
                      placeholder="Pharmaceutical company"
                    />
                    {errors.company && <p className="text-red-500 text-sm mt-1">{errors.company}</p>}
                  </div>

                  {/* Expiry Date */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <Calendar className="w-4 h-4 mr-2 text-red-500" />
                      Expiry Date
                    </label>
                    <input
                      type="date"
                      name="expiryDate"
                      value={formData.expiryDate}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        errors.expiryDate ? 'border-red-500' : 'border-gray-200'
                      }`}
                    />
                    {errors.expiryDate && <p className="text-red-500 text-sm mt-1">{errors.expiryDate}</p>}
                  </div>

                  {/* Packing */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <Package className="w-4 h-4 mr-2 text-red-500" />
                      Packing
                      
                    </label>
                    <select
                      name="packing"
                      value={formData.packing}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white ${
                        errors.packing ? 'border-red-500' : 'border-gray-200'
                      }`}
                    >
                      <option value="">Select packing type</option>
                      <option value="Strip of 10 tablets">Strip of 10 tablets</option>
                      <option value="Strip of 14 tablets">Strip of 14 tablets</option>
                      <option value="Strip of 15 tablets">Strip of 15 tablets</option>
                      <option value="Strip of 20 tablets">Strip of 20 tablets</option>
                      <option value="Strip of 30 tablets">Strip of 30 tablets</option>
                      <option value="Bottle of 30 capsules">Bottle of 30 capsules</option>
                      <option value="Bottle of 60 capsules">Bottle of 60 capsules</option>
                      <option value="Bottle of 90 capsules">Bottle of 90 capsules</option>
                      <option value="Bottle of 100ml syrup">Bottle of 100ml syrup</option>
                      <option value="Bottle of 200ml syrup">Bottle of 200ml syrup</option>
                      <option value="Vial of 5ml injection">Vial of 5ml injection</option>
                      <option value="Vial of 10ml injection">Vial of 10ml injection</option>
                      <option value="Tube of 15g cream">Tube of 15g cream</option>
                      <option value="Tube of 30g cream">Tube of 30g cream</option>
                      <option value="Box of 10 sachets">Box of 10 sachets</option>
                      <option value="Box of 20 sachets">Box of 20 sachets</option>
                      <option value="Single dose inhaler">Single dose inhaler</option>
                      <option value="Multi-dose inhaler">Multi-dose inhaler</option>
                      <option value="Eye drops 5ml">Eye drops 5ml</option>
                      <option value="Eye drops 10ml">Eye drops 10ml</option>
                    </select>
                    {errors.packing && <p className="text-red-500 text-sm mt-1">{errors.packing}</p>}
                  </div>

                  {/* Quantity */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <span className="text-red-500 mr-2">#</span>
                      Qty
                    </label>
                    <input
                      type="number"
                      name="qty"
                      value={formData.qty}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                        errors.qty ? 'border-red-500' : 'border-gray-200'
                      }`}
                      placeholder="Available quantity"
                      min="1"
                    />
                    {errors.qty && <p className="text-red-500 text-sm mt-1">{errors.qty}</p>}
                  </div>

                  {/* Other Info */}
                  <div className="md:col-span-2">
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <Info className="w-4 h-4 mr-2 text-red-500" />
                      Other Info
                    </label>
                    <textarea
                      name="otherInfo"
                      value={formData.otherInfo}
                      onChange={handleInputChange}
                      rows="4"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                      placeholder="Additional information about the medicine..."
                    ></textarea>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 mt-8">
                  <button
                    onClick={handleAvailToPublic}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-200 flex items-center justify-center shadow-lg"
                  >
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Avail To Public
                  </button>
                  <button
                    onClick={handleUpdate}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 flex items-center justify-center shadow-lg"
                  >
                    <Edit className="w-5 h-5 mr-2" />
                    Update
                  </button>
                </div>
              </div>


            </div>
          </div>
        </div>
      </div>
    </div>
  );
}