

import { supabase } from '../../core/utils/supabaseClient';

export const authService = {

  // Ambil data lengkap user dari tabel users
  // Dipanggil setelah login berhasil
  getUserDetail: async (userId) => {
    const { data, error } = await supabase
      .from('users')
      .select('*, roles(name), jurusan(nama, kode)')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  },
};