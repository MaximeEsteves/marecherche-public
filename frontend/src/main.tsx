import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./index.css";

import { AuthProvider } from "./context/AuthContext";

import Nav from "./components/Nav.tsx";
import Footer from "./components/Footer";
import PrivateRoute from "./components/PrivateRoute"; 

import App from "./App.tsx";
import AuthPage from "./pages/AuthPage.tsx";
import AuthSuccess from "./pages/AuthSuccess";
import UserProfileCreate from "./pages/UserProfileCreate";
import Historique from "./pages/Historique";
import Recherche from "./pages/Recherche.tsx";
import Contact from "./components/Contact";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";


createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <Router>
        <Nav />
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/auth/success" element={<AuthSuccess />} />
          <Route path="/auth/forgot" element={<ForgotPassword />} />
          <Route path="/auth/reset" element={<ResetPassword />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/profile/create"
            element={
              <PrivateRoute>
                <UserProfileCreate />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <UserProfileCreate />
              </PrivateRoute>
            }
          />
          <Route path="/historique" element={<Historique />} />
          <Route
            path="/search"
            element={
              <PrivateRoute requireProfile>
                <Recherche />
              </PrivateRoute>
            }
          />
        </Routes>
        <Footer />
      </Router>
    </AuthProvider>
  </StrictMode>
);
