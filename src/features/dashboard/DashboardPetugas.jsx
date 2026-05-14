import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../core/components/DashboardLayout';
import { useAuth } from '../../core/context/AuthContext';

const menuPetugas = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/petugas' },
  { icon: '📷', label: 'Scan QR', path: '/petugas/scan' },
  { icon: '📦', label: 'Lihat Barang', path: '/petugas/barang' },
  { icon: '📋', label: 'Riwayat Scan', path: '/petugas/riwayat' },
];

export function DashboardPetugas() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const menuCards = [
    {
      icon: '📷',
      label: 'Scan QR Barang',
      desc: 'Scan QR code untuk lihat detail barang',
      path: '/petugas/scan',
      color: 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800',
      iconBg: 'bg-blue-100 dark:bg-blue-900/50',
      textColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      icon: '📦',
      label: 'Lihat Barang',
      desc: 'Lihat daftar semua barang',
      path: '/petugas/barang',
      color: 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800',
      iconBg: 'bg-green-100 dark:bg-green-900/50',
      textColor: 'text-green-600 dark:text-green-400',
    },
    {
      icon: '📋',
      label: 'Riwayat Scan',
      desc: 'Lihat riwayat scan QR kalian',
      path: '/petugas/riwayat',
      color: 'bg-purple-50 dark:bg-purple-900/30 border-purple-200 dark:border-purple-800',
      iconBg: 'bg-purple-100 dark:bg-purple-900/50',
      textColor: 'text-purple-600 dark:text-purple-400',
    },
  ];

  return (
    <DashboardLayout menuItems={menuPetugas}>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Selamat Datang 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          {user?.email}
        </p>
      </div>

      {/* Menu Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {menuCards.map(card => (
          <button
            key={card.label}
            onClick={() => navigate(card.path)}
            className={`p-6 rounded-xl border text-left transition-all hover:scale-105 hover:shadow-md ${card.color}`}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 ${card.iconBg}`}>
              {card.icon}
            </div>
            <h3 className={`font-semibold mb-1 ${card.textColor}`}>{card.label}</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">{card.desc}</p>
          </button>
        ))}
      </div>

      {/* Tombol Scan Besar */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-8 text-center">
        <div className="text-6xl mb-4">📷</div>
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
          Scan QR Code Barang
        </h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
          Arahkan kamera ke QR code pada barang untuk melihat informasi lengkapnya
        </p>
        <button
          onClick={() => navigate('/petugas/scan')}
          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors"
        >
          📷 Mulai Scan QR
        </button>
      </div>

    </DashboardLayout>
  );
}