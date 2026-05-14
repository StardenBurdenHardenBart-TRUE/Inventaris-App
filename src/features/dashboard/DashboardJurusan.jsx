import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../core/components/DashboardLayout';
import { supabase } from '../../core/utils/supabaseClient';
import { useAuth } from '../../core/context/AuthContext';

const menuJurusan = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/jurusan' },
  { icon: '📦', label: 'Data Barang', path: '/jurusan/barang' },
  { icon: '🔄', label: 'Ajukan Mutasi', path: '/jurusan/mutasi' },
  { icon: '📋', label: 'Riwayat', path: '/jurusan/riwayat' },
];

export function DashboardJurusan() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalBarang: 0,
    stokRendah: 0,
    stokHabis: 0,
    mutasiPending: 0,
  });
  const [jurusan, setJurusan] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const { data: userData } = await supabase
        .from('users')
        .select('*, jurusan(id, nama, kode, kepala_jurusan)')
        .eq('id', user.id)
        .single();

      setJurusan(userData?.jurusan);

      const { data: barangList } = await supabase
        .from('barang')
        .select('stok, min_stok');

      const totalBarang = barangList?.length ?? 0;
      const stokRendah = barangList?.filter(b => b.stok < b.min_stok && b.stok > 0).length ?? 0;
      const stokHabis = barangList?.filter(b => b.stok === 0).length ?? 0;

      const { count: mutasiPending } = await supabase
        .from('transaksi')
        .select('*', { count: 'exact', head: true })
        .eq('jenis', 'pindah')
        .eq('status', 'pending')
        .eq('dari_jurusan_id', userData?.jurusan?.id);

      setStats({ totalBarang, stokRendah, stokHabis, mutasiPending: mutasiPending ?? 0 });
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const statCards = [
    { icon: '📦', label: 'Total Barang', value: stats.totalBarang, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/30' },
    { icon: '⚠️', label: 'Stok Rendah', value: stats.stokRendah, color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-50 dark:bg-yellow-900/30' },
    { icon: '❌', label: 'Stok Habis', value: stats.stokHabis, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/30' },
    { icon: '🔄', label: 'Mutasi Pending', value: stats.mutasiPending, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-900/30' },
  ];

  const aksesItems = [
    { icon: '➕', label: 'Tambah Barang', path: '/jurusan/barang' },
    { icon: '🔄', label: 'Ajukan Mutasi', path: '/jurusan/mutasi' },
    { icon: '📋', label: 'Lihat Riwayat', path: '/jurusan/riwayat' },
    { icon: '📦', label: 'Data Barang', path: '/jurusan/barang' },
  ];

  return (
    <DashboardLayout menuItems={menuJurusan}>

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
          Selamat Datang 👋
        </h1>
        {jurusan && (
          <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
            <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
              🏫 {jurusan.nama} ({jurusan.kode})
            </span>
          </div>
        )}
        {jurusan?.kepala_jurusan && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Kepala Jurusan: {jurusan.kepala_jurusan}
          </p>
        )}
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
          {statCards.map(card => (
            <div
              key={card.label}
              className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-5 shadow-sm border border-gray-200/50 dark:border-gray-700/50"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">{card.icon}</span>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${card.bg} ${card.color}`}>
                  {card.label}
                </span>
              </div>
              <p className={`text-3xl font-bold ${card.color}`}>{card.value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{card.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Akses Cepat + Info Jurusan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Akses Cepat */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-5 border border-gray-200/50 dark:border-gray-700/50">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-4">⚡ Akses Cepat</h2>
          <div className="grid grid-cols-2 gap-3">
            {aksesItems.map(item => (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors text-left w-full"
              >
                <span>{item.icon}</span>
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Info Jurusan */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-5 border border-gray-200/50 dark:border-gray-700/50">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-4">🏫 Info Jurusan</h2>
          {jurusan ? (
            <div className="space-y-3">
              {[
                { label: 'Nama Jurusan', value: jurusan.nama },
                { label: 'Kode', value: jurusan.kode },
                { label: 'Kepala Jurusan', value: jurusan.kepala_jurusan ?? '-' },
                { label: 'Status Mutasi', value: stats.mutasiPending > 0 ? `${stats.mutasiPending} menunggu` : 'Tidak ada', ok: stats.mutasiPending === 0 },
              ].map(item => (
                <div key={item.label} className="flex justify-between items-center">
                  <span className="text-sm text-gray-500 dark:text-gray-400">{item.label}</span>
                  <span className={`text-sm font-medium ${
                    item.ok === false
                      ? 'text-yellow-600 dark:text-yellow-400'
                      : 'text-gray-800 dark:text-white'
                  }`}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                ⚠️ Belum terdaftar di jurusan manapun.
              </p>
              <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">
                Hubungi Admin KPA untuk pengaturan jurusan.
              </p>
            </div>
          )}
        </div>

      </div>

    </DashboardLayout>
  );
}