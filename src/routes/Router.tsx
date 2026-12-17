
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ProtectedLayout from '@/components/Layout/ProtectedLayout'
import Login from '@/pages/Authentication/Login'
import ResetPassword from '@/pages/Authentication/ResetPassword'
import Dashboard from '@/pages/Protected/Dashboard'
import Employees from '@/pages/Protected/Employees'
import Users from '@/pages/Protected/Users'
import RiskAssessment from '../pages/Protected/RiskAssessment'

export default function Router() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path='/' element={<Navigate to='/dashboard' replace />} />
                <Route path='/login' element={<Login />} />
                <Route path='/reset-password' element={<ResetPassword />} />

                <Route element={<ProtectedLayout />}>
                    <Route path='/dashboard' element={<Dashboard />} />
                    <Route path='/employees' element={<Employees />} />
                    <Route path='/users' element={<Users />} />
                    <Route
                        path='/risk-assessment'
                        element={<RiskAssessment />}
                    />
                </Route>

                <Route path='*' element={<Navigate to='/dashboard' replace />} />
            </Routes>
        </BrowserRouter>
    )
}
