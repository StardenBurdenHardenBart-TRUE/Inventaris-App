import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../core/components/DashboardLayout';
import { barangService } from '../barang/barangService';
import { BarangDetail } from '../barang/BarangDetail';

const menuPetugas = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/petugas' },
  { icon: '📷', label: 'Scan QR', path: '/petugas/scan' },
  { icon: '📦', label: 'Lihat Barang', path: '/petugas/barang' },
  { icon: '📋', label: 'Riwayat Scan', path: '/petugas/riwayat' },
];

export function BarangPetugasPage() {
  const [barangList, setBarangList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedBarang, setSelectedBarang] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await barangService.getAll();
      setBarangList(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = barangList.filter(b =>
    b.nama.toLowerCase().includes(search.toLowerCase()) ||
    b.sku.toLowerCase().includes(search.toLowerCase())
  );

  const getStatus = (b) => {
    if (b.stok === 0) return { label: 'Habis', cls: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' };
    if (b.stok < b.min_stok) return { label: 'Stok Rendah', cls: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' };
    return { label: 'Tersedia', cls: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' };
  };

  return (
    <DashboardLayout menuItems={menuPetugas}>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">📦 Daftar Barang</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Total {barangList.length} barang tersedia
        </p>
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

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="bg-white/80 dark:bg-gray-800/80 rounded-xl p-5 animate-pulse">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-3 w-2/3"/>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3"/>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(barang => {
            const status = getStatus(barang);
            return (
              <button
                key={barang.id}
                onClick={() => setSelectedBarang(barang)}
                className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-5 text-left hover:shadow-md hover:scale-105 transition-all"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-white">{barang.nama}</p>
                    <p className="text-xs text-gray-500 font-mono mt-0.5">{barang.sku}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${status.cls}`}>
                    {status.label}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">{barang.kategori?.nama}</span>
                  <span className="font-medium text-gray-800 dark:text-white">
                    {barang.stok} {barang.satuan}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {selectedBarang && (
        <BarangDetail
          barang={selectedBarang}
          onClose={() => setSelectedBarang(null)}
          onEdit={null}
        />
      )}

    </DashboardLayout>
  );
}