import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './core/context/AuthContext';
import { ThemeProvider } from './core/context/ThemeContext';
import { ProtectedRoute } from './core/components/ProtectedRoute';
import { LoginPage } from './features/auth/LoginPage';
import { DashboardKPA } from './features/dashboard/DashboardKPA';
import { DashboardJurusan } from './features/dashboard/DashboardJurusan';
import { DashboardPetugas } from './features/petugas/DashboardPetugas';
import { BarangPage } from './features/barang/BarangPage';
import { JurusanPage } from './features/jurusan/JurusanPage';
import { UsersPage } from './features/users/UsersPage';
import { MutasiPage } from './features/mutasi/MutasiPage';
import { LaporanPage } from './features/laporan/LaporanPage';
import { BarangJurusanPage } from './features/dashboard/jurusan/BarangJurusanPage';
import { AjukanMutasiPage } from './features/dashboard/jurusan/AjukanMutasiPage';
import { RiwayatJurusanPage } from './features/dashboard/jurusan/RiwayatJurusanPage';
import { ScanQRPage } from './features/petugas/ScanQRPage';
import { BarangPetugasPage } from './features/petugas/BarangPetugasPage';
import { RiwayatScanPage } from './features/petugas/RiwayatScanPage';
import { LaporanPerubahanPage } from './features/petugas/LaporanPerubahanPage';

function DashboardRedirect() {
  const { role, isLoading } = useAuth();
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
      <p className="text-gray-500 dark:text-gray-400">Memuat...</p>
    </div>
  );
  if (role === 'admin_kpa') return <Navigate to="/dashboard/kpa" />;
  if (role === 'admin_jurusan') return <Navigate to="/dashboard/jurusan" />;
  if (role === 'petugas') return <Navigate to="/dashboard/petugas" />;
  return <Navigate to="/login" />;
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={<LoginPage />} />

            <Route path="/dashboard" element={<ProtectedRoute><DashboardRedirect /></ProtectedRoute>} />

            {/* Admin KPA */}
            <Route path="/dashboard/kpa" element={<ProtectedRoute allowedRoles={['admin_kpa']}><DashboardKPA /></ProtectedRoute>} />
            <Route path="/barang" element={<ProtectedRoute allowedRoles={['admin_kpa']}><BarangPage /></ProtectedRoute>} />
            <Route path="/jurusan" element={<ProtectedRoute allowedRoles={['admin_kpa']}><JurusanPage /></ProtectedRoute>} />
            <Route path="/users" element={<ProtectedRoute allowedRoles={['admin_kpa']}><UsersPage /></ProtectedRoute>} />
            <Route path="/mutasi" element={<ProtectedRoute allowedRoles={['admin_kpa']}><MutasiPage /></ProtectedRoute>} />
            <Route path="/laporan" element={<ProtectedRoute allowedRoles={['admin_kpa']}><LaporanPage /></ProtectedRoute>} />

            {/* Admin Jurusan */}
            <Route path="/dashboard/jurusan" element={<ProtectedRoute allowedRoles={['admin_jurusan']}><DashboardJurusan /></ProtectedRoute>} />
            <Route path="/jurusan/barang" element={<ProtectedRoute allowedRoles={['admin_jurusan']}><BarangJurusanPage /></ProtectedRoute>} />
            <Route path="/jurusan/mutasi" element={<ProtectedRoute allowedRoles={['admin_jurusan']}><AjukanMutasiPage /></ProtectedRoute>} />
            <Route path="/jurusan/riwayat" element={<ProtectedRoute allowedRoles={['admin_jurusan']}><RiwayatJurusanPage /></ProtectedRoute>} />

            {/* Petugas */}
            <Route path="/dashboard/petugas" element={<ProtectedRoute allowedRoles={['petugas']}><DashboardPetugas /></ProtectedRoute>} />
            <Route path="/petugas/scan" element={<ProtectedRoute allowedRoles={['petugas']}><ScanQRPage /></ProtectedRoute>} />
            <Route path="/petugas/riwayat" element={<ProtectedRoute allowedRoles={['petugas']}><RiwayatScanPage /></ProtectedRoute>} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;