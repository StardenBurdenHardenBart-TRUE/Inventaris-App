import { supabase } from '../../core/utils/supabaseClient';

export const barangService = {

  getAll: async () => {
    const { data, error } = await supabase
      .from('barang')
      .select('*, kategori(id, nama)')
      .order('nama');
    if (error) throw error;
    return data;
  },

  getById: async (id) => {
    const { data, error } = await supabase
      .from('barang')
      .select('*, kategori(id, nama)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  tambah: async (barang) => {
    const { data, error } = await supabase
      .from('barang')
      .insert(barang)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  update: async (id, updates) => {
    const { data, error } = await supabase
      .from('barang')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  hapus: async (id) => {
    const { error } = await supabase
      .from('barang')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  getKategori: async () => {
    const { data, error } = await supabase
      .from('kategori')
      .select('*')
      .order('nama');
    if (error) throw error;
    return data;
  },
};