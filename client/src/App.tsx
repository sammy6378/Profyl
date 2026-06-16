import { Routes, Route } from "react-router-dom";
import Landing from "./components/landing";
import Signup from "./components/auth/signup";
import Signin from "./components/auth/signin";
import Activate from "./components/auth/activate";
import ResetEmail from "./components/auth/reset-email";
import ResetPassword from "./components/auth/reset-password";
import DashboardLayout from "./dashboard/Layout";
import ProfilePage from "./dashboard/Profile";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import ResumeEditorPage from "./dashboard/ResumeEditor";
import Resumes from "./dashboard/Resumes";
import ResumeBuilder from "./dashboard/Builder";
import CoverLetters from "./dashboard/CoverLetter";
import CoverLetterEditor from "./components/coverletterEditor";
import { ApplicationsKanban } from "./dashboard/Applications";
import { PublicResumeView } from "./share/publicResume";
import {Dash} from "./dashboard";
import { PublicCoverLetterView } from "./share/publicCoverLetter";
import Analytics from "./dashboard/Analytics";
import { PaymentPage } from "./dashboard/Payments";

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
        <Route path="resumes" element={<Resumes />} />
        <Route path="r/builder" element={<ResumeBuilder />} />
        <Route path="r/new" element={<ResumeEditorPage />} />
        <Route path="resumes/:resumeId" element={<ResumeEditorPage />} />
        <Route path="r/cover-letters" element={<CoverLetters />} />
        <Route path="r/cover-letter/new" element={<CoverLetterEditor />} />
        <Route path="r/cover-letter/:id" element={<CoverLetterEditor />} />
        <Route path="applications" element={<ApplicationsKanban />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="profile" element={<ProfilePage />} />

        <Route path="user/billing" element={<PaymentPage />} />
      </Route>
      <Route path="r/:slug" element={<PublicResumeView />} />
      <Route path="c/:slug" element={<PublicCoverLetterView />} />
    </Routes>
  );
}

export default App;
