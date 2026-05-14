import { supabase } from '../../core/utils/supabaseClient';

export const mutasiService = {

  getPending: async () => {
    const { data, error } = await supabase
      .from('transaksi')
      .select(`
        *,
        barang(id, nama, sku, satuan, stok),
        users!transaksi_user_id_fkey(nama_lengkap, email),
        dari_jurusan:jurusan!transaksi_dari_jurusan_id_fkey(nama, kode),
        ke_jurusan:jurusan!transaksi_ke_jurusan_id_fkey(nama, kode)
      `)
      .eq('jenis', 'pindah')
      .eq('status', 'pending')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  getAll: async () => {
    const { data, error } = await supabase
      .from('transaksi')
      .select(`
        *,
        barang(id, nama, sku, satuan, stok),
        users!transaksi_user_id_fkey(nama_lengkap),
        dari_jurusan:jurusan!transaksi_dari_jurusan_id_fkey(nama, kode),
        ke_jurusan:jurusan!transaksi_ke_jurusan_id_fkey(nama, kode),
        penerima:users!transaksi_diterima_oleh_fkey(nama_lengkap)
      `)
      .eq('jenis', 'pindah')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  verifikasi: async (transaksi, status, userId) => {
   
    const { error: trxError } = await supabase
      .from('transaksi')
      .update({
        status: status,
        diterima_oleh: userId,
      })
      .eq('id', transaksi.id);

    if (trxError) {
      console.error('Error update transaksi:', trxError);
      throw trxError;
    }

   
    if (status === 'diterima') {
      console.log('Updating stok for barang:', transaksi.barang_id);
      console.log('Current stok:', transaksi.barang?.stok);
      console.log('Qty mutasi:', transaksi.qty);

      // Ambil stok terbaru dari database
      const { data: barangTerkini, error: fetchError } = await supabase
        .from('barang')
        .select('id, nama, stok')
        .eq('id', transaksi.barang_id)
        .single();

      if (fetchError) {
        console.error('Error fetch barang:', fetchError);
        throw fetchError;
      }

      console.log('Barang terkini:', barangTerkini);

      const stokBaru = barangTerkini.stok - transaksi.qty;
      console.log('Stok baru:', stokBaru);

      if (stokBaru < 0) {
        throw new Error(
          `Stok tidak mencukupi!\nStok saat ini: ${barangTerkini.stok}\nDiminta: ${transaksi.qty}`
        );
      }

      
      const { data: updateResult, error: updateError } = await supabase
        .from('barang')
        .update({ stok: stokBaru })
        .eq('id', transaksi.barang_id)
        .select('id, nama, stok');

      if (updateError) {
        console.error('Error update stok:', updateError);
        throw updateError;
      }

      console.log('Update stok berhasil:', updateResult);

      // Catat log activity (1)
      await supabase.from('log_activity').insert({
        user_id: userId,
        barang_id: transaksi.barang_id,
        tipe_aksi: 'verifikasi_mutasi',
        keterangan: `Mutasi disetujui: ${transaksi.qty} ${transaksi.barang?.satuan} dari ${transaksi.dari_jurusan?.nama} ke ${transaksi.ke_jurusan?.nama}. Stok ${barangTerkini.stok} → ${stokBaru}`,
        data_snapshot: {
          stok_lama: barangTerkini.stok,
          stok_baru: stokBaru,
          qty: transaksi.qty,
        },
      });
    }
  },
};