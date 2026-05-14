import { useState, useEffect } from 'react';

export function UsersForm({ user, isEditing, roleList, jurusanList, onSubmit, onClose }) {
  const [form, setForm] = useState({
    nama_lengkap: '',
    email: '',
    password: '',
    role_id: '',
    role_name: '',
    jurusan_id: '',
    is_active: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditing && user) {
      setForm({
        nama_lengkap: user.nama_lengkap ?? '',
        email: user.email ?? '',
        password: '',
        role_id: user.role_id ?? '',
        role_name: user.roles?.name ?? '',
        jurusan_id: user.jurusan_id ?? '',
        is_active: user.is_active ?? true,
      });
    }
  }, [user, isEditing]);

  const validate = () => {
    const err = {};
    if (!form.nama_lengkap) err.nama_lengkap = 'Nama wajib diisi';
    if (!isEditing && !form.email) err.email = 'Email wajib diisi';
    if (!isEditing && !form.password) err.password = 'Password wajib diisi';
    if (!isEditing && form.password.length < 6) err.password = 'Password minimal 6 karakter';
    if (!form.role_id) err.role_id = 'Role wajib dipilih';
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleRoleChange = (roleId) => {
    const role = roleList.find(r => r.id === roleId);
    setForm({ ...form, role_id: roleId, role_name: role?.name ?? '' });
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

  const selectedRole = roleList.find(r => r.id === form.role_id);
  const needsJurusan = selectedRole?.name === 'admin_jurusan' || selectedRole?.name === 'petugas';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">

        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">
            {isEditing ? '✏️ Edit User' : '➕ Tambah User'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Lengkap *</label>
            <input
              type="text" placeholder="Nama lengkap user"
              value={form.nama_lengkap}
              onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
              className={inputCls('nama_lengkap')}
            />
            {errors.nama_lengkap && <p className="text-xs text-red-500 mt-1">{errors.nama_lengkap}</p>}
          </div>

          {!isEditing && (
            <>
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Email *</label>
                <input
                  type="email" placeholder="email@contoh.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={inputCls('email')}
                />
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Password *</label>
                <input
                  type="password" placeholder="Minimal 6 karakter"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className={inputCls('password')}
                />
                {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Role *</label>
            <select
              value={form.role_id}
              onChange={(e) => handleRoleChange(e.target.value)}
              className={inputCls('role_id')}
            >
              <option value="">Pilih role</option>
              {roleList.map(r => (
                <option key={r.id} value={r.id}>
                  {r.name === 'admin_kpa' ? 'Admin KPA' :
                   r.name === 'admin_jurusan' ? 'Admin Jurusan' : 'Petugas'}
                </option>
              ))}
            </select>
            {errors.role_id && <p className="text-xs text-red-500 mt-1">{errors.role_id}</p>}
          </div>

          {needsJurusan && (
            <div>
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Jurusan</label>
              <select
                value={form.jurusan_id}
                onChange={(e) => setForm({ ...form, jurusan_id: e.target.value })}
                className={inputCls('jurusan_id')}
              >
                <option value="">Pilih jurusan</option>
                {jurusanList.map(j => (
                  <option key={j.id} value={j.id}>{j.nama} ({j.kode})</option>
                ))}
              </select>
            </div>
          )}

          {isEditing && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <input
                type="checkbox"
                id="is_active"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                className="w-4 h-4 rounded"
              />
              <label htmlFor="is_active" className="text-sm text-gray-700 dark:text-gray-300">
                User aktif
              </label>
            </div>
          )}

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