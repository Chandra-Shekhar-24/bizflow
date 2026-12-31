import { Routes, Route, Navigate } from "react-router-dom";
import { isLoggedIn } from "./services/auth";
import AppLayout from "./layouts/AppLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RegisterShop from "./pages/RegisterShop";
import VerifyOtp from "./pages/VerifyOtp";
import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import Sales from "./pages/Sales";
import Workspace from "./pages/Workspace";
import Activity from "./pages/Activity";
import Expenses from "./pages/Expenses";
import Units from "./pages/Units";

function RequireAuth({ children }) {
  return isLoggedIn() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/register-shop" element={<RegisterShop />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="sales" element={<Sales />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="workspace" element={<Workspace />} />
        <Route path="activity" element={<Activity />} />
        <Route path="units" element={<Units />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}