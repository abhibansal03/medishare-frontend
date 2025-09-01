import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import DonorForm from './pages/DonorForm.jsx'
import AvailMedicineForm from './pages/AvailMedicineForm.jsx'
import ListedMedicinesPage from './pages/ListedMedicines.jsx'
import NeedyProfileForm from './pages/NeedyForm.jsx'
import MedicineFinder from './pages/MedicineFinder.jsx'
import MedicalEquipmentForm from './pages/MedicalEquipment.jsx'
import MedicalEquipmentFinder from './pages/EquipmentFinder.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
         <App />   
    {/* <DonorForm /> */}
    {/*  <AvailMedicineForm />  */}
    {/*   <ListedMedicinesPage />  */}
       {/*     <NeedyProfileForm />      */}
     {/* <MedicineFinder></MedicineFinder>  */}
    {/*  <MedicalEquipmentForm /> */}
    {/*  <MedicalEquipmentFinder /> */}
  </StrictMode>,
)
