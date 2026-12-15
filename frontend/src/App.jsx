import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const PublicOpportunities = lazy(() => import('./pages/PublicOpportunities'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const CollegeDashboard = lazy(() => import('./pages/CollegeDashboard'));
const CompanyDashboard = lazy(() => import('./pages/CompanyDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const ViewOpportunities = lazy(() => import('./pages/ViewOpportunities'));
const AddOpportunity = lazy(() => import('./pages/AddOpportunity'));
const Applications = lazy(() => import('./pages/Applications'));
const ProfileSettings = lazy(() => import('./pages/ProfileSettings'));
const ProfileAnalysis = lazy(() => import('./pages/ProfileAnalysis'));
const CareerRoleRecommendation = lazy(() => import('./pages/CareerRoleRecommendation'));
const SkillGapAnalysis = lazy(() => import('./pages/SkillGapAnalysis'));
const LearningRoadmap = lazy(() => import('./pages/LearningRoadmap'));
const StudentProfile = lazy(() => import('./pages/StudentProfile'));
const TodoPage = lazy(() => import('./pages/TodoPage'));
const ResumeBuilder = lazy(() => import('./pages/ResumeBuilder'));
const CampusDrives = lazy(() => import('./pages/CampusDrives'));
const CollegeEvents = lazy(() => import('./pages/CollegeEvents'));
const StudentManagement = lazy(() => import('./pages/StudentManagement'));
const CandidateSearch = lazy(() => import('./pages/CandidateSearch'));
const InterviewsPage = lazy(() => import('./pages/InterviewsPage'));
const SavedOpportunities = lazy(() => import('./pages/SavedOpportunities'));

export default function App() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [pathname, hash]);

  return (
    <Suspense fallback={<p className="container py-5" role="status">Loading…</p>}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<PublicOpportunities />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/register" element={<Navigate to="/admin/login" replace />} />

        {/* Student Portal Routes */}
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/profile"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/interviews"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <InterviewsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/saved"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <SavedOpportunities />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/drives"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <CampusDrives />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai/profile-analysis"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <ProfileAnalysis />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai/career-role"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <CareerRoleRecommendation />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai/skill-gap"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <SkillGapAnalysis />
            </ProtectedRoute>
          }
        />
        <Route
          path="/learning-hub/roadmap"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <LearningRoadmap />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resume"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <ResumeBuilder />
            </ProtectedRoute>
          }
        />

        {/* College Portal Routes */}
        <Route
          path="/college/dashboard"
          element={
            <ProtectedRoute allowedRoles={['college']}>
              <CollegeDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/college/drives"
          element={
            <ProtectedRoute allowedRoles={['college']}>
              <CampusDrives />
            </ProtectedRoute>
          }
        />
        <Route
          path="/college/students"
          element={
            <ProtectedRoute allowedRoles={['college']}>
              <StudentManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/college/events"
          element={
            <ProtectedRoute allowedRoles={['college']}>
              <CollegeEvents />
            </ProtectedRoute>
          }
        />

        {/* Company Portal Routes */}
        <Route
          path="/company/dashboard"
          element={
            <ProtectedRoute allowedRoles={['company']}>
              <CompanyDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company/candidates"
          element={
            <ProtectedRoute allowedRoles={['company']}>
              <CandidateSearch />
            </ProtectedRoute>
          }
        />
        <Route
          path="/company/interviews"
          element={
            <ProtectedRoute allowedRoles={['company']}>
              <InterviewsPage />
            </ProtectedRoute>
          }
        />

        {/* Admin Portal Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Shared Authenticated Routes */}
        <Route
          path="/opportunities"
          element={
            <ProtectedRoute>
              <ViewOpportunities />
            </ProtectedRoute>
          }
        />
        <Route
          path="/opportunities/add"
          element={
            <ProtectedRoute allowedRoles={['college', 'company']}>
              <AddOpportunity />
            </ProtectedRoute>
          }
        />
        <Route
          path="/opportunities/edit/:id"
          element={
            <ProtectedRoute allowedRoles={['college', 'company']}>
              <AddOpportunity />
            </ProtectedRoute>
          }
        />
        <Route
          path="/applications"
          element={
            <ProtectedRoute>
              <Applications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfileSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/todo"
          element={
            <ProtectedRoute>
              <TodoPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={
          <main className="container py-5">
            <h1>Page missing</h1>
            <Link to="/">Back to SkillSync</Link>
          </main>
        } />
      </Routes>
    </Suspense>
  );
}
