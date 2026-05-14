import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../core/components/DashboardLayout';
import { supabase } from '../../core/utils/supabaseClient';
import { useAuth } from '../../core/context/AuthContext';

const menuPetugas = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/petugas' },
  { icon: '📷', label: 'Scan QR', path: '/petugas/scan' },
  { icon: '📋', label: 'Riwayat Scan', path: '/petugas/riwayat' },
];

export function RiwayatScanPage() {
  const { user } = useAuth();
  const [riwayatList, setRiwayatList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBarang, setSelectedBarang] = useState(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const { data } = await supabase
        .from('log_activity')
        .select(`
          *,
          barang(
            id, nama, sku, satuan, stok,
            min_stok, harga, deskripsi,
            kondisi, kategori(nama)
          )
        `)
        .eq('user_id', user.id)
        .eq('tipe_aksi', 'scan_qr')
        .order('created_at', { ascending: false })
        .limit(50);
      setRiwayatList(data ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const lihatDetail = async (log) => {
    setIsLoadingDetail(true);
    try {
      // Ambil data barang terbaru dari database (JANGAN SAMPE LUPA)
      const { data } = await supabase
        .from('barang')
        .select('*, kategori(nama)')
        .eq('id', log.barang.id)
        .single();
      setSelectedBarang(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const getStatusBadge = (b) => {
    if (!b) return null;
    if (b.stok === 0) return { label: 'Habis', cls: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' };
    if (b.stok < b.min_stok) return { label: 'Stok Rendah', cls: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' };
    return { label: 'Tersedia', cls: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' };
  };

  const getKondisiLabel = (kondisi) => {
    if (kondisi === 'rusak_ringan') return { label: 'Rusak Ringan', cls: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' };
    if (kondisi === 'rusak_berat') return { label: 'Rusak Berat', cls: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' };
    if (kondisi === 'hilang') return { label: 'Hilang', cls: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300' };
    return { label: 'Baik', cls: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' };
  };

  return (
    <DashboardLayout menuItems={menuPetugas}>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">📋 Riwayat Scan QR</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          50 scan terakhir — klik untuk lihat detail barang
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* List Riwayat */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">

          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="flex gap-3 animate-pulse">
                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-xl flex-shrink-0"/>
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"/>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3"/>
                  </div>
                </div>
              ))}
            </div>
          ) : riwayatList.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-4xl mb-3">📷</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">Belum ada riwayat scan</p>
              <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">
                Scan QR code barang untuk mulai mencatat riwayat
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {riwayatList.map(log => (
                <button
                  key={log.id}
                  onClick={() => lihatDetail(log)}
                  className={`w-full flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-left ${
                    selectedBarang?.id === log.barang?.id
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-l-2 border-blue-500'
                      : ''
                  }`}
                >
                  <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-lg flex-shrink-0">
                    📷
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 dark:text-white text-sm truncate">
                      {log.barang?.nama}
                    </p>
                    <p className="text-xs text-gray-500 font-mono truncate">
                      {log.barang?.sku}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                      {new Date(log.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <span className="text-xs text-blue-500 dark:text-blue-400">
                      Lihat →
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Detail Barang */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-6">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-4">📦 Detail Barang</h2>

          {isLoadingDetail && (
            <div className="space-y-3 animate-pulse">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded"/>
              ))}
            </div>
          )}

          {!isLoadingDetail && !selectedBarang && (
            <div className="text-center py-10">
              <div className="text-5xl mb-4">👆</div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">
                Pilih riwayat scan
              </p>
              <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">
                Klik salah satu riwayat di kiri untuk melihat detail barang
              </p>
            </div>
          )}

          {!isLoadingDetail && selectedBarang && (() => {
            const status = getStatusBadge(selectedBarang);
            const kondisi = getKondisiLabel(selectedBarang.kondisi);
            return (
              <div>
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                      {selectedBarang.nama}
                    </h3>
                    <p className="text-xs text-gray-500 font-mono mt-0.5">{selectedBarang.sku}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ml-2 flex-shrink-0 ${status.cls}`}>
                    {status.label}
                  </span>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {[
                    { label: 'Kategori', value: selectedBarang.kategori?.nama ?? '-' },
                    { label: 'Satuan', value: selectedBarang.satuan },
                    { label: 'Stok Saat Ini', value: `${selectedBarang.stok} ${selectedBarang.satuan}` },
                    { label: 'Min Stok', value: `${selectedBarang.min_stok} ${selectedBarang.satuan}` },
                    { label: 'Harga', value: `Rp ${selectedBarang.harga?.toLocaleString('id-ID')}` },
                    { label: 'Status', value: status.label },
                  ].map(item => (
                    <div key={item.label} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2.5">
                      <p className="text-xs text-gray-500 dark:text-gray-400">{item.label}</p>
                      <p className="text-sm font-medium text-gray-800 dark:text-white mt-0.5">{item.value}</p>
                    </div>
                  ))}
                </div>

                {/* Kondisi */}
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 mb-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Kondisi Barang</p>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${kondisi.cls}`}>
                      {kondisi.label}
                    </span>
                  </div>
                </div>

                {selectedBarang.deskripsi && (
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 mb-3">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Deskripsi</p>
                    <p className="text-sm text-gray-800 dark:text-white mt-0.5">{selectedBarang.deskripsi}</p>
                  </div>
                )}

                {/* Info Update */}
                <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                  <p className="text-xs text-blue-600 dark:text-blue-400">
                    ℹ️ Data ini adalah kondisi barang <strong>saat ini</strong> — mungkin berbeda dengan saat di-scan.
                    Untuk melaporkan perubahan, scan ulang QR code barang.
                  </p>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

    </DashboardLayout>
  );
}