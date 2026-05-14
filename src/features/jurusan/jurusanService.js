import { supabase } from '../../core/utils/supabaseClient';

export const jurusanService = {

  getAll: async () => {
    const { data, error } = await supabase
      .from('jurusan')
      .select('*')
      .order('nama');
    if (error) throw error;
    return data;
  },

  tambah: async (jurusan) => {
    const { data, error } = await supabase
      .from('jurusan')
      .insert(jurusan)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('jurusan')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  hapus: async (id) => {
    const { error } = await supabase
      .from('jurusan')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  cekReferensi: async (id) => {
    const [users, transaksiDari, transaksiKe] = await Promise.all([
      supabase
        .from('users')
        .select('id', { count: 'exact', head: true })
        .eq('jurusan_id', id),
      supabase
        .from('transaksi')
        .select('id', { count: 'exact', head: true })
        .eq('dari_jurusan_id', id),
      supabase
        .from('transaksi')
        .select('id', { count: 'exact', head: true })
        .eq('ke_jurusan_id', id),
    ]);

    return {
      users: users.count ?? 0,
      transaksi: (transaksiDari.count ?? 0) + (transaksiKe.count ?? 0),
    };
  },
};