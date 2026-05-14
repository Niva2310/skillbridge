/**
 * frontend/src/App.jsx
 * ─────────────────────
 * Root component — sets up React Router, Toaster, and AuthProvider.
 */

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute, PublicOnlyRoute } from "./routes/ProtectedRoute";

// Pages
import Landing      from "./pages/Landing";
import Login        from "./pages/Login";
import Register     from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard    from "./pages/Dashboard";
import Profile      from "./pages/Profile";
import AISkills     from "./pages/AISkills";
import Mentors      from "./pages/Mentors";
import Projects     from "./pages/Projects";
import Internships  from "./pages/Internships";
import Analytics    from "./pages/Analytics";
import AdminPanel   from "./pages/AdminPanel";
import AppLayout    from "./components/common/AppLayout";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#1a2236",
              color: "#e8edf7",
              border: "1px solid rgba(99,130,255,0.2)",
              borderRadius: "10px",
              fontSize: "13px",
            },
          }}
        />
        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/login"    element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
          <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />
          <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>} />

          {/* Protected — inside app shell */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/dashboard"   element={<Dashboard />} />
            <Route path="/profile"     element={<Profile />} />
            <Route path="/ai-skills"   element={<AISkills />} />
            <Route path="/mentors"     element={<Mentors />} />
            <Route path="/projects"    element={<Projects />} />
            <Route path="/internships" element={<Internships />} />
            <Route path="/analytics"   element={<Analytics />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={["admin"]}>
                  <AdminPanel />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
