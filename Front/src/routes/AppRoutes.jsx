import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import useAuthStore from "../store/authStore";
import { getMe } from "../services/authService";
import Login from "../pages/Login/Login";
import Register from "../pages/Register/Register";
import Projects from "../pages/Projects/Projects";
import Board from "../pages/Board/Board";

function PrivateRoute({ children }) {
  const { isAuthenticated, checking } = useAuthStore();
  if (checking) return null; // aguarda verificação antes de redirecionar
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function AppRoutes() {
  const { setUser, clearUser } = useAuthStore();

  useEffect(() => {
    // Verifica se o cookie ainda é válido ao carregar a aplicação
    getMe()
      .then((user) => setUser(user))
      .catch(() => clearUser());
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/projects"
          element={
            <PrivateRoute>
              <Projects />
            </PrivateRoute>
          }
        />
        <Route
          path="/projects/:id"
          element={
            <PrivateRoute>
              <Board />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
