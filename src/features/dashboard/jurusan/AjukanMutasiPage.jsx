import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../core/components/DashboardLayout';
import { supabase } from '../../../core/utils/supabaseClient';
import { useAuth } from '../../../core/context/AuthContext';
import { barangService } from '../../barang/barangService';

const menuJurusan = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/jurusan' },
  { icon: '📦', label: 'Data Barang', path: '/jurusan/barang' },
  { icon: '🔄', label: 'Ajukan Mutasi', path: '/jurusan/mutasi' },
  { icon: '📋', label: 'Riwayat', path: '/jurusan/riwayat' },
];

export function AjukanMutasiPage() {
  const { user } = useAuth();
  const [barangList, setBarangList] = useState([]);
  const [jurusanList, setJurusanList] = useState([]);
  const [userJurusan, setUserJurusan] = useState(null);
  const [mutasiList, setMutasiList] = useState([]);
  const [form, setForm] = useState({
    barang_id: '',
    ke_jurusan_id: '',
    qty: '',
    catatan: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
  
      const { data: userData } = await supabase
        .from('users')
        .select('*, jurusan(*)')
        .eq('id', user.id)
        .single();

      setUserJurusan(userData?.jurusan);

      // Ambil barang dengan stok > 0 (Jangan lupaaa)
      const barang = await barangService.getAll();
      setBarangList(barang.filter(b => b.stok > 0));

   
      const { data: jurusan } = await supabase
        .from('jurusan')
        .select('*')
        .neq('id', userData?.jurusan?.id ?? '')
        .order('nama');
      setJurusanList(jurusan ?? []);

      const { data: mutasi } = await supabase
        .from('transaksi')
        .select(`
          *,
          barang(nama, sku, satuan),
          ke_jurusan:jurusan!transaksi_ke_jurusan_id_fkey(nama)
        `)
        .eq('jenis', 'pindah')
        .eq('dari_jurusan_id', userData?.jurusan?.id)
        .order('created_at', { ascending: false })
        .limit(10);
      setMutasiList(mutasi ?? []);

    } catch (err) {
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.barang_id || !form.ke_jurusan_id || !form.qty) {
      alert('Semua field wajib diisi!');
      return;
    }

    const barang = barangList.find(b => b.id === form.barang_id);
    if (!barang) { alert('Barang tidak ditemukan!'); return; }

    if (parseInt(form.qty) > barang.stok) {
      alert(`Stok tidak mencukupi!\nStok tersedia: ${barang.stok} ${barang.satuan}\nDiminta: ${form.qty} ${barang.satuan}`);
      return;
    }

    if (parseInt(form.qty) <= 0) {
      alert('Jumlah harus lebih dari 0!');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('transaksi').insert({
        barang_id: form.barang_id,
        user_id: user.id,
        jenis: 'pindah',
        status: 'pending',
        qty: parseInt(form.qty),
        stok_sebelum: barang.stok,
        stok_sesudah: barang.stok - parseInt(form.qty),
        dari_jurusan_id: userJurusan?.id,
        ke_jurusan_id: form.ke_jurusan_id,
        catatan: form.catatan,
      });

      if (error) throw error;

      setForm({ barang_id: '', ke_jurusan_id: '', qty: '', catatan: '' });

      
      await loadData();

      alert('✅ Mutasi berhasil diajukan!\nMenunggu persetujuan Admin KPA.');
    } catch (err) {
      alert('Gagal mengajukan mutasi: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'pending') return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400';
    if (status === 'diterima') return 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400';
    return 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400';
  };


  const selectedBarang = barangList.find(b => b.id === form.barang_id);

  return (
    <DashboardLayout menuItems={menuJurusan}>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">🔄 Ajukan Mutasi</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Ajukan perpindahan barang ke jurusan lain
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Form */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-6">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-4">📝 Form Pengajuan</h2>

          {!userJurusan ? (
            <div className="text-center py-6">
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                ⚠️ Anda belum terdaftar di jurusan manapun.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Dari Jurusan */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Dari Jurusan
                </label>
                <div className="px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-700/50 text-sm text-gray-600 dark:text-gray-300">
                  🏫 {userJurusan.nama} ({userJurusan.kode})
                </div>
              </div>

              {/* Pilih Barang */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Barang *
                </label>
                <select
                  value={form.barang_id}
                  onChange={(e) => setForm({ ...form, barang_id: e.target.value, qty: '' })}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Pilih barang</option>
                  {barangList.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.nama} — Stok: {b.stok} {b.satuan}
                    </option>
                  ))}
                </select>

                {/* Info stok barang terpilih */}
                {selectedBarang && (
                  <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-xs text-blue-600 dark:text-blue-400">
                    Stok tersedia: <strong>{selectedBarang.stok} {selectedBarang.satuan}</strong>
                  </div>
                )}
              </div>

              {/* Ke Jurusan */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Ke Jurusan *
                </label>
                <select
                  value={form.ke_jurusan_id}
                  onChange={(e) => setForm({ ...form, ke_jurusan_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Pilih jurusan tujuan</option>
                  {jurusanList.map(j => (
                    <option key={j.id} value={j.id}>{j.nama} ({j.kode})</option>
                  ))}
                </select>
              </div>

              {/* Jumlah */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Jumlah *
                  {selectedBarang && (
                    <span className="text-gray-400 font-normal ml-1">
                      (maks. {selectedBarang.stok} {selectedBarang.satuan})
                    </span>
                  )}
                </label>
                <input
                  type="number"
                  placeholder="0"
                  min="1"
                  max={selectedBarang?.stok ?? undefined}
                  value={form.qty}
                  onChange={(e) => setForm({ ...form, qty: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {/* Preview stok setelah mutasi */}
                {selectedBarang && form.qty && parseInt(form.qty) > 0 && (
                  <div className={`mt-2 p-2 rounded-lg text-xs ${
                    parseInt(form.qty) > selectedBarang.stok
                      ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                      : 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                  }`}>
                    {parseInt(form.qty) > selectedBarang.stok
                      ? `❌ Stok tidak cukup! Tersedia: ${selectedBarang.stok}`
                      : `✅ Stok setelah mutasi: ${selectedBarang.stok - parseInt(form.qty)} ${selectedBarang.satuan}`
                    }
                  </div>
                )}
              </div>

              {/* Catatan */}
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Catatan
                </label>
                <textarea
                  placeholder="Alasan pengajuan mutasi (opsional)"
                  value={form.catatan}
                  onChange={(e) => setForm({ ...form, catatan: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-sm font-medium transition-colors"
              >
                {isSubmitting ? '⏳ Mengajukan...' : '🔄 Ajukan Mutasi'}
              </button>

            </form>
          )}
        </div>

        {/* Riwayat */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-6">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-4">📋 Riwayat Pengajuan</h2>

          {isLoading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"/>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"/>
                </div>
              ))}
            </div>
          ) : mutasiList.length === 0 ? (
            <div className="text-center py-6">
              <div className="text-3xl mb-2">📭</div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Belum ada pengajuan mutasi</p>
            </div>
          ) : (
            <div className="space-y-3">
              {mutasiList.map(m => (
                <div
                  key={m.id}
                  className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800 dark:text-white">
                        {m.barang?.nama}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        → {m.ke_jurusan?.nama} • {m.qty} {m.barang?.satuan}
                      </p>
                      {m.status === 'diterima' && (
                        <p className="text-xs text-green-600 dark:text-green-400 mt-0.5">
                          ✅ Stok berkurang {m.qty} {m.barang?.satuan}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                        {new Date(m.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </p>
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full flex-shrink-0 ${getStatusBadge(m.status)}`}>
                      {m.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
}