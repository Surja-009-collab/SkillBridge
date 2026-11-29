import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PageLoader } from '../components/ui/Loader';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import PublicLayout from '../layouts/PublicLayout';

const HomePage = lazy(() => import('../pages/HomePage.jsx'));
const AboutPage = lazy(() => import('../pages/AboutPage.jsx'));
const LoginPage = lazy(() => import('../pages/LoginPage.jsx'));
const RegisterPage = lazy(() => import('../pages/RegisterPage.jsx'));
const ForgotPasswordPage = lazy(() => import('../pages/ForgotPasswordPage.jsx'));
const ResetPasswordPage = lazy(() => import('../pages/ResetPasswordPage.jsx'));
const VerifyEmailPage = lazy(() => import('../pages/VerifyEmailPage.jsx'));
const PrivacyPolicyPage = lazy(() => import('../pages/PrivacyPolicyPage.jsx'));
const TermsOfServicePage = lazy(() => import('../pages/TermsOfServicePage.jsx'));
const DashboardPage = lazy(() => import('../pages/DashboardPage.jsx'));
const UploadResumePage = lazy(() => import('../pages/UploadResumePage.jsx'));
const ResumeAnalysisPage = lazy(() => import('../pages/ResumeAnalysisPage.jsx'));
const CareerMatchPage = lazy(() => import('../pages/CareerMatchPage.jsx'));
const InterviewStudioPage = lazy(() => import('../pages/InterviewStudioPage.jsx'));
const CareerRoadmapPage = lazy(() => import('../pages/CareerRoadmapPage.jsx'));
const InterviewDashboardPage = lazy(() => import('../pages/InterviewDashboardPage.jsx'));
const ResumeHistoryPage = lazy(() => import('../pages/ResumeHistoryPage.jsx'));
const ProfilePage = lazy(() => import('../pages/ProfilePage.jsx'));
const SettingsPage = lazy(() => import('../pages/SettingsPage.jsx'));
const NotificationsPage = lazy(() => import('../pages/NotificationsPage.jsx'));
const AdminDashboardPage = lazy(() => import('../pages/AdminDashboardPage.jsx'));
const AdminUsersPage = lazy(() => import('../pages/AdminUsersPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage.jsx'));

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  return isAuthenticated ? children : <Navigate to="/signin" replace />;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  return user?.role === 'admin' ? children : <Navigate to="/dashboard" replace />;
}

function AuthorRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  return user?.role === 'author' ? children : <Navigate to="/dashboard" replace />;
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/signin" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin/login" element={<LoginPage adminOnly />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route path="/reset-password/new" element={<ResetPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsOfServicePage />} />
        </Route>

        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/dashboard/author" element={<AuthorRoute><DashboardPage /></AuthorRoute>} />
          <Route path="/dashboard/upload" element={<UploadResumePage />} />
          <Route path="/dashboard/analysis" element={<ResumeAnalysisPage />} />
          <Route path="/dashboard/career-match" element={<CareerMatchPage />} />
          <Route path="/dashboard/interview" element={<InterviewStudioPage />} />
          <Route path="/dashboard/interview/dashboard" element={<InterviewDashboardPage />} />
          <Route path="/dashboard/roadmap" element={<CareerRoadmapPage />} />
          <Route path="/dashboard/history" element={<ResumeHistoryPage />} />
          <Route path="/dashboard/profile" element={<ProfilePage />} />
          <Route path="/dashboard/settings" element={<SettingsPage />} />
          <Route path="/dashboard/notifications" element={<NotificationsPage />} />
          <Route path="/dashboard/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
          <Route path="/dashboard/admin/users" element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
