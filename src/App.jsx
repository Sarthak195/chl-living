import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { MonitoringProvider } from '@/context/MonitoringContext'
import AppLayout from '@/components/layout/AppLayout'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import LiveMonitoring from '@/pages/LiveMonitoring'
import Patients from '@/pages/Patients'
import PatientDetails from '@/pages/PatientDetails'
import MedicalRecords from '@/pages/MedicalRecords'
import Alerts from '@/pages/Alerts'
import Devices from '@/pages/Devices'
import Reports from '@/pages/Reports'
import Settings from '@/pages/Settings'

function Protected({ children }) {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <MonitoringProvider>{children}</MonitoringProvider>
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <Protected>
            <AppLayout />
          </Protected>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/live" element={<LiveMonitoring />} />
        <Route path="/patients" element={<Patients />} />
        <Route path="/patients/:id" element={<PatientDetails />} />
        <Route path="/records" element={<MedicalRecords />} />
        <Route path="/records/:id" element={<MedicalRecords />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/devices" element={<Devices />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
