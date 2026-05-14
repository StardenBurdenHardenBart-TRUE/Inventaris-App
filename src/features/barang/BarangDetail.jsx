import { QRCodeSVG } from 'qrcode.react';
import { useRef } from 'react';

export function BarangDetail({ barang, onClose, onEdit }) {
  const qrRef = useRef();

  const handlePrintQR = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <body style="display:flex;flex-direction:column;align-items:center;padding:20px;font-family:sans-serif;">
          <h2>${barang.nama}</h2>
          <p>SKU: ${barang.sku}</p>
          ${qrRef.current?.innerHTML ?? ''}
          <p style="margin-top:10px;font-size:12px;">${barang.qr_code}</p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const getStatus = () => {
    if (barang.stok === 0) return { label: 'Habis', cls: 'bg-red-100 text-red-600' };
    if (barang.stok < barang.min_stok) return { label: 'Stok Rendah', cls: 'bg-yellow-100 text-yellow-600' };
    return { label: 'Tersedia', cls: 'bg-green-100 text-green-600' };
  };

  const status = getStatus();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">👁️ Detail Barang</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500">✕</button>
        </div>

        <div className="p-6">

          {/* Info */}
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">{barang.nama}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">{barang.sku}</p>
            </div>
            <span className={`text-xs font-medium px-3 py-1 rounded-full ${status.cls}`}>
              {status.label}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            {[
              { label: 'Kategori', value: barang.kategori?.nama ?? '-' },
              { label: 'Satuan', value: barang.satuan },
              { label: 'Harga', value: `Rp ${barang.harga?.toLocaleString('id-ID')}` },
              { label: 'Stok', value: `${barang.stok} ${barang.satuan}` },
              { label: 'Min Stok', value: `${barang.min_stok} ${barang.satuan}` },
              { label: 'Kekurangan', value: barang.stok < barang.min_stok ? `${barang.min_stok - barang.stok} ${barang.satuan}` : '-' },
            ].map(item => (
              <div key={item.label} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                <p className="text-xs text-gray-500 dark:text-gray-400">{item.label}</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white mt-0.5">{item.value}</p>
              </div>
            ))}
          </div>

          {barang.deskripsi && (
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 mb-4">
              <p className="text-xs text-gray-500 dark:text-gray-400">Deskripsi</p>
              <p className="text-sm text-gray-800 dark:text-white mt-0.5">{barang.deskripsi}</p>
            </div>
          )}

          {/* QR Code */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4 text-center">
              QR Code Barang
            </h4>
            <div className="flex flex-col items-center gap-3">
              <div ref={qrRef} className="p-4 bg-white rounded-xl border border-gray-200">
                {barang.qr_code ? (
                  <QRCodeSVG value={barang.qr_code} size={160} level="H" includeMargin={true} />
                ) : (
                  <div className="w-40 h-40 flex items-center justify-center text-gray-400 text-sm">
                    QR belum dibuat
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-400 font-mono text-center break-all px-4">
                {barang.qr_code ?? '-'}
              </p>
              {barang.qr_code && (
                <button
                  onClick={handlePrintQR}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm transition-colors"
                >
                  🖨️ Print QR
                </button>
              )}
            </div>
          </div>

          {/* Tombol */}
          <div className="flex gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >Tutup</button>
                {onEdit && (
                <button
                    onClick={() => onEdit(barang)}
                    className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
                >✏️ Edit Barang</button>
                )}
          </div>

        </div>
      </div>
    </div>
  );
}