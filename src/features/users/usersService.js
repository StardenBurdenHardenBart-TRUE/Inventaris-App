import { supabase } from '../../core/utils/supabaseClient';

export const usersService = {

  getAll: async () => {
    const { data, error } = await supabase
      .from('users')
      .select('*, roles(name), jurusan(nama, kode)')
      .order('nama_lengkap');
    if (error) throw error;
    return data;
  },

  tambah: async (userData) => {
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: userData.email,
      password: userData.password,
      user_metadata: { role: userData.role_name },
      email_confirm: true,
    });
    if (authError) throw authError;

    const { error } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        role_id: userData.role_id,
        jurusan_id: userData.jurusan_id || null,
        nama_lengkap: userData.nama_lengkap,
        email: userData.email,
        is_active: true,
      });
    if (error) throw error;
  },

  update: async (id, updates) => {
    const { error } = await supabase
      .from('users')
      .update({
        nama_lengkap: updates.nama_lengkap,
        role_id: updates.role_id,
        jurusan_id: updates.jurusan_id || null,
        is_active: updates.is_active,
      })
      .eq('id', id);
    if (error) throw error;
  },

 
  toggleActive: async (id, currentIsActive) => {
    const newIsActive = !currentIsActive;
    console.log(`Toggle user ${id}: ${currentIsActive} → ${newIsActive}`);

    const { data, error } = await supabase
      .from('users')
      .update({ is_active: newIsActive })
      .eq('id', id)
      .select('id, is_active')
      .single();

    if (error) {
      console.error('toggleActive error:', error);
      throw error;
    }

    console.log('toggleActive result:', data);
    return data;
  },

  getRoles: async () => {
    const { data, error } = await supabase
      .from('roles')
      .select('*')
      .order('name');
    if (error) throw error;
    return data;
  },

  getJurusan: async () => {
    const { data, error } = await supabase
      .from('jurusan')
      .select('*')
      .order('nama');
    if (error) throw error;
    return data;
  },
};