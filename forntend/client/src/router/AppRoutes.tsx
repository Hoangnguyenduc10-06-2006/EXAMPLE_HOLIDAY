import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import MainLayout from '../layouts/MainLayout';
import DashboardLayout from '../layouts/DashboardLayout';

import Home from '../pages/Home';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register'; // Reload / refresh import
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import UserManagement from '../pages/admin/UserManagement';
import JobApproval from '../pages/admin/JobApproval';
import AdminDashboard from '../pages/admin/AdminDashboard';

import JobManagement from '../pages/employer/JobManagement';
import ApplicationManagement from '../pages/employer/ApplicationManagement';
import EmployerDashboard from '../pages/employer/EmployerDashboard';

import JobDetails from '../pages/candidate/JobDetails';

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
          path="/jobs/:id"
          element={
            <ProtectedRoute allowedRoles={['ROLE_CANDIDATE']}>
              <JobDetails />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Admin Dashboard */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="jobs" element={<JobApproval />} />
      </Route>

      {/* Employer Dashboard */}
      <Route
        path="/employer"
        element={
          <ProtectedRoute allowedRoles={['ROLE_EMPLOYER']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/employer/dashboard" replace />} />
        <Route path="dashboard" element={<EmployerDashboard />} />
        <Route path="jobs" element={<JobManagement />} />
        <Route path="applications" element={<ApplicationManagement />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
