import React, { useEffect, useState } from 'react';
import { 
  Heart, 
  Activity, 
  MapPin, 
  User, 
  Phone, 
  Mail, 
  Calendar, 
  FileText, 
  Camera, 
  Building2, 
  Stethoscope,
  CheckCircle,
  Upload,
  Search
} from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jwtDecode } from "jwt-decode";
import { toast } from 'react-toastify';
import {server_url} from '../config/url';

const MedicalEquipmentForm = () => {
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
    // Equipment Details
    equipmentName: '',
    equipmentType: '',
    brand: '',
    condition: '',
    purchaseYear: '',
    description: '',
    quantity: 1,
    image: null,
    
    // Donor Info
    donorEmail: decoded?.email || ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [equipmentList, setEquipmentList] = useState([]);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState(null);

  const equipmentTypes = [
    'Diagnostic Equipment',
    'Surgical Instruments',
    'Monitoring Equipment',
    'Therapeutic Equipment',
    'Life Support Equipment',
    'Laboratory Equipment',
    'Imaging Equipment',
    'Rehabilitation Equipment',
    'Emergency Equipment',
    'Other'
  ];

  const conditionOptions = [
    'Excellent - Like New',
    'Very Good - Minor wear',
    'Good - Normal wear',
    'Fair - Some wear but functional',
    'Needs Repair'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        image: file
      }));
    }
  };

  const removeImage = () => {
    setFormData(prev => ({
      ...prev,
      image: null
    }));
  };

  const handleFetch = async () => {
  if (!decoded?.email) {
    alert("Please enter donor email to fetch equipment data.");
    return;
  }

  setIsFetching(true);
  try {
    const url = server_url+"/donor/fetchequipdetails";

    let fd=new FormData();
  for(let prop in formData)
  {
      fd.append(prop,formData[prop]);
  }

    const response = await axios.post(url, fd,{headers: {'Content-Type': 'multipart/form-data'  }});

    if (response.data.status ) {
      const equipmentArray = response.data.obj;

      setFormData(prev => ({
        ...prev,
        ...equipmentArray
      }));


        setEquipmentList(prev =>({
            ...prev,
            ...equipmentArray
        }));
        toast.success(response.data.msg);
    } else {
      toast.error("Error fetching data: " + response.data.msg);
    }
  } catch (error) {
    console.error("Fetch error:", error);
    toast.error("Failed to fetch equipment details.");
  } finally {
    setIsFetching(false);
  }
};


  const handleSubmit = async (e) => {
    try{
      let token=localStorage.getItem("token");
    console.log(token);
    if (!token) {
  toast.error("No token found. Please login again.");
  navigate("/auth");
  return;
}

    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    let url = server_url+"/donor/equipdetails";
         
          let resp = await axios.post(url, formData, {headers: {'Content-Type': 'multipart/form-data','authorization' : `Bearer ${token}`  }});
          //alert(JSON.stringify(resp.data));
          if (resp.data.status == true) 
            toast.success(resp.data.msg);
          else {
            toast.error(resp.data.msg);
          }
          setIsSubmitting(false);
      setIsSubmitted(true);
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

  const handleUpdate = async () => {
    try{
      let token=localStorage.getItem("token");
      if(!token) {
      alert("No token found. Please login again.");
      navigate("/auth");
      return;
    } 

    setIsUpdating(true);
    
    // Simulate API call for update
    let url = server_url+"/donor/updatequipdetails";
         
          let resp = await axios.post(url, formData, {headers: {'Content-Type': 'multipart/form-data' ,'authorization' : `Bearer ${token}` }});
          //alert(JSON.stringify(resp.data));
          if (resp.data.status == true) 
            toast.success(resp.data.msg);
          else {
            toast.error(resp.data.msg);
          }
      setIsUpdating(false);
      toast.success('Equipment details updated successfully!');
  }catch(err){
    if (err.response) {
      toast.error("Session expired. Please login again.");
      localStorage.removeItem('token');
      logout();
    navigate('/auth');
    } else {
      console.log("UPdate Failed ", err);
      toast.error("Error updating data");
    }
  }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-md w-full">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Thank You!</h2>
          <p className="text-gray-600 mb-6">
            Your medical equipment has been submitted successfully. 
            We'll review your submission and make it available to those in need.
          </p>
          <button
            onClick={() => {
              setIsSubmitted(false);
              setFormData({
                equipmentName: '', equipmentType: '', brand: '',
                condition: '', purchaseYear: '', description: '', quantity: 1,
                image: null, donorEmail: ''
              });
              setSelectedEquipmentId(null);
              setEquipmentList([]);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
          >
            Add Another Equipment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Stethoscope className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Medical Equipment Form
          </h1>
          <p className="text-gray-600 text-lg">
            Add medical equipment details to help those in need
          </p>
        </div>

        <div className="space-y-8">
          {/* Equipment Information */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Equipment Information</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Mail className="inline w-4 h-4 mr-1" />
                  Donor Email *
                </label>
                <div className="flex gap-3">
                  <input
                    type="email"
                    name="donorEmail"
                    value={decoded?.email || formData.donorEmail}
                    readOnly
                    onChange={handleInputChange}
                    style={{
                        backgroundColor: "#f0f0f0",
                        cursor: "not-allowed",
                        color: "#555", 
                      }}
                    placeholder="donor@example.com"
                    className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-colors duration-200"
                    required
                  />
                  <button
                    type="button"
                    onClick={handleFetch}
                    disabled={isFetching}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200 flex items-center gap-2 disabled:opacity-50"
                  >
                    {isFetching ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    ) : (
                      <Search className="w-5 h-5" />
                    )}
                    Fetch
                  </button>
                </div>
              </div>

              {equipmentList.length > 0 && (
                <div className="md:col-span-2">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Select Equipment to Edit:</h3>
                  <div className="grid gap-3 max-h-60 overflow-y-auto">
                    {equipmentList.map((equipment) => (
                      <div
                        key={equipment.id}
                        onClick={() => loadEquipmentDetails(equipment)}
                        className="border-2 border-gray-200 rounded-xl p-4 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all duration-200"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold text-gray-800">{equipment.equipmentName}</h4>
                            <p className="text-sm text-gray-600">{equipment.equipmentType} - {equipment.brand}</p>
                            <p className="text-sm text-gray-500">Condition: {equipment.condition}</p>
                          </div>
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                            Click to Edit
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Equipment Name *
                </label>
                <input
                  type="text"
                  name="equipmentName"
                  value={formData.equipmentName}
                  onChange={handleInputChange}
                  placeholder="e.g., Digital Blood Pressure Monitor"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-colors duration-200"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Equipment Type *
                </label>
                <select
                  name="equipmentType"
                  value={formData.equipmentType}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-colors duration-200"
                  required
                >
                  <option value="">Select Equipment Type</option>
                  {equipmentTypes.map((type, index) => (
                    <option key={index} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Brand
                </label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleInputChange}
                  placeholder="e.g., Philips, GE Healthcare"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-colors duration-200"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Condition *
                </label>
                <select
                  name="condition"
                  value={formData.condition}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-colors duration-200"
                  required
                >
                  <option value="">Select Condition</option>
                  {conditionOptions.map((condition, index) => (
                    <option key={index} value={condition}>{condition}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Quantity
                </label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  min="1"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-colors duration-200"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <Calendar className="inline w-4 h-4 mr-1" />
                  Purchase Year
                </label>
                <input
                  type="number"
                  name="purchaseYear"
                  value={formData.purchaseYear}
                  onChange={handleInputChange}
                  placeholder="e.g., 2020"
                  min="1900"
                  max={new Date().getFullYear()}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-colors duration-200"
                />
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <FileText className="inline w-4 h-4 mr-1" />
                Equipment Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
                placeholder="Describe the equipment, its features, and any important details..."
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 transition-colors duration-200 resize-none"
              />
            </div>

            <div className="mt-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Camera className="inline w-4 h-4 mr-1" />
                Equipment Image
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors duration-200 relative">
                {formData.image ? (
                  <div className="relative">
                    <img
                      src={formData.image instanceof File
            ? URL.createObjectURL(formData.image)
            : formData.image }
                      alt="Equipment Preview"
                      className="w-full max-w-md h-48 object-contain rounded-lg mx-auto border-2 border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-lg hover:bg-red-600 transition-colors duration-200"
                    >
                      ×
                    </button>
                    <div className="mt-4">
                      <label
                        htmlFor="imageUpload"
                        className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-6 py-2 rounded-lg cursor-pointer transition-colors duration-200 inline-block"
                      >
                        Change Image
                      </label>
                    </div>
                  </div>
                ) : (
                  <div>
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">
                      Upload an image of your equipment (Optional)
                    </p>
                    <label
                      htmlFor="imageUpload"
                      className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-6 py-2 rounded-lg cursor-pointer transition-colors duration-200 inline-block"
                    >
                      Choose Image
                    </label>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="imageUpload"
                />
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="text-center space-y-4">
              <div className="flex justify-center gap-4">
                <button
                  type="button"
                  onClick={handleUpdate}
                  disabled={isUpdating}
                  className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:transform-none"
                >
                  {isUpdating ? (
                    <div className="flex items-center justify-center gap-3">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                      Updating...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-3">
                      <CheckCircle className="w-6 h-6" />
                      Update Equipment
                    </div>
                  )}
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    setSelectedEquipmentId(null);
                    setFormData({
                      equipmentName: '', equipmentType: '', brand: '',
                      condition: '', purchaseYear: '', description: '', quantity: 1,
                      image: null, donorEmail: formData.donorEmail
                    });
                  }}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                  Clear Form
                </button>
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-12 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:transform-none"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                    Submitting...
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-3">
                    <Heart className="w-6 h-6" />
                    Add Equipment
                  </div>
                )}
              </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicalEquipmentForm;