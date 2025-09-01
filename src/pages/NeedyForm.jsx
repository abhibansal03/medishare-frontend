import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const NeedyProfileForm = () => {
  const navigate=useNavigate();
  const { logout } = useAuth();
 
  useEffect(() => {
  const storedToken = localStorage.getItem("token");
  const storedEmail = localStorage.getItem("userEmail");

  if (storedToken) {
    //console.log("Token found:", storedToken);
    setToken(storedToken);
  } else {
    console.log("Token Missing");
    logout();
  }

  if (storedEmail) {
    setFormData(prev => ({
      ...prev,
      emailId: storedEmail   // ✅ prefill email from localStorage
    }));
  }
}, []);

  const [formData, setFormData] = useState({
    emailId: '',
    contactNumber: '',
    name: '',
    dob: '',
    gender: '',
    address: '',
    medicalCondition: '',
    frontAdhar: null,
    backAdhar: null
  });

  const [preview,setPreview] =useState({
    frontAdhar:null,
    backAdhar:null
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [fileStatus, setFileStatus] = useState({
    front: false,
    back: false
  });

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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  
  // Converts 'DD/MM/YYYY' ➜ 'YYYY-MM-DD' for input[type="date"]
function convertToISODate(dateStr) {
  if (!dateStr || !dateStr.includes('/')) return dateStr;
  const [day, month, year] = dateStr.split('/');
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}


   const handleFileChange = async (e, type) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        [type === 'front' ? 'frontAdhar' : 'backAdhar']: file
      }));
      setFileStatus(prev => ({
        ...prev,
        [type]: true
      }));

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(prev => ({
          ...prev,
          [type]: reader.result
        }));
      };
      reader.readAsDataURL(file);
      
      let url="http://localhost:2006/needy/picreader";
      
      let fd=new FormData();
      fd.append("adhaarpic",file);
      fd.append("type",type);

      if(type==="front"){
        let resp=await axios.post(url,fd );
        alert(JSON.stringify(resp.data));

        setFormData(prev=>({
          ...prev,
          name:resp.data.name,
          dob: convertToISODate(resp.data.dob),
    gender: resp.data.gender,
    frontAdhar: resp.data.aadharfrontpicpath,
        }))
      }
      else{
        let resp=await axios.post(url,fd);
        alert(JSON.stringify(resp.data));

        setFormData(prev=>({
          ...prev,
          address: resp.data.address,
          backAdhar: resp.data.aadharbackpicpath
        }))
      }
      
    }
  }; 

  const fetchProfile = async () => {
    if (!formData.emailId) {
      alert('Please enter an email ID first');
      return;
    }

    try {
    let url = "http://localhost:2006/needy/fetchdetails";
     
let fd=new FormData();
  for(let prop in formData)
  {
      fd.append(prop,formData[prop]);
  }


      let resp = await axios.post(url, fd, {headers: {'Content-Type': 'multipart/form-data'  } });
      //alert(JSON.stringify(resp.data));
      if (resp.data.status == true) {
       const fetchedData = resp.data.obj;

      setFormData(prev => ({
        ...prev,
        ...fetchedData
      }));

      // Show previews for uploaded images if URLs are returned
      setPreview({
        frontAdhar: fetchedData.frontAdhar || null,
        backAdhar: fetchedData.backAdhar || null
      });

      toast.success(resp.data.msg);
    }
      else {
        toast.error(resp.data.msg);
      }

    console.log('Fetching Needy data for:', formData.emailId);
    }catch(err){
      console.log("Fetch Failed ",err);
      toast.error("Error fetching data");
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    let url = "http://localhost:2006/needy/details";
     
const fd = new FormData();
    fd.append('emailId', formData.emailId);
    if (formData.frontAdhar) fd.append('frontAdhar', formData.frontAdhar);
    if (formData.backAdhar) fd.append('backAdhar', formData.backAdhar);
    if(formData.contactNumber) fd.append('contactNumber', formData.contactNumber);
    if(formData.name) fd.append('name',formData.name);
    if(formData.dob) fd.append('dob',formData.dob);
    if(formData.gender) fd.append('gender', formData.gender);
    if(formData.address) fd.append('address',formData.address);
    if(formData.medicalCondition) fd.append('medicalCondition', formData.medicalCondition);

try{
  let token=localStorage.getItem("token");
    //console.log(token);
    if (!token) {
  alert("No token found. Please login again.");
  navigate("/auth");
  return;
}
      let resp = await axios.post(url, fd, {headers: {'Content-Type': 'multipart/form-data','authorization' : `Bearer ${token}`  } });
      //alert(JSON.stringify(resp.data));
      toast.success(resp.data.msg);
      if (resp.data.status == true) {

        const updated =resp.data.obj;
        setFormData((prev) => ({
          ...prev,
          name: updated.name || prev.name,
          dob: updated.dob ? updated.dob.slice(0, 10) : prev.dob,
          gender: updated.gender || prev.gender,
          address: updated.address || prev.address,
        }));
        toast.success(resp.data.msg);
      }
      else {
        toast.error(resp.data.msg);
      }
      }
      catch(err){
        console.log(err.message);
    }

    console.log('Saving Needy data:', formData);
    // Simulate form submission
    setTimeout(() => {
      toast.success('Profile submitted successfully! You will be notified when medicines are available.');
      setIsSubmitting(false);
    }, 1500);
  };

async function modifyForm () {
    // Focus on first input and add visual feedback
    document.getElementById('emailId')?.focus();

    let url = "http://localhost:2006/needy/updatedetails";
     
let fd=new FormData();
  for(let prop in formData)
  {
      fd.append(prop,formData[prop]);
  }


      let resp = await axios.post(url, fd, {headers: {'Content-Type': 'multipart/form-data'  } });
      //alert(JSON.stringify(resp.data));
      if (resp.data.status == true) 
        toast.success(resp.data.msg);
      else {
        toast.error(resp.data.msg);
      }

    console.log('Updating Needy data:', formData);
  };

  const styles = {
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      background: 'linear-gradient(135deg, white 0%, white 100%)',
      minHeight: '100vh',
      padding: '20px',
      color: '#333'
    },
    header: {
      textAlign: 'center',
      marginBottom: '40px',
    },
    headerIcon: {
      background: '#ff4757',
      color: 'white',
      width: '60px',
      height: '60px',
      borderRadius: '50%',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '28px',
      marginBottom: '15px',
      boxShadow: '0 4px 15px rgba(255, 71, 87, 0.3)'
    },
    headerTitle: {
      color: '#ff4757',
      fontSize: '2.5em',
      fontWeight: '600',
      marginBottom: '10px',
      margin: '0'
    },
    headerSubtitle: {
      color: '#8892b0',
      fontSize: '1.2em',
      margin: '0'
    },
    mainContent: {
      background: 'white',
      borderRadius: '20px',
      overflow: 'hidden',
      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
      marginBottom: '20px'
    },
    formHeader: {
      background: 'linear-gradient(135deg, #4285f4 0%, #1976d2 100%)',
      color: 'white',
      padding: '25px 40px',
      display: 'flex',
      alignItems: 'center',
      gap: '15px'
    },
    formHeaderIcon: {
      fontSize: '24px'
    },
    formHeaderTitle: {
      fontSize: '1.5em',
      fontWeight: '600',
      margin: '0'
    },
    contentWrapper: {
      display: 'flex',
      gap: '0'
    },
    formSection: {
      flex: '3',
      padding: '40px',
      animation: 'slideInUp 0.6s ease-out'
    },
    infoSection: {
      flex: '1',
      background: '#f8f9fd',
      padding: '40px 30px',
      borderLeft: '1px solid #e1e8f0',
      animation: 'slideInRight 0.6s ease-out 0.2s both'
    },
    formGrid: {
      display: 'grid',
      gap: '25px'
    },
    formRow: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '20px'
    },
    formGroup: {
      position: 'relative'
    },
    fullWidth: {
      gridColumn: '1 / -1'
    },
    label: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '8px',
      fontWeight: '500',
      color: '#4285f4',
      fontSize: '14px'
    },
    input: {
      width: '100%',
      padding: '15px 20px',
      border: '2px solid #e1e8f0',
      borderRadius: '10px',
      fontSize: '16px',
      transition: 'all 0.3s ease',
      background: 'white',
      color: '#333',
      boxSizing: 'border-box'
    },
    inputFocus: {
      outline: 'none',
      borderColor: '#4285f4',
      boxShadow: '0 0 0 3px rgba(66, 133, 244, 0.1)'
    },
    inputWithButton: {
      display: 'flex',
      gap: '15px',
      alignItems: 'stretch'
    },
    inputFlex: {
      flex: '1'
    },
    textarea: {
      width: '100%',
      padding: '15px 20px',
      border: '2px solid #e1e8f0',
      borderRadius: '10px',
      fontSize: '16px',
      transition: 'all 0.3s ease',
      background: 'white',
      color: '#333',
      resize: 'vertical',
      minHeight: '100px',
      boxSizing: 'border-box'
    },
    uploadSection: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '25px',
      margin: '30px 0'
    },
    uploadArea: {
      border: '2px dashed #4285f4',
      borderRadius: '15px',
      padding: '40px 20px',
      textAlign: 'center',
      background: '#f8f9fd',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      position: 'relative'
    },
    uploadAreaSelected: {
      borderColor: '#34a853',
      background: '#f0f9f0'
    },
    uploadIcon: {
      fontSize: '48px',
      color: '#4285f4',
      marginBottom: '15px'
    },
    uploadIconSelected: {
      color: '#34a853'
    },
    uploadText: {
      fontSize: '16px',
      color: '#4285f4',
      fontWeight: '600',
      marginBottom: '5px'
    },
    uploadTextSelected: {
      color: '#34a853'
    },
    uploadSubtext: {
      fontSize: '14px',
      color: '#8892b0'
    },
    fileInput: {
      position: 'absolute',
      opacity: '0',
      width: '100%',
      height: '100%',
      cursor: 'pointer'
    },
    buttonGroup: {
      display: 'flex',
      gap: '20px',
      justifyContent: 'center',
      marginTop: '40px'
    },
    btn: {
      padding: '15px 30px',
      border: 'none',
      borderRadius: '10px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      minWidth: '140px',
      justifyContent: 'center'
    },
    btnPrimary: {
      background: 'linear-gradient(135deg, #4285f4 0%, #1976d2 100%)',
      color: 'white',
      boxShadow: '0 4px 15px rgba(66, 133, 244, 0.3)'
    },
    btnSecondary: {
      background: 'white',
      color: '#4285f4',
      border: '2px solid #4285f4',
      boxShadow: '0 4px 15px rgba(66, 133, 244, 0.1)'
    },
    btnFetch: {
      background: 'linear-gradient(135deg, #4285f4 0%, #1976d2 100%)',
      color: 'white',
      padding: '15px 25px',
      fontSize: '16px',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      boxShadow: '0 4px 15px rgba(66, 133, 244, 0.3)',
      border: 'none',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    infoTitle: {
      color: '#4285f4',
      fontSize: '18px',
      marginBottom: '20px',
      fontWeight: '600',
      textAlign: 'center',
      margin: '0 0 20px 0'
    },
    infoList: {
      listStyle: 'none',
      marginBottom: '25px',
      padding: '0'
    },
    infoListItem: {
      padding: '8px 0',
      color: '#5f6368',
      fontWeight: '500',
      position: 'relative',
      paddingLeft: '20px',
      fontSize: '14px'
    },
    emptyState: {
      textAlign: 'center',
      padding: '60px 20px',
      color: '#8892b0'
    },
    emptyIcon: {
      width: '80px',
      height: '80px',
      background: '#e8f0fe',
      borderRadius: '50%',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '36px',
      color: '#4285f4',
      marginBottom: '20px'
    },
    emptyTitle: {
      fontSize: '20px',
      color: '#5f6368',
      marginBottom: '10px',
      margin: '0 0 10px 0'
    },
    emptyText: {
      fontSize: '16px',
      color: '#8892b0',
      margin: '0'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerIcon}>❤️</div>
        <h1 style={styles.headerTitle}>Needy Form</h1>
        <p style={styles.headerSubtitle}>View and manage your available medicines</p>
      </div>

      <div style={styles.mainContent}>
        <div style={styles.formHeader}>
          <span style={styles.formHeaderIcon}>👤</span>
          <h2 style={styles.formHeaderTitle}>Medicine Inventory</h2>
        </div>

        <div style={styles.contentWrapper}>
          <div style={styles.formSection}>
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span>📧</span>
                  Email ID
                </label>
                <div style={styles.inputWithButton}>
                  <input
                    type="email"
                    id="emailId"
                    name="emailId"
                    value={formData.emailId}
                    onChange={handleInputChange}
                    readOnly
                    placeholder="Enter email to fetch medicines"
                    style={{ ...styles.input, ...styles.inputFlex, cursor: 'not-allowed', backgroundColor: "#f0f0f0", color: "#555", }}
                    required
                  />
                  <button
                    type="button"
                    onClick={fetchProfile}
                    disabled={isFetching}
                    style={styles.btnFetch}
                  >
                    {isFetching ? '⏳ Fetching...' : '🔍 Fetch'}
                  </button>
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    <span>📱</span>
                    Contact Number
                  </label>
                  <input
                    type="tel"
                    name="contactNumber"
                    value={formData.contactNumber}
                    onChange={handleInputChange}
                    placeholder="Enter contact number"
                    style={styles.input}
                    required
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    <span>👤</span>
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter full name"
                    style={{ ...styles.input, backgroundColor: "#f0f0f0", cursor: "not-allowed",color: "#555",  }}
                    required
                    readOnly
                  />
                </div>
              </div>

              <div style={styles.uploadSection}>
                <div
                  style={{
                    ...styles.uploadArea,
                    ...(fileStatus.front ? styles.uploadAreaSelected : {})
                  }}
                  onClick={() => document.getElementById('frontAdhar').click()}
                >
                  <div style={{
                    ...styles.uploadIcon,
                    ...(fileStatus.front ? styles.uploadIconSelected : {})
                  }}></div>
                  <div style={{
                    ...styles.uploadText,
                    ...(fileStatus.front ? styles.uploadTextSelected : {})
                  }}>
                    {fileStatus.front && typeof formData.frontAdhar === 'object' && formData.frontAdhar?.type?.startsWith('image/') ? (
      <img
        src={URL.createObjectURL(formData.frontAdhar)}
        alt="Front Preview"
        style={{ width: '300px', height: '200px', marginTop: '8px', alignItems:"center",justifyContent:"center",marginLeft:"100px"  }}
        onClick={(e) => e.stopPropagation()} // prevent triggering input click
      />
): (
      preview.frontAdhar && (
        <img
          src={preview.frontAdhar}
          alt="Front Preview"
          style={{
            width: '300px',
            height: '200px',
            marginTop: '8px',
            marginLeft: '100px',
            objectFit: 'contain'
          }}
          onClick={(e) => e.stopPropagation()}
        />
      )
    )}

    {fileStatus.front ? (typeof formData.frontAdhar === 'object'
      ? `Selected: ${formData.frontAdhar.name}`
      : 'Image fetched from server')
  : 'Upload Front of Adhar Card'}

                  </div>
                  <div style={styles.uploadSubtext}>Click to browse files</div>
                  <input
                    type="file"
                    id="frontAdhar"
                    name='frontAdhar'
                    style={styles.fileInput}
                    accept="image/*,.pdf"
                    onChange={(e) => handleFileChange(e, 'front')}
                  />
                </div>

                <div
                  style={{
                    ...styles.uploadArea,
                    ...(fileStatus.back ? styles.uploadAreaSelected : {})
                  }}
                  onClick={() => document.getElementById('backAdhar').click()}
                >
                  <div style={{
                    ...styles.uploadIcon,
                    ...(fileStatus.back ? styles.uploadIconSelected : {})
                  }}></div>
                  <div style={{
                    ...styles.uploadText,
                    ...(fileStatus.back ? styles.uploadTextSelected : {})
                  }}>
                    {fileStatus.back && typeof formData.backAdhar === 'object' && formData.backAdhar?.type?.startsWith('image/') ? (
      <img
        src={URL.createObjectURL(formData.backAdhar)}
        alt="Back Preview"
        style={{width: '300px', height: '200px', marginTop: '8px', alignItems:"center",justifyContent:"center",marginLeft:"100px" }}
        onClick={(e) => e.stopPropagation()} // prevent triggering input click
      />
                    ):(
                      preview.backAdhar && (
        <img
          src={preview.backAdhar}
          alt="Front Preview"
          style={{
            width: '300px',
            height: '200px',
            marginTop: '8px',
            marginLeft: '100px',
            objectFit: 'contain'
          }}
          onClick={(e) => e.stopPropagation()}
        />
      )
    )}

                    {fileStatus.back ? `Selected: ${formData.backAdhar?.name}` : 'Upload Back Side'}
                  </div>
                  <div style={styles.uploadSubtext}>Click to browse files</div>
                  <input
                    type="file"
                    id="backAdhar"
                    name='backAdhar'
                    style={styles.fileInput}
                    accept="image/*,.pdf"
                    onChange={(e) => handleFileChange(e, 'back')}
                  />
                </div>
              </div>

              

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    <span>📅</span>
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    name="dob"
                    value={formData.dob? new Date(formData.dob).toISOString().slice(0, 10) : ''}
                    onChange={handleInputChange}
                    style={{ ...styles.input, backgroundColor: "#f0f0f0", cursor: "not-allowed",color: "#555",  }}
                    required
                    readOnly
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    <span>⚥</span>
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    style={{ ...styles.input, backgroundColor: "#f0f0f0", cursor: "not-allowed",color: "#555",  }}
                    required
                    readOnly
                  >
                    <option value="">Select Gender</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div style={{ ...styles.formGroup, ...styles.fullWidth }}>
                <label style={styles.label}>
                  <span>📍</span>
                  Address
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Enter complete address"
                  style={{ ...styles.input, backgroundColor: "#f0f0f0", cursor: "not-allowed",color: "#555",  }}
                  required
                  readOnly
                />
              </div>

              <div style={{ ...styles.formGroup, ...styles.fullWidth }}>
                <label style={styles.label}>
                  <span>💊</span>
                  Medical Condition / Medicine Requirements
                </label>
                <textarea
                  name="medicalCondition"
                  value={formData.medicalCondition}
                  onChange={handleInputChange}
                  placeholder="Please describe your medical condition and the medicines you need..."
                  style={styles.textarea}
                  required
                />
              </div>

              <div style={styles.buttonGroup}>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  style={{ ...styles.btn, ...styles.btnPrimary }}
                >
                  {isSubmitting ? '⏳ Submitting...' : '📤 Send to Server'}
                </button>
                <button
                  type="button"
                  onClick={modifyForm}
                  style={{ ...styles.btn, ...styles.btnSecondary }}
                >
                  ✏️ Modify
                </button>
              </div>
            </div>
          </div>

         
        </div>
      </div>
    </div>
  );
};

export default NeedyProfileForm;