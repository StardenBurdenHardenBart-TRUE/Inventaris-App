import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../core/components/DashboardLayout';
import { barangService } from '../../barang/barangService';
import { BarangTable } from '../../barang/BarangTable';
import { BarangForm } from '../../barang/BarangForm';
import { BarangDetail } from '../../barang/BarangDetail';

const menuJurusan = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/jurusan' },
  { icon: '📦', label: 'Data Barang', path: '/jurusan/barang' },
  { icon: '🔄', label: 'Ajukan Mutasi', path: '/jurusan/mutasi' },
  { icon: '📋', label: 'Riwayat', path: '/jurusan/riwayat' },
];

export function BarangJurusanPage() {
  const [barangList, setBarangList] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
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

  const filtered = barangList.filter(b =>
    b.nama.toLowerCase().includes(search.toLowerCase()) ||
    b.sku.toLowerCase().includes(search.toLowerCase())
  );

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
    <DashboardLayout menuItems={menuJurusan}>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">📦 Data Barang</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Total {barangList.length} barang
          </p>
        </div>
        <button
          onClick={() => { setSelectedBarang(null); setIsEditing(false); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          + Tambah Barang
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Cari nama atau SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-sm px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white/80 dark:bg-gray-700/80 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Pakai BarangTable yang sama — tapi tanpa tombol hapus */}
      <BarangTable
        barangList={filtered}
        isLoading={isLoading}
        onDetail={(b) => { setSelectedBarang(b); setShowDetail(true); }}
        onEdit={(b) => { setSelectedBarang(b); setIsEditing(true); setShowForm(true); setShowDetail(false); }}
        onHapus={null}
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
          onEdit={(b) => { setSelectedBarang(b); setIsEditing(true); setShowForm(true); setShowDetail(false); }}
        />
      )}

    </DashboardLayout>
  );
}