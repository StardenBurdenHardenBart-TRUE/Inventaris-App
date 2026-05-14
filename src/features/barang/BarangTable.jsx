export function BarangTable({ barangList, isLoading, onDetail, onEdit, onHapus }) {

  const getStatus = (b) => {
    if (b.stok === 0) return { label: 'Habis', cls: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' };
    if (b.stok < b.min_stok) return { label: 'Stok Rendah', cls: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' };
    return { label: 'Tersedia', cls: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' };
  };

  if (isLoading) {
    return (
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
        {[1,2,3,4,5].map(i => (
          <div key={i} className="flex gap-4 p-4 border-b border-gray-100 dark:border-gray-700 animate-pulse">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded flex-1"/>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"/>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"/>
          </div>
        ))}
      </div>
    );
  }

  if (barangList.length === 0) {
    return (
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-12 text-center">
        <div className="text-4xl mb-3">📭</div>
        <p className="text-gray-500 dark:text-gray-400">Tidak ada barang ditemukan</p>
      </div>
    );
  }

  return (
    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-700/80">
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">SKU</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Nama Barang</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Kategori</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Stok</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Harga</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Status</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {barangList.map((barang) => {
              const status = getStatus(barang);
              return (
                <tr
                  key={barang.id}
                  className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50/80 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">
                    {barang.sku}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">
                    {barang.nama}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {barang.kategori?.nama ?? '-'}
                  </td>
                  <td className="px-4 py-3 text-gray-800 dark:text-white">
                    <span className="font-medium">{barang.stok}</span>
                    <span className="text-xs text-gray-400 ml-1">{barang.satuan}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    Rp {barang.harga?.toLocaleString('id-ID')}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${status.cls}`}>
                      {status.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => onDetail(barang)}
                        className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 transition-colors"
                        title="Detail"
                      >👁️</button>
                      <button
                        onClick={() => onEdit(barang)}
                        className="p-1.5 rounded-lg bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100 transition-colors"
                        title="Edit"
                      >✏️</button>
                    {onHapus && (
                    <button
                        onClick={() => onHapus(barang.id)}
                        className="p-1.5 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-100 transition-colors"
                        title="Hapus"
                    >🗑️</button>
                    )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}