import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import { Layout } from "./components/Layout";
import { RequireAuth } from "./components/RequireAuth";
import { LoginPage } from "./features/auth/LoginPage";
import { RegisterPage } from "./features/auth/RegisterPage";
import { PatientHome } from "./features/appointments/PatientHome";
import { BookingWizard } from "./features/appointments/BookingWizard";
import { MyAppointments } from "./features/appointments/MyAppointments";
import { QueueStatusPage } from "./features/queue/QueueStatusPage";
import { CrowdPage } from "./features/crowd/CrowdPage";
import { DashboardPage } from "./features/dashboard/DashboardPage";
import { AdminDoctorsPage } from "./features/admin/AdminDoctorsPage";
import { AdminQueuePage } from "./features/admin/AdminQueuePage";
import { TokenDisplayScreen } from "./features/queue/TokenDisplayScreen";
import { LandingPage } from "./features/landing/LandingPage";

function App() {
  const { user, isAuthenticated, login, logout } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage onLogin={login} />} />
      <Route path="/register" element={<RegisterPage onLogin={login} />} />

      <Route
        path="/dashboard"
        element={
          <RequireAuth
            isAuthenticated={isAuthenticated}
            user={user}
            allowedRoles={["patient"]}
          >
            <Layout user={user} onLogout={logout}>
              <PatientHome />
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/book"
        element={
          <RequireAuth
            isAuthenticated={isAuthenticated}
            user={user}
            allowedRoles={["patient"]}
          >
            <Layout user={user} onLogout={logout}>
              <BookingWizard />
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/my-appointments"
        element={
          <RequireAuth
            isAuthenticated={isAuthenticated}
            user={user}
            allowedRoles={["patient"]}
          >
            <Layout user={user} onLogout={logout}>
              <MyAppointments />
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/queue/:doctorId"
        element={
          <RequireAuth isAuthenticated={isAuthenticated} user={user}>
            <Layout user={user} onLogout={logout}>
              <QueueStatusPage />
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/queue/:doctorId/screen"
        element={
          <RequireAuth isAuthenticated={isAuthenticated} user={user}>
            <TokenDisplayScreen />
          </RequireAuth>
        }
      />
      <Route
        path="/crowd"
        element={
          <RequireAuth isAuthenticated={isAuthenticated} user={user}>
            <Layout user={user} onLogout={logout}>
              <CrowdPage />
            </Layout>
          </RequireAuth>
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          <RequireAuth
            isAuthenticated={isAuthenticated}
            user={user}
            allowedRoles={["admin"]}
          >
            <Layout user={user} onLogout={logout}>
              <DashboardPage />
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/doctors"
        element={
          <RequireAuth
            isAuthenticated={isAuthenticated}
            user={user}
            allowedRoles={["admin"]}
          >
            <Layout user={user} onLogout={logout}>
              <AdminDoctorsPage />
            </Layout>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/queue"
        element={
          <RequireAuth
            isAuthenticated={isAuthenticated}
            user={user}
            allowedRoles={["admin"]}
          >
            <Layout user={user} onLogout={logout}>
              <AdminQueuePage />
            </Layout>
          </RequireAuth>
        }
      />

      <Route
        path="*"
        element={
          <Navigate
            to={
              isAuthenticated
                ? user?.role === "admin"
                  ? "/admin/dashboard"
                  : "/dashboard"
                : "/"
            }
            replace
          />
        }
      />
    </Routes>
  );
}

export default App;
