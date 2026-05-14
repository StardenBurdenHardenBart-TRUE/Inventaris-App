import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../core/components/DashboardLayout';
import { supabase } from '../../../core/utils/supabaseClient';
import { useAuth } from '../../../core/context/AuthContext';

const menuJurusan = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/jurusan' },
  { icon: '📦', label: 'Data Barang', path: '/jurusan/barang' },
  { icon: '🔄', label: 'Ajukan Mutasi', path: '/jurusan/mutasi' },
  { icon: '📋', label: 'Riwayat', path: '/jurusan/riwayat' },
];

export function RiwayatJurusanPage() {
  const { user } = useAuth();
  const [riwayatList, setRiwayatList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterJenis, setFilterJenis] = useState('');
  const [dari, setDari] = useState('');
  const [sampai, setSampai] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const { data: userData } = await supabase
        .from('users')
        .select('jurusan_id')
        .eq('id', user.id)
        .single();

      let query = supabase
        .from('transaksi')
        .select(`
          *,
          barang(nama, sku, satuan),
          users!transaksi_user_id_fkey(nama_lengkap),
          dari_jurusan:jurusan!transaksi_dari_jurusan_id_fkey(nama),
          ke_jurusan:jurusan!transaksi_ke_jurusan_id_fkey(nama)
        `)
        .order('created_at', { ascending: false });

      if (dari) query = query.gte('created_at', dari);
      if (sampai) query = query.lte('created_at', sampai + 'T23:59:59');

      const { data } = await query;
      setRiwayatList(data ?? []);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = riwayatList.filter(r =>
    filterJenis === '' || r.jenis === filterJenis
  );

  const getJenisBadge = (jenis) => {
    if (jenis === 'masuk') return 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400';
    if (jenis === 'keluar') return 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400';
    if (jenis === 'pindah') return 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400';
    return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
  };

  const getStatusBadge = (status) => {
    if (status === 'pending') return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400';
    if (status === 'diterima') return 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400';
    return 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400';
  };

  return (
    <DashboardLayout menuItems={menuJurusan}>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">📋 Riwayat Transaksi</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Semua riwayat pergerakan barang
        </p>
      </div>

      {/* Filter */}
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
        <select
          value={filterJenis}
          onChange={(e) => setFilterJenis(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white/80 dark:bg-gray-700/80 text-gray-800 dark:text-white text-sm focus:outline-none"
        >
          <option value="">Semua Jenis</option>
          <option value="masuk">Masuk</option>
          <option value="keluar">Keluar</option>
          <option value="pindah">Pindah</option>
          <option value="penyesuaian">Penyesuaian</option>
        </select>
        <button
          onClick={loadData}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >Filter</button>
        <button
          onClick={() => { setDari(''); setSampai(''); setFilterJenis(''); loadData(); }}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 text-gray-700 dark:text-gray-300 rounded-lg text-sm transition-colors"
        >Reset</button>
      </div>

      {/* Tabel */}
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
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Oleh</th>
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
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                    Tidak ada riwayat transaksi
                  </td>
                </tr>
              ) : filtered.map(r => (
                <tr
                  key={r.id}
                  className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50/80 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
                    {new Date(r.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-800 dark:text-white">{r.barang?.nama}</p>
                    <p className="text-xs text-gray-500 font-mono">{r.barang?.sku}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${getJenisBadge(r.jenis)}`}>
                      {r.jenis}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">
                    {r.qty} {r.barang?.satuan}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
                    {r.stok_sebelum} → {r.stok_sesudah}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600 dark:text-gray-300">
                    {r.dari_jurusan && r.ke_jurusan
                      ? `${r.dari_jurusan.nama} → ${r.ke_jurusan.nama}`
                      : '-'
                    }
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${getStatusBadge(r.status)}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600 dark:text-gray-300">
                    {r.users?.nama_lengkap}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </DashboardLayout>
  );
}