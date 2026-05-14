import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../core/components/DashboardLayout';
import { useAuth } from '../../core/context/AuthContext';

const menuPetugas = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/petugas' },
  { icon: '📷', label: 'Scan QR', path: '/petugas/scan' },
  { icon: '📋', label: 'Riwayat Scan', path: '/petugas/riwayat' },
];

export function DashboardPetugas() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const menuCards = [
    {
      icon: '📷',
      label: 'Scan QR Barang',
      desc: 'Scan QR code untuk lihat detail, laporkan perubahan, dan update kondisi barang',
      path: '/petugas/scan',
      color: 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800',
      iconBg: 'bg-blue-100 dark:bg-blue-900/50',
      textColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      icon: '📋',
      label: 'Riwayat Scan',
      desc: 'Lihat riwayat scan QR yang pernah kalian lakukan',
      path: '/petugas/riwayat',
      color: 'bg-purple-50 dark:bg-purple-900/30 border-purple-200 dark:border-purple-800',
      iconBg: 'bg-purple-100 dark:bg-purple-900/50',
      textColor: 'text-purple-600 dark:text-purple-400',
    },
  ];

  return (
    <DashboardLayout menuItems={menuPetugas}>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Selamat Datang 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          {user?.email}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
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

      {/* Panduan */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-6">
        <h2 className="font-semibold text-gray-800 dark:text-white mb-4">📖 Panduan Penggunaan</h2>
        <div className="space-y-3">
          {[
            { step: '1', icon: '📷', text: 'Klik "Scan QR Barang" lalu izinkan akses kamera' },
            { step: '2', icon: '🔍', text: 'Arahkan kamera ke QR code yang tertempel pada barang' },
            { step: '3', icon: '📦', text: 'Detail barang akan otomatis muncul setelah QR berhasil di-scan' },
            { step: '4', icon: '📝', text: 'Klik "Laporkan Perubahan Jumlah" jika jumlah fisik berbeda dari sistem' },
            { step: '5', icon: '🔧', text: 'Klik "Update Kondisi Barang" jika kondisi barang berubah' },
            { step: '6', icon: '⏳', text: 'Laporan akan dikonfirmasi Admin KPA sebelum data diperbarui' },
          ].map(item => (
            <div key={item.step} className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-xs font-bold text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5">
                {item.step}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {item.icon} {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>

    </DashboardLayout>
  );
}