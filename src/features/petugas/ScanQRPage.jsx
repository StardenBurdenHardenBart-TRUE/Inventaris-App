import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/library';
import { DashboardLayout } from '../../core/components/DashboardLayout';
import { supabase } from '../../core/utils/supabaseClient';
import { useAuth } from '../../core/context/AuthContext';

const menuPetugas = [
  { icon: '🏠', label: 'Beranda', path: '/dashboard/petugas' },
  { icon: '📷', label: 'Scan QR', path: '/petugas/scan' },
  { icon: '📋', label: 'Riwayat Scan', path: '/petugas/riwayat' },
];

export function ScanQRPage() {
  const { user } = useAuth();
  const videoRef = useRef(null);
  const readerRef = useRef(null);
  const [isScanning, setIsScanning] = useState(false);
  const [barang, setBarang] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showModalKondisi, setShowModalKondisi] = useState(false);
  const [showModalJumlah, setShowModalJumlah] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formKondisi, setFormKondisi] = useState({ kondisi: 'baik', catatan: '' });
  const [formJumlah, setFormJumlah] = useState({ jumlah_baru: '', catatan: '' });

  const startScanner = async () => {
    setError('');
    setBarang(null);
    setSuccessMsg('');

    try {
      const reader = new BrowserMultiFormatReader();
      readerRef.current = reader;

      // Minta izin kamera
      await navigator.mediaDevices.getUserMedia({ video: true });

      setIsScanning(true);

      // Mulai scan dari video element
      await reader.decodeFromVideoDevice(
        null, // null = pakai kamera default
        videoRef.current,
        async (result, err) => {
          if (result) {
            const qrValue = result.getText();
            reader.reset();
            readerRef.current = null;
            setIsScanning(false);
            await cariBarang(qrValue);
          }
        }
      );
    } catch (err) {
      setIsScanning(false);
      if (err.name === 'NotAllowedError') {
        setError('Izin kamera ditolak! Silakan izinkan akses kamera di pengaturan browser.');
      } else if (err.name === 'NotFoundError') {
        setError('Kamera tidak ditemukan! Pastikan perangkat memiliki kamera.');
      } else {
        setError('Gagal mengakses kamera: ' + err.message);
      }
    }
  };

  const stopScanner = () => {
    if (readerRef.current) {
      readerRef.current.reset();
      readerRef.current = null;
    }
    setIsScanning(false);
  };

  const cariBarang = async (qrValue) => {
    setIsLoading(true);
    try {
      let sku = qrValue;
      if (qrValue.includes('/barang/')) {
        sku = qrValue.split('/barang/').pop();
      }

      const { data, error } = await supabase
        .from('barang')
        .select('*, kategori(nama)')
        .eq('sku', sku)
        .single();

      if (error) throw error;
      setBarang(data);

      await supabase.from('log_activity').insert({
        user_id: user.id,
        barang_id: data.id,
        tipe_aksi: 'scan_qr',
        keterangan: `Scan QR barang ${data.nama} (${data.sku})`,
        data_snapshot: {
          barang_nama: data.nama,
          sku: data.sku,
          stok: data.stok,
          kondisi: data.kondisi ?? 'baik',
        },
      });

    } catch (err) {
      setError('Barang tidak ditemukan! QR code tidak valid atau belum terdaftar.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitKondisi = async (e) => {
    e.preventDefault();
    if (!formKondisi.catatan.trim()) { alert('Catatan wajib diisi!'); return; }
    setIsSubmitting(true);
    try {
      await supabase.from('log_activity').insert({
        user_id: user.id,
        barang_id: barang.id,
        tipe_aksi: 'update_kondisi',
        keterangan: `Laporan kondisi: ${formKondisi.kondisi}. ${formKondisi.catatan}`,
        data_snapshot: {
          barang_nama: barang.nama,
          sku: barang.sku,
          kondisi_lama: barang.kondisi ?? 'baik',
          kondisi_baru: formKondisi.kondisi,
          catatan: formKondisi.catatan,
          status_konfirmasi: 'pending',
        },
      });
      setShowModalKondisi(false);
      setFormKondisi({ kondisi: 'baik', catatan: '' });
      setSuccessMsg('✅ Laporan kondisi berhasil dikirim! Menunggu konfirmasi Admin KPA.');
    } catch (err) {
      alert('Gagal: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitJumlah = async (e) => {
    e.preventDefault();
    if (!formJumlah.jumlah_baru) { alert('Jumlah baru wajib diisi!'); return; }
    if (!formJumlah.catatan.trim()) { alert('Catatan wajib diisi!'); return; }
    setIsSubmitting(true);
    try {
      await supabase.from('transaksi').insert({
        barang_id: barang.id,
        user_id: user.id,
        jenis: 'penyesuaian',
        status: 'pending',
        qty: Math.abs(parseInt(formJumlah.jumlah_baru) - barang.stok),
        stok_sebelum: barang.stok,
        stok_sesudah: parseInt(formJumlah.jumlah_baru),
        catatan: `Laporan petugas: ${formJumlah.catatan}`,
      });

      await supabase.from('log_activity').insert({
        user_id: user.id,
        barang_id: barang.id,
        tipe_aksi: 'laporan_perubahan',
        keterangan: `Laporan perubahan jumlah: ${barang.stok} → ${formJumlah.jumlah_baru}. ${formJumlah.catatan}`,
        data_snapshot: {
          barang_nama: barang.nama,
          sku: barang.sku,
          stok_lama: barang.stok,
          stok_baru: parseInt(formJumlah.jumlah_baru),
          catatan: formJumlah.catatan,
          status_konfirmasi: 'pending',
        },
      });

      setShowModalJumlah(false);
      setFormJumlah({ jumlah_baru: '', catatan: '' });
      setSuccessMsg('✅ Laporan perubahan jumlah berhasil dikirim! Menunggu konfirmasi Admin KPA.');
    } catch (err) {
      alert('Gagal: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    return () => {
      if (readerRef.current) readerRef.current.reset();
    };
  }, []);

  const getStatusBadge = () => {
    if (!barang) return null;
    if (barang.stok === 0) return { label: 'Habis', cls: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' };
    if (barang.stok < barang.min_stok) return { label: 'Stok Rendah', cls: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' };
    return { label: 'Tersedia', cls: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' };
  };

  const getKondisiBadge = (kondisi) => {
    if (kondisi === 'rusak_berat') return 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400';
    if (kondisi === 'rusak_ringan') return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400';
    if (kondisi === 'hilang') return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
    return 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400';
  };

  const inputCls = "w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <DashboardLayout menuItems={menuPetugas}>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">📷 Scan QR Code</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Scan QR code barang untuk melihat detail dan melaporkan perubahan
        </p>
      </div>

      {successMsg && (
        <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/30 rounded-xl border border-green-200 dark:border-green-800 flex justify-between items-start">
          <p className="text-sm text-green-700 dark:text-green-400 font-medium">{successMsg}</p>
          <button onClick={() => setSuccessMsg('')} className="text-green-500 ml-3 flex-shrink-0">✕</button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Scanner */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-6">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-4">📷 Kamera Scanner</h2>

          {/* Video element selalu ada tapi tersembunyi kalau tidak scanning */}
          <div className={isScanning ? 'block' : 'hidden'}>
            <video
              ref={videoRef}
              className="w-full rounded-xl border-2 border-blue-400"
              style={{ maxHeight: '300px', objectFit: 'cover' }}
              autoPlay
              playsInline
              muted
            />
            <button
              onClick={stopScanner}
              className="w-full mt-3 py-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
            >
              ✕ Batal Scan
            </button>
          </div>

          {!isScanning && !barang && !isLoading && (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">📷</div>
              <p className="text-gray-500 dark:text-gray-400 text-sm mb-2">
                Scan QR code yang tertempel pada barang
              </p>
              <p className="text-gray-400 dark:text-gray-500 text-xs mb-6">
                Browser akan meminta izin akses kamera
              </p>
              <button
                onClick={startScanner}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors"
              >
                📷 Mulai Scan
              </button>
            </div>
          )}

          {isLoading && (
            <div className="text-center py-8">
              <div className="text-4xl mb-3 animate-spin">⏳</div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Mencari data barang...</p>
            </div>
          )}

          {!isScanning && barang && !isLoading && (
            <div className="text-center py-6">
              <div className="text-4xl mb-3">✅</div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                Barang berhasil ditemukan!
              </p>
              <button
                onClick={() => {
                  setBarang(null);
                  setError('');
                  setSuccessMsg('');
                }}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
              >
                🔄 Scan Barang Lain
              </button>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/30 rounded-xl border border-red-200 dark:border-red-800">
              <p className="text-sm text-red-600 dark:text-red-400 font-medium">❌ {error}</p>
              <button
                onClick={() => { setError(''); }}
                className="mt-2 px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs transition-colors"
              >
                Coba Lagi
              </button>
            </div>
          )}
        </div>

        {/* Detail Barang */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-6">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-4">📦 Detail Barang</h2>

          {!barang && !isLoading && (
            <div className="text-center py-10">
              <div className="text-5xl mb-4">🔍</div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">
                Belum ada barang di-scan
              </p>
              <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">
                Scan QR code untuk melihat detail barang
              </p>
            </div>
          )}

          {isLoading && (
            <div className="space-y-3 animate-pulse">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded"/>
              ))}
            </div>
          )}

          {barang && !isLoading && (() => {
            const status = getStatusBadge();
            return (
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white">{barang.nama}</h3>
                    <p className="text-xs text-gray-500 font-mono mt-0.5">{barang.sku}</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ml-2 flex-shrink-0 ${status.cls}`}>
                    {status.label}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3">
                  {[
                    { label: 'Kategori', value: barang.kategori?.nama ?? '-' },
                    { label: 'Satuan', value: barang.satuan },
                    { label: 'Stok', value: `${barang.stok} ${barang.satuan}` },
                    { label: 'Min Stok', value: `${barang.min_stok} ${barang.satuan}` },
                  ].map(item => (
                    <div key={item.label} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2.5">
                      <p className="text-xs text-gray-500 dark:text-gray-400">{item.label}</p>
                      <p className="text-sm font-medium text-gray-800 dark:text-white mt-0.5">{item.value}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 mb-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Kondisi Barang</p>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getKondisiBadge(barang.kondisi)}`}>
                      {barang.kondisi === 'rusak_ringan' ? 'Rusak Ringan'
                       : barang.kondisi === 'rusak_berat' ? 'Rusak Berat'
                       : barang.kondisi === 'hilang' ? 'Hilang' : 'Baik'}
                    </span>
                  </div>
                </div>

                {barang.deskripsi && (
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 mb-3">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Deskripsi</p>
                    <p className="text-sm text-gray-800 dark:text-white mt-0.5">{barang.deskripsi}</p>
                  </div>
                )}

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-2">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                    📋 Laporkan untuk barang ini:
                  </p>
                  <button
                    onClick={() => { setFormJumlah({ jumlah_baru: '', catatan: '' }); setShowModalJumlah(true); }}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    📝 Laporkan Perubahan Jumlah
                  </button>
                  <button
                    onClick={() => { setFormKondisi({ kondisi: barang.kondisi ?? 'baik', catatan: '' }); setShowModalKondisi(true); }}
                    className="w-full py-2.5 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    🔧 Update Kondisi Barang
                  </button>
                  <p className="text-xs text-gray-400 dark:text-gray-500 text-center">
                    ⏳ Laporan akan dikonfirmasi Admin KPA
                  </p>
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Modal Kondisi */}
      {showModalKondisi && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-bold text-gray-800 dark:text-white">🔧 Update Kondisi</h2>
              <button onClick={() => setShowModalKondisi(false)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">✕</button>
            </div>
            <form onSubmit={handleSubmitKondisi} className="p-6 space-y-4">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                <p className="text-sm font-medium text-blue-700 dark:text-blue-300">📦 {barang?.nama}</p>
                <p className="text-xs text-blue-500 font-mono">{barang?.sku}</p>
                <p className="text-xs text-blue-500 mt-1">Kondisi saat ini: <strong>{barang?.kondisi ?? 'baik'}</strong></p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Kondisi Baru *</label>
                <select value={formKondisi.kondisi} onChange={(e) => setFormKondisi({ ...formKondisi, kondisi: e.target.value })} className={inputCls}>
                  <option value="baik">✅ Baik</option>
                  <option value="rusak_ringan">⚠️ Rusak Ringan</option>
                  <option value="rusak_berat">❌ Rusak Berat</option>
                  <option value="hilang">🚫 Hilang</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Catatan *</label>
                <textarea placeholder="Jelaskan kondisi barang..." value={formKondisi.catatan} onChange={(e) => setFormKondisi({ ...formKondisi, catatan: e.target.value })} rows={3} className={inputCls}/>
              </div>
              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
                <p className="text-xs text-yellow-700 dark:text-yellow-400">⏳ Menunggu konfirmasi Admin KPA sebelum kondisi diperbarui.</p>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowModalKondisi(false)} className="flex-1 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Batal</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 py-2 rounded-lg bg-yellow-500 hover:bg-yellow-600 disabled:bg-yellow-300 text-white text-sm font-medium transition-colors">
                  {isSubmitting ? 'Mengirim...' : '🔧 Kirim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Jumlah */}
      {showModalJumlah && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-bold text-gray-800 dark:text-white">📝 Laporan Perubahan Jumlah</h2>
              <button onClick={() => setShowModalJumlah(false)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">✕</button>
            </div>
            <form onSubmit={handleSubmitJumlah} className="p-6 space-y-4">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                <p className="text-sm font-medium text-blue-700 dark:text-blue-300">📦 {barang?.nama}</p>
                <p className="text-xs text-blue-500 font-mono">{barang?.sku}</p>
                <p className="text-xs text-blue-500 mt-1">Stok sistem: <strong>{barang?.stok} {barang?.satuan}</strong></p>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Jumlah Fisik Sebenarnya *</label>
                <input type="number" min="0" placeholder={`Stok sistem: ${barang?.stok}`} value={formJumlah.jumlah_baru} onChange={(e) => setFormJumlah({ ...formJumlah, jumlah_baru: e.target.value })} className={inputCls}/>
                {formJumlah.jumlah_baru !== '' && (
                  <p className={`text-xs mt-1 font-medium ${parseInt(formJumlah.jumlah_baru) < barang.stok ? 'text-red-500' : parseInt(formJumlah.jumlah_baru) > barang.stok ? 'text-green-500' : 'text-gray-500'}`}>
                    {parseInt(formJumlah.jumlah_baru) < barang.stok ? `⬇️ Berkurang ${barang.stok - parseInt(formJumlah.jumlah_baru)} ${barang.satuan}` : parseInt(formJumlah.jumlah_baru) > barang.stok ? `⬆️ Bertambah ${parseInt(formJumlah.jumlah_baru) - barang.stok} ${barang.satuan}` : '✅ Sama dengan stok sistem'}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Catatan / Alasan *</label>
                <textarea placeholder="Jelaskan mengapa jumlah berbeda..." value={formJumlah.catatan} onChange={(e) => setFormJumlah({ ...formJumlah, catatan: e.target.value })} rows={3} className={inputCls}/>
              </div>
              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
                <p className="text-xs text-yellow-700 dark:text-yellow-400">⏳ Stok sistem belum berubah sampai dikonfirmasi Admin KPA.</p>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowModalJumlah(false)} className="flex-1 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Batal</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium transition-colors">
                  {isSubmitting ? 'Mengirim...' : '📝 Kirim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </DashboardLayout>
  );
}