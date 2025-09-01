import React, { useEffect, useState } from 'react';
import { User, Mail, Phone, MapPin, Briefcase, GraduationCap, Upload, Heart, Save, Edit } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";
import {server_url} from '../config/url';

const DonorForm = () => {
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
    name: '',
    age: '',
    gender: '',
    currentAddress: '',
    currentCity: '',
    contactNumber: '',
    qualification: '',
    occupation: '',
    adhaarCard: null,
    profilePic: null
  });

  const [previews, setPreviews] = useState({
    adhaarCard: null,
    profilePic: null
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileUpload = (e, fieldName) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        [fieldName]: file
      }));

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews(prev => ({
          ...prev,
          [fieldName]: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

async function handleFetch () {
  try{
    // Simulate fetching data based on email ID
    let url = server_url+"/donor/fetchdetails";
    if(!token) {
      alert("No token found. Please login again.");
  navigate("/auth");
      return;
    } 
     
let fd=new FormData();
  for(let prop in formData)
  {
      fd.append(prop,formData[prop]);
  }


      let resp = await axios.post(url, fd, {headers: {'Content-Type': 'multipart/form-data','authorization' : `Bearer ${token}`   } });
      //alert(JSON.stringify(resp.data));
      if (resp.data.status == true) {
       const fetchedData = resp.data.obj;

      setFormData(prev => ({
        ...prev,
        ...fetchedData
      }));

      // Show previews for uploaded images if URLs are returned
      setPreviews({
        adhaarCard: fetchedData.adhaarCard || null,
        profilePic: fetchedData.profilePic || null
      });

      toast.success(resp.data.msg);
    }
      else {
        toast.error(resp.data.msg);
      }

    console.log('Fetching donor data for:', formData.emailId);
  }catch(err){
    if (err.response) {
      toast.error("Session expired. Please login again.");
      localStorage.removeItem('token');
      logout();
    navigate('/auth');
    } else {
      console.log("Fetch Failed ", err);
      toast.error("Error fetching data");
    }
  }

  };

 async function handleSave ()  {
    try{
      let url = server_url+"/donor/details";
    let token=localStorage.getItem("token");
    console.log(token);
    if (!token) {
  toast.error("No token found. Please login again.");
  navigate("/auth");
  return;
}
     
let fd=new FormData();
  for(let prop in formData)
  {
      fd.append(prop,formData[prop]);
  }


      let resp = await axios.post(url, fd, {headers: {'Content-Type': 'multipart/form-data','authorization' : `Bearer ${token}`  } });
      //alert(JSON.stringify(resp.data));
      if (resp.data.status == true) 
        toast.success(resp.data.msg);
      else {
        toast.error(resp.data.msg);
      }

    console.log('Saving donor data:', formData);
  }catch(err){
    if (err.response) {
      toast.error("Session expired. Please login again.");
      localStorage.removeItem('token');
      logout();
    navigate('/auth');
    } else {
      console.log("Fetch Failed ", err);
      toast.error("Error fetching data");
    }
  }
  };

async  function handleUpdate  () {
  try{
    let url = server_url+"/donor/update";
    let token=localStorage.getItem("token");
    if(!token) {
      toast.error("No token found. Please login again.");
  navigate("/auth");
      return;
    } 
     
let fd=new FormData();
  for(let prop in formData)
  {
      fd.append(prop,formData[prop]);
  }


      let resp = await axios.post(url, fd, {headers: {'Content-Type': 'multipart/form-data','authorization' : `Bearer ${token}`  } });
      //alert(JSON.stringify(resp.data));
      if (resp.data.status == true) 
        toast.success(resp.data.msg);
      else {
        toast.error(resp.data.msg);
      }

    console.log('Updating donor data:', formData);
  }catch(err){
    if (err.response) {
      toast.error("Session expired. Please login again.");
      localStorage.removeItem('token');
      logout();
    navigate('/auth');
    } else {
      console.log("Fetch Failed ", err);
      toast.error("Error fetching data");
    }
  }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="bg-gradient-to-r from-blue-600 to-green-600 p-3 rounded-full">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
              Medicine Share
            </h1>
          </div>
          <p className="text-gray-600 text-lg">Donor Registration Form</p>
        </div>

        {/* Main Form Container */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          {/* Form Header */}
          <div className="bg-gradient-to-r from-blue-600 to-green-600 p-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <User className="w-6 h-6" />
              Donor Details
            </h2>
          </div>

          {/* Form Content */}
          <div className="p-8">
            {/* Email ID and Fetch */}
            <div className="mb-8">
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <Mail className="inline w-4 h-4 mr-1" />
                    Email ID
                  </label>
                  <input
                    type="email"
                    name="emailId"
                    value={decoded?.email}
                    readOnly
                    onChange={handleInputChange}
                    style={{
                        backgroundColor: "#f0f0f0",
                        cursor: "not-allowed",
                        color: "#555", 
                      }}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                    placeholder="Enter your email address"
                  />
                </div>
                <button
                  onClick={handleFetch}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  Fetch
                </button>
              </div>
            </div>

            {/* Personal Information Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {/* Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <User className="inline w-4 h-4 mr-1" />
                  Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                  placeholder="Full name"
                />
              </div>

              {/* Age */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Age
                </label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                  placeholder="Age"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Gender
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Contact Number */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Phone className="inline w-4 h-4 mr-1" />
                  Contact Number
                </label>
                <input
                  type="tel"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                  placeholder="Phone number"
                />
              </div>

              {/* Qualification */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <GraduationCap className="inline w-4 h-4 mr-1" />
                  Qualification
                </label>
                <input
                  type="text"
                  name="qualification"
                  value={formData.qualification}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                  placeholder="Educational qualification"
                />
              </div>

              {/* Occupation */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Briefcase className="inline w-4 h-4 mr-1" />
                  Occupation
                </label>
                <input
                  type="text"
                  name="occupation"
                  value={formData.occupation}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                  placeholder="Current occupation"
                />
              </div>
            </div>

            {/* Address Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <MapPin className="inline w-4 h-4 mr-1" />
                  Current Address
                </label>
                <textarea
                  name="currentAddress"
                  value={formData.currentAddress}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 resize-none"
                  placeholder="Complete address"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Current City
                </label>
                <input
                  type="text"
                  name="currentCity"
                  value={formData.currentCity}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                  placeholder="City"
                />
              </div>
            </div>

            {/* File Upload Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              {/* Aadhaar Card Upload className="flex flex-col items-center" */}
              <div className="flex flex-col items-center">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Aadhaar Card (Upload)
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg w-72 h-48 flex items-center justify-center hover:border-blue-400 transition-all">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'adhaarCard')}
                    className="hidden"
                    id="adhaar-upload"
                  />
                  <label htmlFor="adhaar-upload" className="cursor-pointer">
                    {previews.adhaarCard ? (
                      <img
                        src={previews.adhaarCard}
                        alt="Aadhaar Card Preview"
                        className="w-full h-32 object-cover rounded-lg mb-2"
                      />
                    ) : (
                      <div className="text-gray-500 mb-2">
                        <Upload className="w-8 h-8 mx-auto mb-2" />
                        <p>Click to upload Aadhaar Card</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Profile Picture Upload */}
              <div className="flex flex-col items-center">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Profile Picture
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'profilePic')}
                    className="hidden"
                    id="profile-upload"
                  />
                  <label htmlFor="profile-upload" className="cursor-pointer">
                    {previews.profilePic ? (
                      <img
                        src={previews.profilePic}
                        alt="Profile Preview"
                        className="w-full h-32 object-cover rounded-lg mb-2"
                      />
                    ) : (
                      <div className="text-gray-500 mb-2">
                        <Upload className="w-8 h-8 mx-auto mb-2" />
                        <p>Click to upload Profile Picture</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center gap-4 pt-6">
              <button
                onClick={handleSave}
                className="bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
              >
                <Save className="w-5 h-5" />
                Save
              </button>
              <button
                onClick={handleUpdate}
                className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2"
              >
                <Edit className="w-5 h-5" />
                Update
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-600">
          <p>Thank you for contributing to the Medicine Share community! 💊❤️</p>
        </div>
      </div>
    </div>
  );
};

export default DonorForm;