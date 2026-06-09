import { Routes, Route } from "react-router-dom";
import Landing from "./components/landing";
import Signup from "./components/auth/signup";
import Signin from "./components/auth/signin";
import Activate from "./components/auth/activate";
import ResetEmail from "./components/auth/reset-email";
import ResetPassword from "./components/auth/reset-password";
import DashboardLayout from "./dashboard/Layout";
import ProfilePage from "./dashboard/Profile";
import ResumePage from "./dashboard/Resume";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import Dash from "./dashboard";
import ResumeEditorPage from "./dashboard/ResumeEditor";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/signin" element={<Signin />} />
      <Route path="/verify-otp" element={<Activate />} />
      <Route path="/reset-email" element={<ResetEmail />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dash />} />
        <Route path="resumes" element={<ResumePage />} />
        <Route path="resumes/new" element={<ResumeEditorPage />} />
        <Route path="resumes/:resumeId" element={<ResumeEditorPage />} />
        <Route path="cvs" element={<Signin />} />
        <Route path="applications" element={<Signin />} />
        <Route path="analytics" element={<Signin />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
    </Routes>
  );
}

export default App;
