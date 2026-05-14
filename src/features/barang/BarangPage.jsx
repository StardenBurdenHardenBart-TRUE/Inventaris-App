import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../core/components/DashboardLayout';
import { barangService } from './barangService';
import { BarangTable } from './BarangTable';
import { BarangForm } from './BarangForm';
import { BarangDetail } from './BarangDetail';

const menuKPA = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/kpa' },
  { icon: '📦', label: 'Kelola Barang', path: '/barang' },
  { icon: '🏫', label: 'Kelola Jurusan', path: '/jurusan' },
  { icon: '👥', label: 'Kelola User', path: '/users' },
  { icon: '🔄', label: 'Verifikasi Mutasi', path: '/mutasi' },
  { icon: '📊', label: 'Laporan', path: '/laporan' },
];

export function BarangPage() {
  const [barangList, setBarangList] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterKategori, setFilterKategori] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [selectedBarang, setSelectedBarang] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [barang, kategori] = await Promise.all([
        barangService.getAll(),
        barangService.getKategori(),
      ]);
      setBarangList(barang);
      setKategoriList(kategori);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = barangList.filter(b => {
    const matchSearch = b.nama.toLowerCase().includes(search.toLowerCase()) ||
      b.sku.toLowerCase().includes(search.toLowerCase());
    const matchKategori = filterKategori === '' || b.kategori_id === filterKategori;
    return matchSearch && matchKategori;
  });

  const handleTambah = () => {
    setSelectedBarang(null);
    setIsEditing(false);
    setShowForm(true);
  };

  const handleEdit = (barang) => {
    setSelectedBarang(barang);
    setIsEditing(true);
    setShowForm(true);
    setShowDetail(false);
  };

  const handleDetail = (barang) => {
    setSelectedBarang(barang);
    setShowDetail(true);
  };

  const handleHapus = async (id) => {
    if (!confirm('Yakin ingin menghapus barang ini?')) return;
    try {
      await barangService.hapus(id);
      await loadData();
    } catch (err) {
      alert('Gagal menghapus: ' + err.message);
    }
  };

  const handleFormSubmit = async (data) => {
    try {
      if (isEditing) {
        await barangService.update(selectedBarang.id, data);
      } else {
        const qrCode = `${window.location.origin}/barang/${data.sku}`;
        await barangService.tambah({ ...data, qr_code: qrCode });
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
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">📦 Kelola Barang</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Total {barangList.length} barang terdaftar
          </p>
        </div>
        <button
          onClick={handleTambah}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          + Tambah Barang
        </button>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <input
          type="text"
          placeholder="Cari nama atau SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-48 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white/80 dark:bg-gray-700/80 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={filterKategori}
          onChange={(e) => setFilterKategori(e.target.value)}
          className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white/80 dark:bg-gray-700/80 text-gray-800 dark:text-white text-sm focus:outline-none"
        >
          <option value="">Semua Kategori</option>
          {kategoriList.map(k => (
            <option key={k.id} value={k.id}>{k.nama}</option>
          ))}
        </select>
      </div>

      <BarangTable
        barangList={filtered}
        isLoading={isLoading}
        onDetail={handleDetail}
        onEdit={handleEdit}
        onHapus={handleHapus}
      />

      {showForm && (
        <BarangForm
          barang={selectedBarang}
          isEditing={isEditing}
          kategoriList={kategoriList}
          onSubmit={handleFormSubmit}
          onClose={() => setShowForm(false)}
        />
      )}

      {showDetail && (
        <BarangDetail
          barang={selectedBarang}
          onClose={() => setShowDetail(false)}
          onEdit={handleEdit}
        />
      )}

    </DashboardLayout>
  );
}