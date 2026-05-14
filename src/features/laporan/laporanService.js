import { supabase } from '../../core/utils/supabaseClient';

export const laporanService = {

  getRingkasan: async () => {
    const { data: barangList, error } = await supabase
      .from('barang')
      .select('stok, min_stok, harga');

    if (error) {
      console.error('getRingkasan error:', error);
      return { totalBarang: 0, nilaiInventaris: 0, stokRendah: 0, stokHabis: 0 };
    }

    const totalBarang = barangList?.length ?? 0;
    const nilaiInventaris = barangList?.reduce((s, b) => s + (b.stok * b.harga), 0) ?? 0;
    const stokRendah = barangList?.filter(b => b.stok < b.min_stok && b.stok > 0).length ?? 0;
    const stokHabis = barangList?.filter(b => b.stok === 0).length ?? 0;

    return { totalBarang, nilaiInventaris, stokRendah, stokHabis };
  },

  getTransaksi: async (dari, sampai) => {
    let query = supabase
      .from('transaksi')
      .select(`
        id,
        jenis,
        status,
        qty,
        stok_sebelum,
        stok_sesudah,
        catatan,
        created_at,
        barang(nama, sku, satuan),
        dari_jurusan:jurusan!transaksi_dari_jurusan_id_fkey(nama),
        ke_jurusan:jurusan!transaksi_ke_jurusan_id_fkey(nama)
      `)
      .order('created_at', { ascending: false });

    if (dari) query = query.gte('created_at', dari);
    if (sampai) query = query.lte('created_at', sampai + 'T23:59:59');

    const { data, error } = await query;
    if (error) {
      console.error('getTransaksi error:', error);
      return [];
    }
    return data ?? [];
  },

  getStokRendah: async () => {
   
    const { data, error } = await supabase
      .from('barang')
      .select(`
        id,
        sku,
        nama,
        stok,
        min_stok,
        satuan,
        harga,
        is_active,
        kategori(nama)
      `)
      .eq('is_active', true)
      .order('stok', { ascending: true });

    if (error) {
      console.error('getStokRendah error:', error);
      return [];
    }

   
    const stokKritis = data?.filter(b => b.stok < b.min_stok) ?? [];
    console.log('Stok kritis ditemukan:', stokKritis.length);
    return stokKritis;
  },

  getLaporanPetugas: async () => {
    const { data, error } = await supabase
      .from('log_activity')
      .select(`
        *,
        barang(nama, sku, satuan),
        users!log_activity_user_id_fkey(nama_lengkap)
      `)
      .in('tipe_aksi', ['laporan_perubahan', 'update_kondisi'])
      .order('created_at', { ascending: false });

    if (error) {
      console.error('getLaporanPetugas error:', error);
      return [];
    }
    return data ?? [];
  },
};