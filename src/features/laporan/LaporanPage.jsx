import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../core/components/DashboardLayout';
import { laporanService } from './laporanService';
import { supabase } from '../../core/utils/supabaseClient';
import { useAuth } from '../../core/context/AuthContext';

const menuKPA = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/kpa' },
  { icon: '📦', label: 'Kelola Barang', path: '/barang' },
  { icon: '🏫', label: 'Kelola Jurusan', path: '/jurusan' },
  { icon: '👥', label: 'Kelola User', path: '/users' },
  { icon: '🔄', label: 'Verifikasi Mutasi', path: '/mutasi' },
  { icon: '📊', label: 'Laporan', path: '/laporan' },
];

function LaporanPetugasCard({ log, onKonfirmasi }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const sudahDikonfirmasi = log.data_snapshot?.status_konfirmasi &&
    log.data_snapshot.status_konfirmasi !== 'pending';

  const handleAksi = async (aksi) => {
    setIsProcessing(true);
    await onKonfirmasi(log.id, aksi);
    setIsProcessing(false);
  };

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-5">
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="font-semibold text-gray-800 dark:text-white">
              {log.barang?.nama}
            </span>
            <span className="text-xs text-gray-500 font-mono">({log.barang?.sku})</span>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              log.tipe_aksi === 'laporan_perubahan'
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
            }`}>
              {log.tipe_aksi === 'laporan_perubahan' ? '📝 Perubahan Jumlah' : '🔧 Update Kondisi'}
            </span>
            {sudahDikonfirmasi && (
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                log.data_snapshot.status_konfirmasi === 'disetujui'
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                  : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
              }`}>
                {log.data_snapshot.status_konfirmasi === 'disetujui' ? '✅ Disetujui' : '❌ Ditolak'}
              </span>
            )}
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">{log.keterangan}</p>

          {log.data_snapshot && (
            <div className="text-xs text-gray-500 dark:text-gray-400 space-y-0.5 mb-2">
              {log.data_snapshot.stok_lama !== undefined && (
                <p>Stok: <strong>{log.data_snapshot.stok_lama}</strong> → <strong>{log.data_snapshot.stok_baru}</strong> {log.barang?.satuan}</p>
              )}
              {log.data_snapshot.kondisi_baru && (
                <p>Kondisi: <strong>{log.data_snapshot.kondisi_lama}</strong> → <strong>{log.data_snapshot.kondisi_baru}</strong></p>
              )}
            </div>
          )}

          <p className="text-xs text-gray-400 dark:text-gray-500">
            Dilaporkan oleh: <span className="font-medium text-gray-600 dark:text-gray-300">
              {log.users?.nama_lengkap}
            </span>
            {' • '}
            {new Date(log.created_at).toLocaleDateString('id-ID', {
              day: 'numeric', month: 'short', year: 'numeric',
              hour: '2-digit', minute: '2-digit'
            })}
          </p>
        </div>

        {/* Tombol Konfirmasi */}
        {!sudahDikonfirmasi && (
          <div className="flex flex-col gap-2 flex-shrink-0">
            <button
              onClick={() => handleAksi('setujui')}
              disabled={isProcessing}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg text-xs font-medium transition-colors"
            >
              {isProcessing ? '...' : '✅ Setujui'}
            </button>
            <button
              onClick={() => handleAksi('tolak')}
              disabled={isProcessing}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white rounded-lg text-xs font-medium transition-colors"
            >
              {isProcessing ? '...' : '❌ Tolak'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function LaporanPage() {
  const { user } = useAuth();
  const [ringkasan, setRingkasan] = useState(null);
  const [transaksiList, setTransaksiList] = useState([]);
  const [stokRendahList, setStokRendahList] = useState([]);
  const [laporanPetugas, setLaporanPetugas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ringkasan');
  const [dari, setDari] = useState('');
  const [sampai, setSampai] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [ring, trx, stok, laporan] = await Promise.all([
        laporanService.getRingkasan(),
        laporanService.getTransaksi('', ''),
        laporanService.getStokRendah(),
        laporanService.getLaporanPetugas(),
      ]);
      setRingkasan(ring);
      setTransaksiList(trx);
      setStokRendahList(stok);
      setLaporanPetugas(laporan);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilter = async () => {
    setIsLoading(true);
    try {
      const data = await laporanService.getTransaksi(dari, sampai);
      setTransaksiList(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const konfirmasiLaporan = async (logId, aksi, log) => {
    const action = aksi === 'setujui' ? 'menyetujui' : 'menolak';
    if (!confirm(`Yakin ingin ${action} laporan ini?`)) return;

    try {
      if (aksi === 'setujui') {
        if (log.tipe_aksi === 'laporan_perubahan' && log.data_snapshot) {
          await supabase
            .from('barang')
            .update({
              stok: log.data_snapshot.stok_baru,
              updated_at: new Date().toISOString(),
            })
            .eq('id', log.barang_id);

          await supabase
            .from('transaksi')
            .update({ status: 'diterima' })
            .eq('barang_id', log.barang_id)
            .eq('status', 'pending')
            .eq('jenis', 'penyesuaian');
        }

        if (log.tipe_aksi === 'update_kondisi' && log.data_snapshot) {
          await supabase
            .from('barang')
            .update({ kondisi: log.data_snapshot.kondisi_baru })
            .eq('id', log.barang_id);
        }
      }

      await supabase.from('log_activity').insert({
        user_id: user.id,
        barang_id: log.barang_id,
        tipe_aksi: aksi === 'setujui' ? 'konfirmasi_laporan' : 'tolak_laporan',
        keterangan: `${aksi === 'setujui' ? 'Menyetujui' : 'Menolak'} laporan dari petugas: ${log.keterangan}`,
      });

      await supabase
        .from('log_activity')
        .update({
          data_snapshot: {
            ...log.data_snapshot,
            status_konfirmasi: aksi === 'setujui' ? 'disetujui' : 'ditolak',
          },
        })
        .eq('id', logId);

      alert(aksi === 'setujui' ? '✅ Laporan disetujui! Data barang telah diperbarui.' : '❌ Laporan ditolak.');
    } catch (err) {
      alert('Gagal: ' + err.message);
    }
  };

  const getJenisBadge = (jenis) => {
    if (jenis === 'masuk') return 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400';
    if (jenis === 'keluar') return 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400';
    if (jenis === 'pindah') return 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400';
    return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
  };

  const tabs = [
    { key: 'ringkasan', label: '📈 Ringkasan' },
    { key: 'transaksi', label: '📋 Riwayat Transaksi' },
    { key: 'stok', label: '⚠️ Stok Kritis' },
    { key: 'laporan', label: '📝 Laporan Petugas' },
  ];

  return (
    <DashboardLayout menuItems={menuKPA}>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">📊 Laporan</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Ringkasan dan riwayat inventaris
        </p>
      </div>

      {/* Tab */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map(tab => (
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

      {/* Tab Ringkasan */}
      {activeTab === 'ringkasan' && (
        <div>
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1,2,3,4].map(i => (
                <div key={i} className="bg-white/80 dark:bg-gray-800/80 rounded-xl p-5 animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-3"/>
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2"/>
                </div>
              ))}
            </div>
          ) : ringkasan && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Barang', value: ringkasan.totalBarang, icon: '📦', color: 'text-blue-600 dark:text-blue-400' },
                { label: 'Nilai Inventaris', value: `Rp ${ringkasan.nilaiInventaris.toLocaleString('id-ID')}`, icon: '💰', color: 'text-green-600 dark:text-green-400' },
                { label: 'Stok Rendah', value: ringkasan.stokRendah, icon: '⚠️', color: 'text-yellow-600 dark:text-yellow-400' },
                { label: 'Stok Habis', value: ringkasan.stokHabis, icon: '❌', color: 'text-red-600 dark:text-red-400' },
              ].map(card => (
                <div key={card.label} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-5 border border-gray-200/50 dark:border-gray-700/50">
                  <div className="text-2xl mb-2">{card.icon}</div>
                  <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{card.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab Transaksi */}
      {activeTab === 'transaksi' && (
        <div>
          <div className="flex gap-3 mb-4 flex-wrap items-end">
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Dari Tanggal</label>
              <input
                type="date" value={dari}
                onChange={(e) => setDari(e.target.value)}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white/80 dark:bg-gray-700/80 text-gray-800 dark:text-white text-sm focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Sampai Tanggal</label>
              <input
                type="date" value={sampai}
                onChange={(e) => setSampai(e.target.value)}
                className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white/80 dark:bg-gray-700/80 text-gray-800 dark:text-white text-sm focus:outline-none"
              />
            </div>
            <button
              onClick={handleFilter}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
            >Filter</button>
            <button
              onClick={() => { setDari(''); setSampai(''); loadData(); }}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm transition-colors"
            >Reset</button>
          </div>

          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-700/80">
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Tanggal</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Barang</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Jenis</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Qty</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Stok</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Perpindahan</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Status</th>
                    <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Catatan</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    [1,2,3].map(i => (
                      <tr key={i}>
                        <td colSpan={8} className="px-4 py-3">
                          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"/>
                        </td>
                      </tr>
                    ))
                  ) : transaksiList.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                        Tidak ada transaksi
                      </td>
                    </tr>
                  ) : transaksiList.map(trx => (
                    <tr
                      key={trx.id}
                      className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50/80 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
                        {new Date(trx.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-800 dark:text-white">{trx.barang?.nama}</p>
                        <p className="text-xs text-gray-500 font-mono">{trx.barang?.sku}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${getJenisBadge(trx.jenis)}`}>
                          {trx.jenis}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">
                        {trx.qty} {trx.barang?.satuan}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
                        {trx.stok_sebelum} → {trx.stok_sesudah}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600 dark:text-gray-300">
                        {trx.dari_jurusan && trx.ke_jurusan
                          ? `${trx.dari_jurusan.nama} → ${trx.ke_jurusan.nama}`
                          : '-'
                        }
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                          trx.status === 'diterima'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                            : trx.status === 'pending'
                            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
                            : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                        }`}>
                          {trx.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
                        {trx.catatan ?? '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab Stok Kritis */}
      {activeTab === 'stok' && (
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-700/80">
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">SKU</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Nama</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Kategori</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Stok</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Min</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Kekurangan</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Status</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">Memuat...</td></tr>
                ) : stokRendahList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                      ✅ Semua stok dalam kondisi baik
                    </td>
                  </tr>
                ) : stokRendahList.map(b => (
                  <tr
                    key={b.id}
                    className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50/80 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{b.sku}</td>
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">{b.nama}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{b.kategori?.nama ?? '-'}</td>
                    <td className="px-4 py-3 font-bold text-red-600 dark:text-red-400">{b.stok}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{b.min_stok}</td>
                    <td className="px-4 py-3 font-medium text-red-500">{b.min_stok - b.stok}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                        b.stok === 0
                          ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                          : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
                      }`}>
                        {b.stok === 0 ? 'Habis' : 'Stok Rendah'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Laporan Petugas */}
      {activeTab === 'laporan' && (
        <div>
          {isLoading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="bg-white/80 dark:bg-gray-800/80 rounded-xl p-5 animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2 w-1/3"/>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"/>
                </div>
              ))}
            </div>
          ) : laporanPetugas.length === 0 ? (
            <div className="bg-white/80 dark:bg-gray-800/80 rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-12 text-center">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-gray-500 dark:text-gray-400">Belum ada laporan dari petugas</p>
            </div>
          ) : (
            <div className="space-y-3">
              {laporanPetugas.map(log => (
                <LaporanPetugasCard
                  key={log.id}
                  log={log}
                  onKonfirmasi={async (logId, aksi) => {
                    await konfirmasiLaporan(logId, aksi, log);
                    await loadData();
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

    </DashboardLayout>
  );
}
