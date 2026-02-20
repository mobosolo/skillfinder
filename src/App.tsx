import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { SubscriptionPage } from './pages/SubscriptionPage';
import { DashboardPage } from './pages/DashboardPage';
import { UploadPage } from './pages/UploadPage';
import { ResultsPage } from './pages/ResultsPage';
import { CandidateDetailPage } from './pages/CandidateDetailPage';
import { JobsPage } from './pages/JobsPage';
import { SubscriptionManagementPage } from './pages/SubscriptionManagementPage';
import { TeamManagementPage } from './pages/TeamManagementPage';
import { SettingsPage } from './pages/SettingsPage';
import { SubscriptionSuccessPage } from './pages/SubscriptionSuccessPage'; // Import new page
import { SubscriptionCancelPage } from './pages/SubscriptionCancelPage'; // Import new page
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { AdminActivityLogsPage } from './pages/AdminActivityLogsPage';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          
          {/* Subscription related routes */}
          <Route path="/subscription/success" element={<SubscriptionSuccessPage />} />
          <Route path="/subscription/cancel" element={<SubscriptionCancelPage />} />

          {/* Protected Routes */}
          <Route path="/subscription" element={<SubscriptionPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="/candidate/:id" element={<CandidateDetailPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/subscription-management" element={<SubscriptionManagementPage />} />
          <Route path="/team" element={<TeamManagementPage />} />
          <Route path="/settings" element={<SettingsPage />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/logs" element={<AdminActivityLogsPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
