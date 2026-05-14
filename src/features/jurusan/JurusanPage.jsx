import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../core/components/DashboardLayout';
import { jurusanService } from './jurusanService';
import { JurusanForm } from './JurusanForm';

const menuKPA = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/kpa' },
  { icon: '📦', label: 'Kelola Barang', path: '/barang' },
  { icon: '🏫', label: 'Kelola Jurusan', path: '/jurusan' },
  { icon: '👥', label: 'Kelola User', path: '/users' },
  { icon: '🔄', label: 'Verifikasi Mutasi', path: '/mutasi' },
  { icon: '📊', label: 'Laporan', path: '/laporan' },
];

export function JurusanPage() {
  const [jurusanList, setJurusanList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedJurusan, setSelectedJurusan] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await jurusanService.getAll();
      setJurusanList(data);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = jurusanList.filter(j =>
    j.nama.toLowerCase().includes(search.toLowerCase()) ||
    j.kode.toLowerCase().includes(search.toLowerCase())
  );

  const handleTambah = () => {
    setSelectedJurusan(null);
    setIsEditing(false);
    setShowForm(true);
  };

  const handleEdit = (jurusan) => {
    setSelectedJurusan(jurusan);
    setIsEditing(true);
    setShowForm(true);
  };

  const handleHapus = async (jurusan) => {
    setIsDeleting(jurusan.id);
    try {
      const referensi = await jurusanService.cekReferensi(jurusan.id);

      if (referensi.users > 0) {
        alert(
          `❌ Tidak bisa menghapus jurusan "${jurusan.nama}"!\n\n` +
          `Masih ada ${referensi.users} user yang terdaftar di jurusan ini.\n` +
          `Pindahkan atau hapus user tersebut terlebih dahulu.`
        );
        return;
      }

      if (referensi.transaksi > 0) {
        alert(
          `❌ Tidak bisa menghapus jurusan "${jurusan.nama}"!\n\n` +
          `Masih ada ${referensi.transaksi} riwayat transaksi yang terhubung.\n` +
          `Data transaksi tidak bisa dihapus untuk menjaga integritas data.`
        );
        return;
      }

      if (!confirm(
        `Yakin ingin menghapus jurusan "${jurusan.nama}"?\n\n` +
        `Tindakan ini tidak bisa dibatalkan.`
      )) return;

      await jurusanService.hapus(jurusan.id);
      await loadData();
      alert('✅ Jurusan berhasil dihapus!');
    } catch (err) {
      alert('Gagal menghapus: ' + err.message);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleFormSubmit = async (data) => {
    try {
      if (isEditing) {
        await jurusanService.update(selectedJurusan.id, data);
      } else {
        await jurusanService.tambah(data);
      }
      setShowForm(false);
      await loadData();
    } catch (err) {
      alert('Gagal simpan: ' + err.message);
    }
  };

  return (
    <DashboardLayout menuItems={menuKPA}>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">🏫 Kelola Jurusan</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Total {jurusanList.length} jurusan terdaftar
          </p>
        </div>
        <button
          onClick={handleTambah}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          + Tambah Jurusan
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Cari nama atau kode jurusan..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-sm px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white/80 dark:bg-gray-700/80 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {isLoading ? (
        <div className="bg-white/80 dark:bg-gray-800/80 rounded-xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
          {[1,2,3].map(i => (
            <div key={i} className="flex gap-4 p-4 border-b border-gray-100 dark:border-gray-700 animate-pulse">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded flex-1"/>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"/>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white/80 dark:bg-gray-800/80 rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-12 text-center">
          <div className="text-4xl mb-3">🏫</div>
          <p className="text-gray-500 dark:text-gray-400">Tidak ada jurusan ditemukan</p>
        </div>
      ) : (
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-700/80">
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Kode</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Nama Jurusan</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Kepala Jurusan</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Dibuat</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((jurusan) => (
                  <tr
                    key={jurusan.id}
                    className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50/80 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-bold px-2 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                        {jurusan.kode}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">
                      {jurusan.nama}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                      {jurusan.kepala_jurusan ?? '-'}
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">
                      {new Date(jurusan.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric', month: 'short', year: 'numeric'
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(jurusan)}
                          className="p-1.5 rounded-lg bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100 transition-colors"
                          title="Edit"
                        >✏️</button>
                        <button
                          onClick={() => handleHapus(jurusan)}
                          disabled={isDeleting === jurusan.id}
                          className="p-1.5 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-100 transition-colors disabled:opacity-50"
                          title="Hapus"
                        >
                          {isDeleting === jurusan.id ? '⏳' : '🗑️'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showForm && (
        <JurusanForm
          jurusan={selectedJurusan}
          isEditing={isEditing}
          onSubmit={handleFormSubmit}
          onClose={() => setShowForm(false)}
        />
      )}

    </DashboardLayout>
  );
}