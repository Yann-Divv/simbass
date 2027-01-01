import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import Ledger from './pages/Ledger';
import Deposits from './pages/Deposits';
import DepositNew from './pages/DepositNew';
import Withdrawals from './pages/Withdrawals';
import WithdrawalNew from './pages/WithdrawalNew';
import Pickups from './pages/Pickups';
import PickupNew from './pages/PickupNew';
import Nasabah from './pages/Nasabah';
import WasteTypes from './pages/WasteTypes';
import Reports from './pages/Reports';
import Points from './pages/Points';
import NotFound from './pages/NotFound';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTop from './components/ScrollToTop';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/syarat-ketentuan" element={<Terms />} />
        <Route path="/kebijakan-privasi" element={<Privacy />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['PETUGAS', 'ADMIN']}>
              <Admin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ledger"
          element={
            <ProtectedRoute>
              <Ledger />
            </ProtectedRoute>
          }
        />
        <Route
          path="/deposits"
          element={
            <ProtectedRoute>
              <Deposits />
            </ProtectedRoute>
          }
        />
        <Route
          path="/deposits/new"
          element={
            <ProtectedRoute roles={['PETUGAS', 'ADMIN']}>
              <DepositNew />
            </ProtectedRoute>
          }
        />
        <Route
          path="/withdrawals"
          element={
            <ProtectedRoute>
              <Withdrawals />
            </ProtectedRoute>
          }
        />
        <Route
          path="/withdrawals/new"
          element={
            <ProtectedRoute roles={['PETUGAS', 'ADMIN']}>
              <WithdrawalNew />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pickups"
          element={
            <ProtectedRoute>
              <Pickups />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pickups/new"
          element={
            <ProtectedRoute>
              <PickupNew />
            </ProtectedRoute>
          }
        />
        <Route
          path="/nasabah"
          element={
            <ProtectedRoute roles={['PETUGAS', 'ADMIN']}>
              <Nasabah />
            </ProtectedRoute>
          }
        />
        <Route
          path="/waste-types"
          element={
            <ProtectedRoute roles={['PETUGAS', 'ADMIN']}>
              <WasteTypes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute roles={['PETUGAS', 'ADMIN']}>
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/points"
          element={
            <ProtectedRoute>
              <Points />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
