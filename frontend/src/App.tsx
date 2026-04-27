import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/slices/authStore';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { DashboardLayout } from './components/layouts/DashboardLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { CloudEngineDashboard } from './pages/learner/CloudEngineDashboard';
import { HistoryPage } from './pages/learner/HistoryPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { LearnersPage } from './pages/admin/LearnersPage';
import { BatchManagement } from './pages/admin/BatchManagement';
import { QuestionUploadPage } from './pages/admin/QuestionUploadPage';
import { AnalyticsPage } from './pages/admin/AnalyticsPage';
import { CertificationsPage } from './pages/admin/CertificationsPage';

function App() {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />
            ) : (
              <LoginPage />
            )
          }
        />

        <Route
          element={
            <ProtectedRoute allowedRoles={['LEARNER', 'ADMIN']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<CloudEngineDashboard />} />
          <Route path="/history" element={<HistoryPage />} />
          {/* Features have been integrated as tabs in /dashboard */}
          <Route path="/smart-practice" element={<Navigate to="/dashboard" replace />} />
          <Route path="/mock-tests" element={<Navigate to="/dashboard" replace />} />
          <Route path="/readiness" element={<Navigate to="/dashboard" replace />} />
          <Route path="/mistakes" element={<Navigate to="/dashboard" replace />} />
        </Route>

        {/* Admin Routes — DO NOT TOUCH */}
        <Route
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/learners" element={<LearnersPage />} />
          <Route path="/admin/batches" element={<BatchManagement />} />
          <Route path="/admin/upload" element={<QuestionUploadPage />} />
          <Route path="/admin/certifications" element={<CertificationsPage />} />
          <Route path="/admin/analytics" element={<AnalyticsPage />} />
        </Route>

        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
