import { useState, useEffect } from 'react';

export function JurusanForm({ jurusan, isEditing, onSubmit, onClose }) {
  const [form, setForm] = useState({
    nama: '',
    kode: '',
    kepala_jurusan: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditing && jurusan) {
      setForm({
        nama: jurusan.nama ?? '',
        kode: jurusan.kode ?? '',
        kepala_jurusan: jurusan.kepala_jurusan ?? '',
      });
    }
  }, [jurusan, isEditing]);

  const validate = () => {
    const err = {};
    if (!form.nama) err.nama = 'Nama jurusan wajib diisi';
    if (!form.kode) err.kode = 'Kode jurusan wajib diisi';
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      await onSubmit(form);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputCls = (field) => `w-full px-3 py-2 rounded-lg border text-sm bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${errors[field] ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md">

        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">
            {isEditing ? '✏️ Edit Jurusan' : '➕ Tambah Jurusan'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Nama Jurusan *
            </label>
            <input
              type="text"
              placeholder="contoh: Teknik Komputer"
              value={form.nama}
              onChange={(e) => setForm({ ...form, nama: e.target.value })}
              className={inputCls('nama')}
            />
            {errors.nama && <p className="text-xs text-red-500 mt-1">{errors.nama}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Kode Jurusan *
            </label>
            <input
              type="text"
              placeholder="contoh: TKJ"
              value={form.kode}
              onChange={(e) => setForm({ ...form, kode: e.target.value.toUpperCase() })}
              className={inputCls('kode')}
              disabled={isEditing}
            />
            {errors.kode && <p className="text-xs text-red-500 mt-1">{errors.kode}</p>}
            {isEditing && (
              <p className="text-xs text-gray-400 mt-1">Kode tidak bisa diubah</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Kepala Jurusan
            </label>
            <input
              type="text"
              placeholder="Nama kepala jurusan (opsional)"
              value={form.kepala_jurusan}
              onChange={(e) => setForm({ ...form, kepala_jurusan: e.target.value })}
              className={inputCls('kepala_jurusan')}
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