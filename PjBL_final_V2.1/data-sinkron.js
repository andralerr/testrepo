window.GoWashData = (function () {
  const KUNCI_LAYANAN = 'gowash_layanan_v3';
  const KUNCI_PESANAN = 'gowash_pesanan_v3';
  const KUNCI_MESIN = 'gowash_mesin_v3';
  const KUNCI_KURIR = 'gowash_kurir_v3';
  const KUNCI_PESANAN_AKTIF = 'gowash_pesanan_aktif_v3';

  const DAFTAR_STATUS = [
    'Menunggu Konfirmasi',
    'Penjemputan',
    'Sedang Dicuci',
    'Sedang Disetrika',
    'Siap Diantar',
    'Selesai'
  ];

  const LAYANAN_BAKU = [
    {
      id: 'cuci-kering-lipat',
      nama: 'Cuci Kering Lipat',
      kategori: 'Cuci Kiloan',
      minimal: 'Min. 3 kg',
      satuan: 'kg',
      harga: 10000,
      reguler: 6000,
      sehari: 8000,
      cepat: 10000,
      kilat: 14000,
      populer: false,
      aktif: true,
      ikon: 'icon-baju-biru.svg'
    },
    {
      id: 'cuci-kering-setrika',
      nama: 'Cuci Kering Setrika',
      kategori: 'Cuci Kiloan',
      minimal: 'Min. 3 kg',
      satuan: 'kg',
      harga: 12000,
      reguler: 8000,
      sehari: 10000,
      cepat: 12000,
      kilat: 16000,
      populer: true,
      aktif: true,
      ikon: 'icon-baju-biru.svg'
    },
    {
      id: 'setrika-kiloan',
      nama: 'Setrika Kiloan',
      kategori: 'Cuci Kiloan',
      minimal: 'Min. 3 kg',
      satuan: 'kg',
      harga: 9000,
      reguler: 5000,
      sehari: 7000,
      cepat: 9000,
      kilat: 12000,
      populer: false,
      aktif: true,
      ikon: 'icon-setrika-biru.svg'
    },
    {
      id: 'kemeja-batik',
      nama: 'Kemeja / Batik',
      kategori: 'Satuan & Dry Clean',
      minimal: 'Min. 1 pcs',
      satuan: 'pcs',
      harga: 4000,
      reguler: 4000,
      sehari: 6000,
      cepat: 8000,
      kilat: 10000,
      populer: false,
      aktif: true,
      ikon: 'icon-baju-biru.svg'
    },
    {
      id: 'jas-blazer-jaket',
      nama: 'Jas / Blazer / Jaket',
      kategori: 'Satuan & Dry Clean',
      minimal: 'Min. 1 pcs',
      satuan: 'pcs',
      harga: 5000,
      reguler: 5000,
      sehari: 8000,
      cepat: 12000,
      kilat: 15000,
      populer: true,
      aktif: true,
      ikon: 'icon-baju-biru.svg'
    },
    {
      id: 'gaun-busana-muslim',
      nama: 'Gaun / Busana Muslim',
      kategori: 'Satuan & Dry Clean',
      minimal: 'Min. 1 pcs',
      satuan: 'pcs',
      harga: 5000,
      reguler: 5000,
      sehari: 7500,
      cepat: 10000,
      kilat: 14000,
      populer: false,
      aktif: true,
      ikon: 'icon-baju-biru.svg'
    },
    {
      id: 'selimut-tebal-tunggal',
      nama: 'Bed Cover Single',
      kategori: 'Bed Cover & Seprai',
      minimal: 'Min. 1 pcs',
      satuan: 'pcs',
      harga: 30000,
      reguler: 30000,
      sehari: 38000,
      cepat: 45000,
      kilat: 55000,
      populer: false,
      aktif: true,
      ikon: 'icon-kasur-biru.svg'
    },
    {
      id: 'selimut-tebal-besar',
      nama: 'Bed Cover King',
      kategori: 'Bed Cover & Seprai',
      minimal: 'Min. 1 pcs',
      satuan: 'pcs',
      harga: 45000,
      reguler: 35000,
      sehari: 45000,
      cepat: 55000,
      kilat: 70000,
      populer: true,
      aktif: true,
      ikon: 'icon-kasur-biru.svg'
    },
    {
      id: 'seprai-selimut',
      nama: 'Seprai & Selimut',
      kategori: 'Bed Cover & Seprai',
      minimal: 'Min. 1 pcs',
      satuan: 'pcs',
      harga: 25000,
      reguler: 20000,
      sehari: 25000,
      cepat: 32000,
      kilat: 40000,
      populer: false,
      aktif: true,
      ikon: 'icon-kasur-biru.svg'
    },
    {
      id: 'sepatu-kanvas-nilon',
      nama: 'Sepatu Kanvas / Nilon',
      kategori: 'Sepatu & Tas',
      minimal: 'Min. 1 psg',
      satuan: 'psg',
      harga: 45000,
      reguler: 45000,
      sehari: 45000,
      cepat: 45000,
      kilat: 45000,
      populer: false,
      aktif: true,
      ikon: 'icon-baju-biru.svg'
    },
    {
      id: 'sepatu-kulit-suede',
      nama: 'Sepatu Kulit & Suede',
      kategori: 'Sepatu & Tas',
      minimal: 'Min. 1 psg',
      satuan: 'psg',
      harga: 65000,
      reguler: 65000,
      sehari: 65000,
      cepat: 65000,
      kilat: 65000,
      populer: true,
      aktif: true,
      ikon: 'icon-baju-biru.svg'
    },
    {
      id: 'tas-kain',
      nama: 'Tas Kain (Kecil / Besar)',
      kategori: 'Sepatu & Tas',
      minimal: 'Min. 1 pcs',
      satuan: 'pcs',
      harga: 55000,
      reguler: 55000,
      sehari: 55000,
      cepat: 55000,
      kilat: 55000,
      populer: false,
      aktif: true,
      ikon: 'icon-baju-biru.svg'
    }
  ];

  const PESANAN_BAKU = [
    {
      kode: '#GW-202604',
      waktu: 'Hari ini, 10.15 WIB',
      cabang: 'Go Wash Malang - Merjosari',
      pelanggan: 'Nadia Pratama',
      whatsapp: '0812-3456-7890',
      alamat: 'Jl. Soekarno Hatta No. 12, Malang',
      jadwal: 'Hari Ini, 10.00 - 11.00 WIB',
      kecepatan: 'Kilat 3 Jam',
      layanan: [
        { nama: 'Cuci Kering Setrika', jumlah: 4, satuan: 'kg', harga: 12000 }
      ],
      estimasiBerat: 4,
      pakaian: [
        { jenis: 'Kaos', jumlah: 6 },
        { jenis: 'Kemeja', jumlah: 3 },
        { jenis: 'Celana', jumlah: 3 }
      ],
      totalPakaian: 12,
      opsiKhusus: ['Pewangi Pilihan', 'Pisahkan Warna'],
      metodePembayaran: 'QRIS Nontunai (Uang Muka 20%)',
      totalHarga: 48000,
      uangMuka: 9600,
      statusPembayaran: 'Uang Muka Lunas',
      status: 'Sedang Dicuci',
      mesin: 'Mesin Cuci #01',
      kurir: 'Rizky Aditya'
    },
    {
      kode: '#GW-202605',
      waktu: 'Hari ini, 10.28 WIB',
      cabang: 'Go Wash Malang - Merjosari',
      pelanggan: 'Siti Aminah',
      whatsapp: '0813-9821-4402',
      alamat: 'Jl. Ijen Nirwana Blok B4, Malang',
      jadwal: 'Hari Ini, 10.00 - 11.00 WIB',
      kecepatan: 'Cepat 6 Jam',
      layanan: [
        { nama: 'Cuci Kering Lipat', jumlah: 5, satuan: 'kg', harga: 10000 }
      ],
      estimasiBerat: 5,
      pakaian: [
        { jenis: 'Kaos', jumlah: 8 },
        { jenis: 'Celana', jumlah: 5 },
        { jenis: 'Handuk', jumlah: 2 }
      ],
      totalPakaian: 15,
      opsiKhusus: ['Pisahkan Warna'],
      metodePembayaran: 'QRIS Nontunai (Uang Muka 20%)',
      totalHarga: 50000,
      uangMuka: 10000,
      statusPembayaran: 'Uang Muka Lunas',
      status: 'Sedang Dicuci',
      mesin: 'Mesin Cuci #02',
      kurir: 'Dimas Pratama'
    },
    {
      kode: '#GW-202607',
      waktu: 'Hari ini, 10.42 WIB',
      cabang: 'Go Wash Malang - Merjosari',
      pelanggan: 'Budi Santoso',
      whatsapp: '0857-2210-9914',
      alamat: 'Jl. Veteran Dalam No. 8, Malang',
      jadwal: 'Hari Ini, 13.00 - 14.00 WIB',
      kecepatan: 'Kilat 3 Jam',
      layanan: [
        { nama: 'Cuci Kering Setrika', jumlah: 3.5, satuan: 'kg', harga: 12000 },
        { nama: 'Jas / Blazer / Jaket', jumlah: 2, satuan: 'pcs', harga: 5000 }
      ],
      estimasiBerat: 3.5,
      pakaian: [
        { jenis: 'Kemeja', jumlah: 5 },
        { jenis: 'Jaket', jumlah: 2 },
        { jenis: 'Celana', jumlah: 3 }
      ],
      totalPakaian: 10,
      opsiKhusus: ['Pewangi Pilihan'],
      metodePembayaran: 'Transfer Bank (Uang Muka 20%)',
      totalHarga: 52000,
      uangMuka: 10400,
      statusPembayaran: 'Uang Muka Lunas',
      status: 'Menunggu Konfirmasi',
      mesin: '-',
      kurir: 'Rizky Aditya'
    },
    {
      kode: '#GW-202602',
      waktu: 'Hari ini, 09.10 WIB',
      cabang: 'Go Wash Malang - Merjosari',
      pelanggan: 'Andi Pratama',
      whatsapp: '0819-4501-3328',
      alamat: 'Perum Sawojajar Blok D9, Malang',
      jadwal: 'Hari Ini, 09.00 - 10.00 WIB',
      kecepatan: 'Reguler 3 Hari',
      layanan: [
        { nama: 'Bed Cover King', jumlah: 1, satuan: 'pcs', harga: 45000 }
      ],
      estimasiBerat: 2.5,
      pakaian: [
        { jenis: 'Bed Cover', jumlah: 1 }
      ],
      totalPakaian: 1,
      opsiKhusus: ['Kemasan Vakum Rapi'],
      metodePembayaran: 'QRIS Nontunai (Lunas)',
      totalHarga: 45000,
      uangMuka: 45000,
      statusPembayaran: 'Lunas',
      status: 'Sedang Disetrika',
      mesin: '-',
      kurir: 'Fajar Hidayat'
    },
    {
      kode: '#GW-202599',
      waktu: 'Hari ini, 08.05 WIB',
      cabang: 'Go Wash Malang - Merjosari',
      pelanggan: 'Clara Wijaya',
      whatsapp: '0812-8845-1102',
      alamat: 'Jl. Bandung No. 21, Malang',
      jadwal: 'Hari Ini, 08.00 - 09.00 WIB',
      kecepatan: 'Cepat 6 Jam',
      layanan: [
        { nama: 'Setrika Kiloan', jumlah: 6, satuan: 'kg', harga: 9000 }
      ],
      estimasiBerat: 6,
      pakaian: [
        { jenis: 'Kemeja', jumlah: 10 },
        { jenis: 'Celana', jumlah: 8 }
      ],
      totalPakaian: 18,
      opsiKhusus: ['Gantungan Kemeja Kerja'],
      metodePembayaran: 'QRIS Nontunai (Lunas)',
      totalHarga: 54000,
      uangMuka: 54000,
      statusPembayaran: 'Lunas',
      status: 'Selesai',
      mesin: '-',
      kurir: 'Fajar Hidayat'
    }
  ];

  const MESIN_BAKU = [
    { id: 'mesin-01', nama: 'Mesin Cuci #01', jenis: 'Mesin Cuci', kapasitas: '10 kg', status: 'Aktif', kodePesanan: '#GW-202604', pelanggan: 'Nadia Pratama', sisaMenit: 25, progres: 62 },
    { id: 'mesin-02', nama: 'Mesin Cuci #02', jenis: 'Mesin Cuci', kapasitas: '10 kg', status: 'Aktif', kodePesanan: '#GW-202605', pelanggan: 'Siti Aminah', sisaMenit: 40, progres: 35 },
    { id: 'mesin-03', nama: 'Mesin Cuci #03', jenis: 'Mesin Cuci', kapasitas: '15 kg', status: 'Kosong & Steril', kodePesanan: '', pelanggan: '', sisaMenit: 0, progres: 0 },
    { id: 'mesin-04', nama: 'Mesin Cuci #04', jenis: 'Mesin Cuci', kapasitas: '10 kg', status: 'Aktif', kodePesanan: '#GW-202606', pelanggan: 'Rina Kusuma', sisaMenit: 12, progres: 82 },
    { id: 'mesin-05', nama: 'Mesin Cuci #05', jenis: 'Mesin Cuci', kapasitas: '15 kg', status: 'Kosong & Steril', kodePesanan: '', pelanggan: '', sisaMenit: 0, progres: 0 },
    { id: 'mesin-06', nama: 'Mesin Cuci #06', jenis: 'Mesin Cuci', kapasitas: '12 kg', status: 'Kosong & Steril', kodePesanan: '', pelanggan: '', sisaMenit: 0, progres: 0 }
  ];

  const KURIR_BAKU = [
    { id: 'kurir-01', nama: 'Rizky Aditya (Kurir #01)', whatsapp: '0812-1100-4821', kendaraan: 'Motor Boks', plat: 'N 4821 AB', status: 'Siaga', keterangan: 'Siap menjemput maksimal 30 menit' },
    { id: 'kurir-02', nama: 'Dimas Pratama (Kurir #02)', whatsapp: '0813-2200-3190', kendaraan: 'Motor Boks', plat: 'N 3190 CD', status: 'Menjemput', keterangan: 'Estimasi tiba di cabang 10 menit' },
    { id: 'kurir-03', nama: 'Fajar Hidayat (Kurir #03)', whatsapp: '0856-3300-1109', kendaraan: 'Mobil Boks', plat: 'N 1109 EF', status: 'Mengantar', keterangan: 'Menuju Sawojajar Blok D9' }
  ];

  function baca(kunci, baku) {
    try {
      const mentah = localStorage.getItem(kunci);
      if (mentah) {
        const parsed = JSON.parse(mentah);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    const salinan = JSON.parse(JSON.stringify(baku));
    localStorage.setItem(kunci, JSON.stringify(salinan));
    return salinan;
  }

  function simpan(kunci, data) {
    localStorage.setItem(kunci, JSON.stringify(data));
  }

  function formatRupiah(angka) {
    return 'Rp ' + Math.round(Number(angka) || 0).toLocaleString('id-ID');
  }

  return {
    DAFTAR_STATUS: DAFTAR_STATUS,
    formatRupiah: formatRupiah,
    getLayanan: function () { return baca(KUNCI_LAYANAN, LAYANAN_BAKU); },
    simpanLayanan: function (data) { simpan(KUNCI_LAYANAN, data); },
    getPesanan: function () { return baca(KUNCI_PESANAN, PESANAN_BAKU); },
    simpanPesanan: function (data) { simpan(KUNCI_PESANAN, data); },
    tambahPesanan: function (pesananBaru) {
      const daftar = baca(KUNCI_PESANAN, PESANAN_BAKU);
      daftar.unshift(pesananBaru);
      simpan(KUNCI_PESANAN, daftar);
      localStorage.setItem(KUNCI_PESANAN_AKTIF, pesananBaru.kode);
      return pesananBaru;
    },
    ubahStatusPesanan: function (kode, statusBaru) {
      const daftar = baca(KUNCI_PESANAN, PESANAN_BAKU);
      const target = daftar.find(function (p) { return p.kode === kode; });
      if (target) {
        target.status = statusBaru;
        simpan(KUNCI_PESANAN, daftar);
      }
      return daftar;
    },
    getKodePesananAktif: function () {
      const kode = localStorage.getItem(KUNCI_PESANAN_AKTIF);
      const daftar = baca(KUNCI_PESANAN, PESANAN_BAKU);
      if (kode && daftar.some(function (p) { return p.kode === kode; })) return kode;
      return daftar[0] ? daftar[0].kode : '';
    },
    setKodePesananAktif: function (kode) {
      localStorage.setItem(KUNCI_PESANAN_AKTIF, kode);
    },
    getMesin: function () { return baca(KUNCI_MESIN, MESIN_BAKU); },
    simpanMesin: function (data) { simpan(KUNCI_MESIN, data); },
    getKurir: function () { return baca(KUNCI_KURIR, KURIR_BAKU); },
    simpanKurir: function (data) { simpan(KUNCI_KURIR, data); }
  };
})();
