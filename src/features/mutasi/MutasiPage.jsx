import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../core/components/DashboardLayout';
import { mutasiService } from './mutasiService';
import { useAuth } from '../../core/context/AuthContext';

const menuKPA = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/kpa' },
  { icon: '📦', label: 'Kelola Barang', path: '/barang' },
  { icon: '🏫', label: 'Kelola Jurusan', path: '/jurusan' },
  { icon: '👥', label: 'Kelola User', path: '/users' },
  { icon: '🔄', label: 'Verifikasi Mutasi', path: '/mutasi' },
  { icon: '📊', label: 'Laporan', path: '/laporan' },
];

export function MutasiPage() {
  const { user } = useAuth();
  const [mutasiList, setMutasiList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [isProcessing, setIsProcessing] = useState(null);

  useEffect(() => { loadData(); }, [activeTab]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = activeTab === 'pending'
        ? await mutasiService.getPending()
        : await mutasiService.getAll();
      setMutasiList(data);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifikasi = async (transaksi, status) => {
    const action = status === 'diterima' ? 'menyetujui' : 'menolak';
    if (!confirm(
      `Yakin ingin ${action} mutasi ini?\n\n` +
      `Barang: ${transaksi.barang?.nama}\n` +
      `Jumlah: ${transaksi.qty} ${transaksi.barang?.satuan}\n` +
      `Dari: ${transaksi.dari_jurusan?.nama} → ${transaksi.ke_jurusan?.nama}`
    )) return;

    setIsProcessing(transaksi.id);
    try {
      await mutasiService.verifikasi(transaksi, status, user.id);
      await loadData();

      if (status === 'diterima') {
        alert(
          `✅ Mutasi disetujui!\n\n` +
          `Stok ${transaksi.barang?.nama} berkurang ${transaksi.qty} ${transaksi.barang?.satuan}.`
        );
      } else {
        alert('❌ Mutasi ditolak.');
      }
    } catch (err) {
      alert('Gagal: ' + err.message);
    } finally {
      setIsProcessing(null);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'pending') return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400';
    if (status === 'diterima') return 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400';
    return 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400';
  };

  return (
    <DashboardLayout menuItems={menuKPA}>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">🔄 Verifikasi Mutasi</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Kelola pengajuan perpindahan barang antar jurusan
        </p>
      </div>

      {/* Tab */}
      <div className="flex gap-2 mb-4">
        {[
          { key: 'pending', label: '⏳ Menunggu Verifikasi' },
          { key: 'semua', label: '📋 Semua Riwayat' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-blue-600 text-white'
                : 'bg-white/80 dark:bg-gray-700/80 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => (
            <div key={i} className="bg-white/80 dark:bg-gray-800/80 rounded-xl p-5 animate-pulse">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-3"/>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"/>
            </div>
          ))}
        </div>
      ) : mutasiList.length === 0 ? (
        <div className="bg-white/80 dark:bg-gray-800/80 rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-12 text-center">
          <div className="text-4xl mb-3">
            {activeTab === 'pending' ? '✅' : '📭'}
          </div>
          <p className="text-gray-500 dark:text-gray-400">
            {activeTab === 'pending'
              ? 'Tidak ada mutasi yang menunggu verifikasi'
              : 'Belum ada riwayat mutasi'
            }
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {mutasiList.map((mutasi) => (
            <div
              key={mutasi.id}
              className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">

                  {/* Header */}
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="font-semibold text-gray-800 dark:text-white">
                      📦 {mutasi.barang?.nama}
                    </span>
                    <span className="text-xs text-gray-500 font-mono">
                      ({mutasi.barang?.sku})
                    </span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getStatusBadge(mutasi.status)}`}>
                      {mutasi.status}
                    </span>
                  </div>

                  {/* Perpindahan */}
                  <div className="flex items-center gap-2 text-sm mb-2">
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-300 text-xs font-medium">
                      {mutasi.dari_jurusan?.nama ?? '-'}
                    </span>
                    <span className="text-gray-400">→</span>
                    <span className="px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-medium">
                      {mutasi.ke_jurusan?.nama ?? '-'}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400 text-xs">
                      • {mutasi.qty} {mutasi.barang?.satuan}
                    </span>
                  </div>

                  {/* Stok info */}
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                    Stok saat ini: <strong className="text-gray-700 dark:text-gray-300">
                      {mutasi.barang?.stok} {mutasi.barang?.satuan}
                    </strong>
                    {mutasi.status === 'pending' && (
                      <span className="ml-1">
                        → setelah disetujui: <strong className="text-red-500">
                          {(mutasi.barang?.stok ?? 0) - mutasi.qty} {mutasi.barang?.satuan}
                        </strong>
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="text-xs text-gray-500 dark:text-gray-400 space-y-0.5">
                    <p>Diajukan oleh: <span className="font-medium text-gray-700 dark:text-gray-300">{mutasi.users?.nama_lengkap}</span></p>
                    {mutasi.catatan && <p>Catatan: {mutasi.catatan}</p>}
                    <p>{new Date(mutasi.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric', month: 'long', year: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}</p>
                  </div>

                  {/* Diterima oleh */}
                  {mutasi.penerima && (
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      Diverifikasi oleh: <span className="font-medium">{mutasi.penerima?.nama_lengkap}</span>
                    </p>
                  )}
                </div>

                {/* Tombol Verifikasi */}
                {mutasi.status === 'pending' && (
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleVerifikasi(mutasi, 'diterima')}
                      disabled={isProcessing === mutasi.id}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg text-xs font-medium transition-colors"
                    >
                      {isProcessing === mutasi.id ? '⏳...' : '✅ Terima'}
                    </button>
                    <button
                      onClick={() => handleVerifikasi(mutasi, 'ditolak')}
                      disabled={isProcessing === mutasi.id}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white rounded-lg text-xs font-medium transition-colors"
                    >
                      {isProcessing === mutasi.id ? '⏳...' : '❌ Tolak'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

    </DashboardLayout>
  );
}