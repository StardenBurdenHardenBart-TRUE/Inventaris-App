import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../core/components/DashboardLayout';
import { supabase } from '../../core/utils/supabaseClient';
import { useAuth } from '../../core/context/AuthContext';
import { barangService } from '../barang/barangService';

const menuPetugas = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/petugas' },
  { icon: '📷', label: 'Scan QR', path: '/petugas/scan' },
  { icon: '📦', label: 'Lihat Barang', path: '/petugas/barang' },
  { icon: '📝', label: 'Laporan', path: '/petugas/laporan' },
  { icon: '📋', label: 'Riwayat Scan', path: '/petugas/riwayat' },
];

export function LaporanPerubahanPage() {
  const { user } = useAuth();
  const [barangList, setBarangList] = useState([]);
  const [form, setForm] = useState({
    barang_id: '',
    jenis_laporan: 'perubahan_jumlah',
    jumlah_baru: '',
    kondisi: 'baik',
    catatan: '',
  });
  const [riwayatLaporan, setRiwayatLaporan] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const barang = await barangService.getAll();
      setBarangList(barang);

      const { data: laporan } = await supabase
        .from('log_activity')
        .select('*, barang(nama, sku)')
        .eq('user_id', user.id)
        .in('tipe_aksi', ['laporan_perubahan', 'update_kondisi'])
        .order('created_at', { ascending: false })
        .limit(20);

      setRiwayatLaporan(laporan ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.barang_id) { alert('Pilih barang dulu!'); return; }
    if (form.jenis_laporan === 'perubahan_jumlah' && !form.jumlah_baru) {
      alert('Isi jumlah baru!'); return;
    }

    setIsSubmitting(true);
    try {
      const barang = barangList.find(b => b.id === form.barang_id);

      if (form.jenis_laporan === 'perubahan_jumlah') {
        await supabase.from('transaksi').insert({
          barang_id: form.barang_id,
          user_id: user.id,
          jenis: 'penyesuaian',
          status: 'pending',
          qty: Math.abs(parseInt(form.jumlah_baru) - barang.stok),
          stok_sebelum: barang.stok,
          stok_sesudah: parseInt(form.jumlah_baru),
          catatan: `Laporan petugas: ${form.catatan}`,
        });
      }

      await supabase.from('log_activity').insert({
        user_id: user.id,
        barang_id: form.barang_id,
        tipe_aksi: form.jenis_laporan === 'perubahan_jumlah'
          ? 'laporan_perubahan'
          : 'update_kondisi',
        keterangan: form.jenis_laporan === 'perubahan_jumlah'
          ? `Laporan perubahan jumlah: ${barang.stok} → ${form.jumlah_baru}. ${form.catatan}`
          : `Update kondisi barang: ${form.kondisi}. ${form.catatan}`,
        data_snapshot: {
          barang_nama: barang.nama,
          stok_lama: barang.stok,
          stok_baru: form.jumlah_baru,
          kondisi: form.kondisi,
        },
      });

      setForm({
        barang_id: '',
        jenis_laporan: 'perubahan_jumlah',
        jumlah_baru: '',
        kondisi: 'baik',
        catatan: '',
      });
      await loadData();
      alert('Laporan berhasil dikirim! Menunggu verifikasi Admin KPA.');
    } catch (err) {
      alert('Gagal kirim laporan: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedBarang = barangList.find(b => b.id === form.barang_id);

  return (
    <DashboardLayout menuItems={menuPetugas}>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">📝 Laporan Perubahan</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Laporkan perubahan jumlah atau kondisi barang
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Form */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-6">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-4">📝 Form Laporan</h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Jenis Laporan
              </label>
              <select
                value={form.jenis_laporan}
                onChange={(e) => setForm({ ...form, jenis_laporan: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="perubahan_jumlah">Perubahan Jumlah Barang</option>
                <option value="update_kondisi">Update Kondisi Barang</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Pilih Barang *
              </label>
              <select
                value={form.barang_id}
                onChange={(e) => setForm({ ...form, barang_id: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Pilih barang</option>
                {barangList.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.nama} — Stok: {b.stok} {b.satuan}
                  </option>
                ))}
              </select>
            </div>

            {selectedBarang && (
              <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-xs text-blue-600 dark:text-blue-400">
                Stok saat ini: <strong>{selectedBarang.stok} {selectedBarang.satuan}</strong>
              </div>
            )}

            {form.jenis_laporan === 'perubahan_jumlah' && (
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Jumlah Sebenarnya *
                </label>
                <input
                  type="number" min="0"
                  placeholder="Masukkan jumlah yang benar"
                  value={form.jumlah_baru}
                  onChange={(e) => setForm({ ...form, jumlah_baru: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {form.jenis_laporan === 'update_kondisi' && (
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Kondisi Barang
                </label>
                <select
                  value={form.kondisi}
                  onChange={(e) => setForm({ ...form, kondisi: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="baik">Baik</option>
                  <option value="rusak_ringan">Rusak Ringan</option>
                  <option value="rusak_berat">Rusak Berat</option>
                  <option value="hilang">Hilang</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                Catatan *
              </label>
              <textarea
                placeholder="Jelaskan alasan atau detail perubahan..."
                value={form.catatan}
                onChange={(e) => setForm({ ...form, catatan: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit" disabled={isSubmitting}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-sm font-medium transition-colors"
            >
              {isSubmitting ? 'Mengirim...' : '📝 Kirim Laporan'}
            </button>

          </form>
        </div>

        {/* Riwayat */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-6">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-4">📋 Riwayat Laporan Saya</h2>

          {isLoading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"/>
              ))}
            </div>
          ) : riwayatLaporan.length === 0 ? (
            <div className="text-center py-6">
              <div className="text-3xl mb-2">📭</div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Belum ada laporan</p>
            </div>
          ) : (
            <div className="space-y-3">
              {riwayatLaporan.map(log => (
                <div
                  key={log.id}
                  className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600"
                >
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <p className="text-sm font-medium text-gray-800 dark:text-white">
                      {log.barang?.nama}
                    </p>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${
                      log.tipe_aksi === 'laporan_perubahan'
                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                        : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
                    }`}>
                      {log.tipe_aksi === 'laporan_perubahan' ? 'Perubahan' : 'Kondisi'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{log.keterangan}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    {new Date(log.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
}