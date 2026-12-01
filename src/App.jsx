import { useState, useEffect } from "react";
import { Routes, Route, useNavigate, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import ProgressPage from "./pages/ProgressPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import ProfilePage from "./pages/ProfilePage";
import NotFoundPage from "./pages/NotFoundPage";
import InterviewRoomPage from "./pages/InterviewRoomPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";

export default function App() {
  const navigate = useNavigate();

  // Persist user across page reloads
 const [user, setUser] = useState(() => {
  const token = localStorage.getItem("token");

  if (!token) return null;

  return {
    token,
    id: localStorage.getItem("id"),
    name: localStorage.getItem("name"),
    email: localStorage.getItem("email"),
    experience: localStorage.getItem("experience"),
    skills: localStorage.getItem("skills"),
  };
});

const [selectedRole, setSelectedRole] = useState("Python & FastAPI Developer");


const handleStartInterview = (role) => {
    setSelectedRole(role);
    navigate("/interview");
  };


  const handleAuthSuccess = (userData) => {
  const userDetails = {
    ...userData.user,
    token: userData.token,
  };

  localStorage.setItem("token", userDetails?.token);
  localStorage.setItem("id", userDetails?.id);
  localStorage.setItem("name", userDetails?.name);
  localStorage.setItem("email", userDetails?.email);
  localStorage.setItem("experience", userDetails?.experience);
  localStorage.setItem("skills", userDetails?.skills || "");

  setUser(userDetails);
  navigate("/");
};



  const handleUpdate = (userData) => {
  const updatedUser = { ...user, ...userData };

  localStorage.setItem("name", userData?.name);
  localStorage.setItem("email", userData?.email);
  localStorage.setItem("experience", userData?.experience);
  localStorage.setItem("skills", userData?.skills || "");

  setUser(updatedUser);
};

 const handleLogout = () => {
  ["token", "id", "name", "email", "experience", "skills"].forEach(
    (key) => localStorage.removeItem(key)
  );

  setUser(null);
  navigate("/");
};

/* useEffect(() => {
  if (user?.token) {
    localStorage.setItem("interviewprep_user", JSON.stringify(user));
  } else {
    localStorage.removeItem("interviewprep_user");
  }
}, [user]); */

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage onStartInterview={handleStartInterview} />} />
          <Route
            path="/progress"
            element={<ProgressPage onStartInterview={handleStartInterview} />}
          />
          <Route
            path="/about"
            element={<AboutPage onStartInterview={handleStartInterview} />}
          />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage onAuthSuccess={handleAuthSuccess} />} />
        <Route path="/register" element={<RegisterPage onAuthSuccess={handleAuthSuccess} />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route
            path="/profile"
            element={
              <ProfilePage
                user={user}
                onUpdateUser={handleUpdate}
                onLogout={handleLogout}
                onStartInterview={handleStartInterview}
              />
            }
          />
          <Route
            path="/interview"
            element={
              <InterviewRoomPage
                role={selectedRole}
                onExit={() => navigate("/")}
                onViewProgress={() => navigate("/progress")}
              />
            }
          />
          {/* Catch-all 404 route */}
          <Route path="*" element={<NotFoundPage onNavigate={(path) => navigate(path === "home" ? "/" : `/${path}`)} />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}