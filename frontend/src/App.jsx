import { useState } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { Auth } from "./pages/Auth.jsx";
import { Board } from "./pages/Board.jsx";
import { Projects } from "./pages/Projects.jsx";

function ProtectedRoute({ children }) {
  return localStorage.getItem("taskflow_token") ? children : <Navigate to="/login" replace />;
}

function TopBar() {
  const navigate = useNavigate();
  let user = {};
  try {
    user = JSON.parse(localStorage.getItem("taskflow_user") || "{}");
  } catch {
    user = {};
  }

  function logout() {
    localStorage.removeItem("taskflow_token");
    localStorage.removeItem("taskflow_user");
    navigate("/login");
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" to="/">
          <span className="brand-mark">T</span>
          <span>TaskFlow</span>
        </Link>
        <div className="topbar-account">
          <span className="welcome-name">{user.name || "Welcome"}</span>
          <button className="button button-quiet button-small" onClick={logout} type="button">
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}

function ProtectedLayout({ children }) {
  return (
    <ProtectedRoute>
      <TopBar />
      {children}
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Auth />} />
        <Route path="/register" element={<Auth />} />
        <Route
          path="/"
          element={
            <ProtectedLayout>
              <Projects />
            </ProtectedLayout>
          }
        />
        <Route
          path="/projects/:id"
          element={
            <ProtectedLayout>
              <Board />
            </ProtectedLayout>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
