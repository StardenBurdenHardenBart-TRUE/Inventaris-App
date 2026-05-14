import { useState, useEffect } from 'react';

export function BarangForm({ barang, isEditing, kategoriList, onSubmit, onClose }) {
  const [form, setForm] = useState({
    sku: '', nama: '', kategori_id: '',
    deskripsi: '', harga: '', stok: '',
    min_stok: '', satuan: 'unit',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditing && barang) {
      setForm({
        sku: barang.sku ?? '',
        nama: barang.nama ?? '',
        kategori_id: barang.kategori_id ?? '',
        deskripsi: barang.deskripsi ?? '',
        harga: barang.harga ?? '',
        stok: barang.stok ?? '',
        min_stok: barang.min_stok ?? '',
        satuan: barang.satuan ?? 'unit',
      });
    }
  }, [barang, isEditing]);

  const validate = () => {
    const err = {};
    if (!form.sku) err.sku = 'SKU wajib diisi';
    if (!form.nama) err.nama = 'Nama wajib diisi';
    if (!form.kategori_id) err.kategori_id = 'Kategori wajib dipilih';
    if (form.harga === '' || form.harga < 0) err.harga = 'Harga tidak valid';
    if (form.stok === '') err.stok = 'Stok wajib diisi';
    if (form.min_stok === '') err.min_stok = 'Min stok wajib diisi';
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      await onSubmit({
        ...form,
        harga: parseFloat(form.harga),
        stok: parseInt(form.stok),
        min_stok: parseInt(form.min_stok),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputCls = (field) => `w-full px-3 py-2 rounded-lg border text-sm bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${errors[field] ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">
            {isEditing ? '✏️ Edit Barang' : '➕ Tambah Barang'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">SKU *</label>
              <input
                type="text" placeholder="SKU-001"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                disabled={isEditing}
                className={inputCls('sku') + (isEditing ? ' opacity-50 cursor-not-allowed' : '')}
              />
              {errors.sku && <p className="text-xs text-red-500 mt-1">{errors.sku}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Barang *</label>
              <input
                type="text" placeholder="Nama barang"
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                className={inputCls('nama')}
              />
              {errors.nama && <p className="text-xs text-red-500 mt-1">{errors.nama}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Kategori *</label>
              <select
                value={form.kategori_id}
                onChange={(e) => setForm({ ...form, kategori_id: e.target.value })}
                className={inputCls('kategori_id')}
              >
                <option value="">Pilih kategori</option>
                {kategoriList.map(k => (
                  <option key={k.id} value={k.id}>{k.nama}</option>
                ))}
              </select>
              {errors.kategori_id && <p className="text-xs text-red-500 mt-1">{errors.kategori_id}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Satuan</label>
              <select
                value={form.satuan}
                onChange={(e) => setForm({ ...form, satuan: e.target.value })}
                className={inputCls('satuan')}
              >
                <option value="unit">Unit</option>
                <option value="buah">Buah</option>
                <option value="rim">Rim</option>
                <option value="dus">Dus</option>
                <option value="set">Set</option>
                <option value="lusin">Lusin</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Harga (Rp) *</label>
            <input
              type="number" placeholder="0" min="0"
              value={form.harga}
              onChange={(e) => setForm({ ...form, harga: e.target.value })}
              className={inputCls('harga')}
            />
            {errors.harga && <p className="text-xs text-red-500 mt-1">{errors.harga}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Stok Awal *</label>
              <input
                type="number" placeholder="0" min="0"
                value={form.stok}
                onChange={(e) => setForm({ ...form, stok: e.target.value })}
                className={inputCls('stok')}
              />
              {errors.stok && <p className="text-xs text-red-500 mt-1">{errors.stok}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Minimum Stok *</label>
              <input
                type="number" placeholder="0" min="0"
                value={form.min_stok}
                onChange={(e) => setForm({ ...form, min_stok: e.target.value })}
                className={inputCls('min_stok')}
              />
              {errors.min_stok && <p className="text-xs text-red-500 mt-1">{errors.min_stok}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Deskripsi</label>
            <textarea
              placeholder="Deskripsi barang (opsional)"
              value={form.deskripsi}
              onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
              rows={3}
              className={inputCls('deskripsi')}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button" onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >Batal</button>
            <button
              type="submit" disabled={isSubmitting}
              className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium transition-colors"
            >
              {isSubmitting ? 'Menyimpan...' : isEditing ? 'Update' : 'Simpan'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}