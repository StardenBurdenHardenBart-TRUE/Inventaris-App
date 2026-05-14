import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../core/components/DashboardLayout';
import { usersService } from './usersService';
import { UsersForm } from './UsersForm';

const menuKPA = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/kpa' },
  { icon: '📦', label: 'Kelola Barang', path: '/barang' },
  { icon: '🏫', label: 'Kelola Jurusan', path: '/jurusan' },
  { icon: '👥', label: 'Kelola User', path: '/users' },
  { icon: '🔄', label: 'Verifikasi Mutasi', path: '/mutasi' },
  { icon: '📊', label: 'Laporan', path: '/laporan' },
];

const roleLabel = (name) => {
  if (name === 'admin_kpa') return { label: 'Admin KPA', cls: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' };
  if (name === 'admin_jurusan') return { label: 'Admin Jurusan', cls: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' };
  return { label: 'Petugas', cls: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' };
};

export function UsersPage() {
  const [userList, setUserList] = useState([]);
  const [roleList, setRoleList] = useState([]);
  const [jurusanList, setJurusanList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isToggling, setIsToggling] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [users, roles, jurusan] = await Promise.all([
        usersService.getAll(),
        usersService.getRoles(),
        usersService.getJurusan(),
      ]);
      setUserList(users);
      setRoleList(roles);
      setJurusanList(jurusan);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = userList.filter(u => {
    const matchSearch =
      u.nama_lengkap?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === '' || u.roles?.name === filterRole;
    return matchSearch && matchRole;
  });

  const handleTambah = () => {
    setSelectedUser(null);
    setIsEditing(false);
    setShowForm(true);
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setIsEditing(true);
    setShowForm(true);
  };

  const handleToggleActive = async (user) => {
    const action = user.is_active ? 'menonaktifkan' : 'mengaktifkan';
    const konfirmasi = confirm(
      `Yakin ingin ${action} akun "${user.nama_lengkap}"?\n\n` +
      `Email: ${user.email}\n` +
      (user.is_active
        ? 'User tidak akan bisa login setelah dinonaktifkan.'
        : 'User akan bisa login kembali.')
    );

    if (!konfirmasi) return;

    setIsToggling(user.id);
    try {
      await usersService.toggleActive(user.id, user.is_active);

      //  Update tanpa fetch
      setUserList(prev => prev.map(u =>
        u.id === user.id ? { ...u, is_active: !u.is_active } : u
      ));

      alert(`✅ Akun "${user.nama_lengkap}" berhasil ${user.is_active ? 'dinonaktifkan' : 'diaktifkan'}!`);
    } catch (err) {
      console.error('Toggle error:', err);
      alert('Gagal: ' + err.message);
      await loadData();
    } finally {
      setIsToggling(null);
    }
  };

  const handleFormSubmit = async (data) => {
    try {
      if (isEditing) {
        await usersService.update(selectedUser.id, data);
      } else {
        await usersService.tambah(data);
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
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">👥 Kelola User</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Total {userList.length} user terdaftar
          </p>
        </div>
        <button
          onClick={handleTambah}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          + Tambah User
        </button>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <input
          type="text"
          placeholder="Cari nama atau email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-48 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white/80 dark:bg-gray-700/80 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white/80 dark:bg-gray-700/80 text-gray-800 dark:text-white text-sm focus:outline-none"
        >
          <option value="">Semua Role</option>
          <option value="admin_kpa">Admin KPA</option>
          <option value="admin_jurusan">Admin Jurusan</option>
          <option value="petugas">Petugas</option>
        </select>
      </div>

      {isLoading ? (
        <div className="bg-white/80 dark:bg-gray-800/80 rounded-xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
          {[1,2,3].map(i => (
            <div key={i} className="flex gap-4 p-4 border-b animate-pulse">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded flex-1"/>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32"/>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white/80 dark:bg-gray-800/80 rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-12 text-center">
          <div className="text-4xl mb-3">👤</div>
          <p className="text-gray-500 dark:text-gray-400">Tidak ada user ditemukan</p>
        </div>
      ) : (
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-700/80">
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Nama</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Email</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Role</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Jurusan</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-300">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => {
                  const role = roleLabel(user.roles?.name);
                  return (
                    <tr
                      key={user.id}
                      className={`border-b border-gray-100 dark:border-gray-700/50 transition-colors ${
                        !user.is_active
                          ? 'bg-red-50/50 dark:bg-red-900/10'
                          : 'hover:bg-gray-50/80 dark:hover:bg-gray-700/50'
                      }`}
                    >
                      <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">
                        {user.nama_lengkap}
                        {!user.is_active && (
                          <span className="ml-2 text-xs text-red-500">(nonaktif)</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {user.email}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${role.cls}`}>
                          {role.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {user.jurusan
                          ? `${user.jurusan.nama} (${user.jurusan.kode})`
                          : '-'
                        }
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                          user.is_active
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                            : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                        }`}>
                          {user.is_active ? '✅ Aktif' : '🔒 Nonaktif'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(user)}
                            className="p-1.5 rounded-lg bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100 transition-colors"
                            title="Edit"
                          >✏️</button>
                          <button
                            onClick={() => handleToggleActive(user)}
                            disabled={isToggling === user.id}
                            className={`p-1.5 rounded-lg transition-colors ${
                              user.is_active
                                ? 'bg-red-50 dark:bg-red-900/30 text-red-500 hover:bg-red-100'
                                : 'bg-green-50 dark:bg-green-900/30 text-green-500 hover:bg-green-100'
                            } disabled:opacity-50`}
                            title={user.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                          >
                            {isToggling === user.id ? '⏳' : user.is_active ? '🔒' : '🔓'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showForm && (
        <UsersForm
          user={selectedUser}
          isEditing={isEditing}
          roleList={roleList}
          jurusanList={jurusanList}
          onSubmit={handleFormSubmit}
          onClose={() => setShowForm(false)}
        />
      )}

    </DashboardLayout>
  );
}