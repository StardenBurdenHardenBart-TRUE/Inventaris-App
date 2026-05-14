import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../core/components/DashboardLayout';
import { supabase } from '../../core/utils/supabaseClient';


const menuKPA = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/kpa' },
  { icon: '📦', label: 'Kelola Barang', path: '/barang' },
  { icon: '🏫', label: 'Kelola Jurusan', path: '/jurusan' },
  { icon: '👥', label: 'Kelola User', path: '/users' },
  { icon: '🔄', label: 'Verifikasi Mutasi', path: '/mutasi' },
  { icon: '📊', label: 'Laporan', path: '/laporan' },
];

export function DashboardKPA() {
  const [stats, setStats] = useState({
    totalBarang: 0,
    totalJurusan: 0,
    stokRendah: 0,
    mutasiPending: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        
        const { count: totalBarang } = await supabase
          .from('barang')
          .select('*', { count: 'exact', head: true });

      
        const { count: totalJurusan } = await supabase
          .from('jurusan')
          .select('*', { count: 'exact', head: true });

        
        const { data: barangList } = await supabase
          .from('barang')
          .select('stok, min_stok');

        const stokRendah = barangList?.filter(
          b => b.stok < b.min_stok
        ).length ?? 0;

       
        const { count: mutasiPending } = await supabase
          .from('transaksi')
          .select('*', { count: 'exact', head: true })
          .eq('jenis', 'pindah')
          .eq('status', 'pending');

        setStats({
          totalBarang: totalBarang ?? 0,
          totalJurusan: totalJurusan ?? 0,
          stokRendah,
          mutasiPending: mutasiPending ?? 0,
        });
      } catch (err) {
        console.error('Error load stats:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadStats();
  }, []);

  const statCards = [
    {
      icon: '📦',
      label: 'Total Barang',
      value: stats.totalBarang,
      color: 'bg-blue-500',
      textColor: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-900/30',
    },
    {
      icon: '🏫',
      label: 'Total Jurusan',
      value: stats.totalJurusan,
      color: 'bg-green-500',
      textColor: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-50 dark:bg-green-900/30',
    },
    {
      icon: '⚠️',
      label: 'Stok Rendah',
      value: stats.stokRendah,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'bg-yellow-50 dark:bg-yellow-900/30',
    },
    {
      icon: '🔄',
      label: 'Mutasi Pending',
      value: stats.mutasiPending,
      color: 'bg-red-500',
      textColor: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-50 dark:bg-red-900/30',
    },
  ];

  return (
    <DashboardLayout menuItems={menuKPA}>

      {/* Header Beranda */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Selamat Datang, Admin KPA 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Berikut ringkasan data inventaris hari ini
        </p>
      </div>

      {/* Stat Cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[1,2,3,4].map(i => (
            <div key={i} className="bg-white/80 dark:bg-gray-800/80 rounded-xl p-5 animate-pulse">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-3 w-2/3"/>
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"/>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {statCards.map((card) => (
            <div
              key={card.label}
              className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-5 shadow-sm border border-gray-200/50 dark:border-gray-700/50"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">{card.icon}</span>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${card.bgColor} ${card.textColor}`}>
                  {card.label}
                </span>
              </div>
              <p className={`text-3xl font-bold ${card.textColor}`}>
                {card.value}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {card.label}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Info Cepat */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Akses Cepat */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-5 shadow-sm border border-gray-200/50 dark:border-gray-700/50">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-4">
            ⚡ Akses Cepat
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: '📦', label: 'Tambah Barang', path: '/barang' },
              { icon: '🏫', label: 'Tambah Jurusan', path: '/jurusan' },
              { icon: '👥', label: 'Tambah User', path: '/users' },
              { icon: '✅', label: 'Verifikasi Mutasi', path: '/mutasi' },
            ].map(item => (
              <button
                key={item.label}
                className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors text-left"
              >
                <span>{item.icon}</span>
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Status Sistem */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-5 shadow-sm border border-gray-200/50 dark:border-gray-700/50">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-4">
            🟢 Status Sistem
          </h2>
          <div className="space-y-3">
            {[
              { label: 'Database', status: 'Online', ok: true },
              { label: 'Autentikasi', status: 'Aktif', ok: true },
              { label: 'Stok Rendah', status: `${stats.stokRendah} barang`, ok: stats.stokRendah === 0 },
              { label: 'Mutasi Pending', status: `${stats.mutasiPending} pengajuan`, ok: stats.mutasiPending === 0 },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {item.label}
                </span>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                  item.ok
                    ? 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                    : 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                }`}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}