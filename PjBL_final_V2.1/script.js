document.addEventListener('DOMContentLoaded', function () {
  const Data = window.GoWashData;

  function tampilkanNotifikasi(pesan) {
    let box = document.getElementById('gowash-toast-info');
    if (!box) {
      box = document.createElement('div');
      box.id = 'gowash-toast-info';
      box.setAttribute('role', 'status');
      box.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:9999;max-width:340px;padding:12px 16px;border-radius:12px;background:#0F172A;color:#FFFFFF;font-size:13px;font-weight:500;line-height:1.45;box-shadow:0 8px 24px rgba(15,23,42,0.18);transition:opacity 0.2s ease;';
      document.body.appendChild(box);
    }
    box.textContent = pesan;
    box.style.opacity = '1';
    box.style.display = 'block';
    clearTimeout(window.__gwToastTimer);
    window.__gwToastTimer = setTimeout(function () {
      box.style.opacity = '0';
      setTimeout(function () { box.style.display = 'none'; }, 200);
    }, 2600);
  }
  const KUNCI_KERANJANG = 'gowash_keranjang_v3';
  const KUNCI_PAKAIAN = 'gowash_pakaian_v3';
  const KUNCI_DRAF = 'gowash_draf_pesan_v3';

  // Sinkronisasi harga katalog di halaman tamu & pelanggan dari localStorage
  function sinkronHargaKatalog() {
    if (!Data) return;
    const daftarLayanan = Data.getLayanan();
    document.querySelectorAll('.card-harga[data-layanan-id]').forEach(function (card) {
      const id = card.getAttribute('data-layanan-id');
      const info = daftarLayanan.find(function (item) { return item.id === id; });
      if (!info) return;
      const judul = card.querySelector('h3');
      const angka = card.querySelector('.harga-angka');
      const satuan = card.querySelector('.harga-satuan');
      if (judul) judul.textContent = info.nama;
      if (angka) angka.textContent = Data.formatRupiah(info.harga);
      if (satuan) satuan.textContent = '/' + info.satuan;
      card.style.display = info.aktif ? '' : 'none';
    });
  }

  sinkronHargaKatalog();

  // Tampilkan atau sembunyikan kata sandi di halaman masuk & daftar
  document.querySelectorAll('.ikon-mata').forEach(function (tombol) {
    tombol.addEventListener('click', function () {
      const grup = tombol.closest('.input-sandi-grup');
      if (!grup) return;
      const input = grup.querySelector('input');
      if (!input) return;
      input.type = input.type === 'password' ? 'text' : 'password';
    });
  });

  // State Keranjang Layanan & Rincian Pakaian
  let keranjangItem = JSON.parse(localStorage.getItem(KUNCI_KERANJANG)) || [
    { id: 'cuci-kering-setrika', nama: 'Cuci Kering Setrika', harga: 12000, tipe: 'kg', jumlah: 4.0 }
  ];

  let daftarPakaian = JSON.parse(localStorage.getItem(KUNCI_PAKAIAN)) || [
    { jenis: 'Kaos', jumlah: 5 },
    { jenis: 'Celana', jumlah: 3 }
  ];

  let drafPesan = JSON.parse(localStorage.getItem(KUNCI_DRAF)) || {
    outlet: 'Go Wash Malang - Merjosari',
    estimasiBerat: 4.0,
    nama: 'Nadia Pratama',
    whatsapp: '0812-3456-7890',
    alamat: 'Jl. Soekarno Hatta No. 12, Malang',
    tanggal: 'Hari Ini',
    jam: '10.00 - 11.00 WIB',
    metodePembayaran: 'QRIS Nontunai (Uang Muka 20%)'
  };

  function simpanSemuaState() {
    localStorage.setItem(KUNCI_KERANJANG, JSON.stringify(keranjangItem));
    localStorage.setItem(KUNCI_PAKAIAN, JSON.stringify(daftarPakaian));
    localStorage.setItem(KUNCI_DRAF, JSON.stringify(drafPesan));
  }

  function hitungTotalKg() {
    const kg = keranjangItem
      .filter(function (item) { return item.tipe === 'kg'; })
      .reduce(function (sum, item) { return sum + Number(item.jumlah || 0); }, 0);
    return Number(kg.toFixed(1));
  }

  function hitungTotalPakaian() {
    return daftarPakaian.reduce(function (sum, row) {
      return sum + (parseInt(row.jumlah, 10) || 0);
    }, 0);
  }

  function getSubtotal() {
    return keranjangItem.reduce(function (sum, item) {
      return sum + Math.round(item.harga * item.jumlah);
    }, 0);
  }

  function tambahKeKeranjang(itemBaru) {
    const sudahAda = keranjangItem.find(function (item) { return item.id === itemBaru.id; });
    if (!sudahAda) {
      keranjangItem.push({
        id: itemBaru.id,
        nama: itemBaru.nama,
        harga: itemBaru.harga,
        tipe: itemBaru.tipe,
        jumlah: itemBaru.tipe === 'kg' ? 3.0 : 1
      });
      const totalKg = hitungTotalKg();
      if (totalKg > 0) drafPesan.estimasiBerat = totalKg;
      simpanSemuaState();
      perbaruiSemuaTampilan();
      return true;
    } else {
      tampilkanNotifikasi('Layanan "' + itemBaru.nama + '" sudah ada di daftar pesanan.');
      return false;
    }
  }

  // Render Daftar Layanan Dipilih (dengan tombol Hapus Layanan)
  function renderKeranjangForm() {
    const wadahKeranjang = document.getElementById('wadah-keranjang-beranda');
    if (!wadahKeranjang) return;

    const katalogHref = document.getElementById('harga') ? '#harga' : 'beranda-customer.html#harga';
    let htmlContent =
      '<div class="label-baris">' +
        '<span class="label-form">Daftar Layanan Dipilih</span>' +
        '<a href="' + katalogHref + '" class="link-biru" id="btn-buka-katalog">+ Tambah dari Katalog</a>' +
      '</div>';

    if (keranjangItem.length === 0) {
      htmlContent += '<p class="kotak-kosong-pesan">Belum ada layanan dipilih. Silakan tambah layanan dari katalog terlebih dahulu.</p>';
    } else {
      keranjangItem.forEach(function (item, index) {
        const tampilJumlah = item.tipe === 'kg' ? Number(item.jumlah).toFixed(1) : parseInt(item.jumlah, 10);
        htmlContent +=
          '<div class="keranjang-item" data-index="' + index + '">' +
            '<div class="keranjang-info">' +
              '<div class="keranjang-nama">' + item.nama + '</div>' +
              '<div class="keranjang-harga">Rp ' + item.harga.toLocaleString('id-ID') + ' / ' + item.tipe + '</div>' +
            '</div>' +
            '<div class="keranjang-aksi-kanan">' +
              '<div class="kontrol-jumlah">' +
                '<button type="button" class="tombol-hitung btn-kurang" data-index="' + index + '" aria-label="Kurangi jumlah">' +
                  '<img src="img/icon-kurang-gelap.svg" alt="-" width="14" height="14">' +
                '</button>' +
                '<span class="teks-jumlah">' + tampilJumlah + ' ' + item.tipe + '</span>' +
                '<button type="button" class="tombol-hitung btn-tambah" data-index="' + index + '" aria-label="Tambah jumlah">' +
                  '<img src="img/icon-tambah-gelap.svg" alt="+" width="14" height="14">' +
                '</button>' +
              '</div>' +
              '<button type="button" class="tombol-hapus-baris btn-hapus-layanan" data-index="' + index + '" title="Hapus layanan ini">' +
                '<img src="img/icon-hapus-merah.svg" alt="" width="14" height="14">' +
                '<span>Hapus</span>' +
              '</button>' +
            '</div>' +
          '</div>';
      });
    }

    wadahKeranjang.innerHTML = htmlContent;

    wadahKeranjang.querySelectorAll('.btn-tambah').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = parseInt(this.getAttribute('data-index'), 10);
        const langkah = keranjangItem[idx].tipe === 'kg' ? 0.5 : 1;
        keranjangItem[idx].jumlah = Number((keranjangItem[idx].jumlah + langkah).toFixed(1));
        const totalKg = hitungTotalKg();
        if (totalKg > 0) drafPesan.estimasiBerat = totalKg;
        simpanSemuaState();
        perbaruiSemuaTampilan();
      });
    });

    wadahKeranjang.querySelectorAll('.btn-kurang').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = parseInt(this.getAttribute('data-index'), 10);
        const langkah = keranjangItem[idx].tipe === 'kg' ? 0.5 : 1;
        const batasMin = keranjangItem[idx].tipe === 'kg' ? 0.5 : 1;
        if (keranjangItem[idx].jumlah > batasMin) {
          keranjangItem[idx].jumlah = Number((keranjangItem[idx].jumlah - langkah).toFixed(1));
        } else {
          keranjangItem.splice(idx, 1);
        }
        const totalKg = hitungTotalKg();
        drafPesan.estimasiBerat = totalKg;
        simpanSemuaState();
        perbaruiSemuaTampilan();
      });
    });

    wadahKeranjang.querySelectorAll('.btn-hapus-layanan').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = parseInt(this.getAttribute('data-index'), 10);
        const terhapus = keranjangItem[idx];
        keranjangItem.splice(idx, 1);
        const totalKg = hitungTotalKg();
        drafPesan.estimasiBerat = totalKg;
        simpanSemuaState();
        perbaruiSemuaTampilan();
        tampilkanNotifikasi(terhapus ? ('Layanan "' + terhapus.nama + '" berhasil dihapus dari pesanan.') : 'Layanan berhasil dihapus dari pesanan.');
      });
    });

    const btnTambahKatalog = document.getElementById('btn-buka-katalog');
    if (btnTambahKatalog && document.getElementById('harga')) {
      btnTambahKatalog.addEventListener('click', function (e) {
        e.preventDefault();
        document.getElementById('harga').scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  // Render Input Estimasi Berat & Form Dinamis Jenis Pakaian
  function sinkronEstimasiBeratInput() {
    const inputBerat = document.getElementById('estimasi-berat');
    if (!inputBerat) return;
    if (document.activeElement !== inputBerat) {
      inputBerat.value = drafPesan.estimasiBerat;
    }
  }

  const inputBeratEl = document.getElementById('estimasi-berat');
  if (inputBeratEl) {
    inputBeratEl.value = drafPesan.estimasiBerat;
    inputBeratEl.addEventListener('input', function () {
      const val = parseFloat(this.value);
      drafPesan.estimasiBerat = isNaN(val) || val < 0 ? 0 : Number(val.toFixed(1));
      const itemKiloan = keranjangItem.find(function (item) { return item.tipe === 'kg'; });
      if (itemKiloan && drafPesan.estimasiBerat > 0) {
        itemKiloan.jumlah = drafPesan.estimasiBerat;
      }
      simpanSemuaState();
      renderKeranjangForm();
      renderRingkasanHarga();
    });
  }

  function renderFormPakaian() {
    const wadahPakaian = document.getElementById('daftar-baris-pakaian');
    const infoTotalPcs = document.getElementById('badge-total-pakaian');
    if (!wadahPakaian) return;

    const opsiJenis = ['Kaos', 'Kemeja', 'Celana', 'Jaket', 'Gaun / Rok', 'Pakaian Dalam', 'Handuk', 'Selimut / Seprai', 'Lainnya'];
    let html = '';

    if (daftarPakaian.length === 0) {
      html = '<p class="kotak-kosong-pesan">Belum ada rincian pakaian. Klik "+ Tambah Jenis Pakaian" di bawah.</p>';
    } else {
      daftarPakaian.forEach(function (baris, idx) {
        const opsiHtml = opsiJenis.map(function (nama) {
          const dipilih = baris.jenis === nama ? ' selected' : '';
          return '<option value="' + nama + '"' + dipilih + '>' + nama + '</option>';
        }).join('');

        html +=
          '<div class="baris-pakaian" data-index="' + idx + '">' +
            '<div class="kolom-jenis-pakaian">' +
              '<select class="select-field select-pakaian-jenis" data-index="' + idx + '" aria-label="Jenis pakaian">' +
                opsiHtml +
              '</select>' +
            '</div>' +
            '<div class="kolom-jumlah-pakaian">' +
              '<input type="number" min="1" max="200" class="input-field input-pakaian-jumlah" data-index="' + idx + '" value="' + (baris.jumlah || 1) + '" aria-label="Jumlah potong pakaian">' +
              '<span class="satuan-pcs">pcs</span>' +
            '</div>' +
            '<button type="button" class="tombol-hapus-baris btn-hapus-pakaian" data-index="' + idx + '" aria-label="Hapus baris pakaian">' +
              '<img src="img/icon-hapus-merah.svg" alt="" width="14" height="14">' +
              '<span>Hapus</span>' +
            '</button>' +
          '</div>';
      });
    }

    wadahPakaian.innerHTML = html;

    if (infoTotalPcs) {
      infoTotalPcs.textContent = 'Total: ' + hitungTotalPakaian() + ' pcs';
    }

    wadahPakaian.querySelectorAll('.select-pakaian-jenis').forEach(function (sel) {
      sel.addEventListener('change', function () {
        const idx = parseInt(this.getAttribute('data-index'), 10);
        daftarPakaian[idx].jenis = this.value;
        simpanSemuaState();
        renderRingkasanHarga();
      });
    });

    wadahPakaian.querySelectorAll('.input-pakaian-jumlah').forEach(function (inp) {
      inp.addEventListener('input', function () {
        const idx = parseInt(this.getAttribute('data-index'), 10);
        const angka = parseInt(this.value, 10);
        daftarPakaian[idx].jumlah = isNaN(angka) || angka < 1 ? 1 : angka;
        simpanSemuaState();
        if (infoTotalPcs) infoTotalPcs.textContent = 'Total: ' + hitungTotalPakaian() + ' pcs';
        renderRingkasanHarga();
      });
    });

    wadahPakaian.querySelectorAll('.btn-hapus-pakaian').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = parseInt(this.getAttribute('data-index'), 10);
        daftarPakaian.splice(idx, 1);
        simpanSemuaState();
        perbaruiSemuaTampilan();
        tampilkanNotifikasi('Baris jenis pakaian berhasil dihapus.');
      });
    });
  }

  const btnTambahPakaian = document.getElementById('btn-tambah-pakaian');
  if (btnTambahPakaian) {
    btnTambahPakaian.addEventListener('click', function () {
      const urutanSaran = ['Kaos', 'Kemeja', 'Celana', 'Jaket', 'Handuk', 'Gaun / Rok'];
      const jenisBaru = urutanSaran[daftarPakaian.length % urutanSaran.length];
      daftarPakaian.push({ jenis: jenisBaru, jumlah: 1 });
      simpanSemuaState();
      perbaruiSemuaTampilan();
    });
  }

  // Render Ringkasan Harga (Step 1 & Step 2 & Halaman Pesan)
  function buatHTMLRingkasan() {
    const subtotal = getSubtotal();
    const dp20 = Math.round(subtotal * 0.20);
    const totalPcs = hitungTotalPakaian();
    let rincianHTML = '<h3>Ringkasan Pesanan</h3>';

    if (keranjangItem.length === 0) {
      rincianHTML += '<div class="baris-ringkasan baris-ringkasan-border"><span class="teks-abu">Belum ada layanan dipilih</span><span>Rp 0</span></div>';
    } else {
      keranjangItem.forEach(function (item) {
        const totalItem = Math.round(item.harga * item.jumlah);
        const qtyLabel = item.tipe === 'kg' ? Number(item.jumlah).toFixed(1) : parseInt(item.jumlah, 10);
        rincianHTML +=
          '<div class="baris-ringkasan baris-ringkasan-border">' +
            '<span class="teks-abu">' + item.nama + ' (' + qtyLabel + ' ' + item.tipe + ')</span>' +
            '<span>Rp ' + totalItem.toLocaleString('id-ID') + '</span>' +
          '</div>';
      });
    }

    rincianHTML +=
      '<div class="baris-ringkasan">' +
        '<span class="teks-abu">Estimasi Berat</span>' +
        '<span>' + Number(drafPesan.estimasiBerat || 0).toFixed(1) + ' kg</span>' +
      '</div>' +
      '<div class="baris-ringkasan">' +
        '<span class="teks-abu">Total Jumlah Pakaian</span>' +
        '<strong>' + totalPcs + ' pcs</strong>' +
      '</div>' +
      '<div class="baris-ringkasan">' +
        '<span class="teks-abu">Biaya Penjemputan Kurir</span>' +
        '<span class="teks-gratis">Gratis</span>' +
      '</div>' +
      '<div class="baris-ringkasan">' +
        '<span class="teks-abu teks-dp-label">Uang Muka (20%)</span>' +
        '<span class="teks-dp-nilai">Rp ' + dp20.toLocaleString('id-ID') + '</span>' +
      '</div>' +
      '<div class="baris-total">' +
        '<span class="total-label">Estimasi Total</span>' +
        '<span class="total-angka">Rp ' + subtotal.toLocaleString('id-ID') + '</span>' +
      '</div>';

    return rincianHTML;
  }

  function renderRingkasanHarga() {
    const html = buatHTMLRingkasan();
    const kotakRingkasan = document.querySelector('#wizard-step-1 .kotak-ringkasan, #ringkasan-step-1');
    if (kotakRingkasan) kotakRingkasan.innerHTML = html;

    const ringkasanStep2 = document.getElementById('ringkasan-step-2');
    if (ringkasanStep2) ringkasanStep2.innerHTML = html;
  }

  // Ambil opsi khusus terpilih
  function ambilOpsiKhusus() {
    const hasil = [];
    document.querySelectorAll('.opsi-khusus-grid input[type="checkbox"]:checked').forEach(function (cb) {
      const span = cb.parentElement ? cb.parentElement.querySelector('span') : null;
      if (span) hasil.push(span.textContent.trim());
    });
    return hasil;
  }

  // Ambil nilai form step 1 & step 2 ke drafPesan
  function tarikDataForm() {
    const outletEl = document.getElementById('outlet-pilihan') || document.getElementById('outlet-pesan');
    const namaEl = document.getElementById('nama-pemesan');
    const waEl = document.getElementById('wa-pemesan');
    const alamatEl = document.getElementById('alamat-jemput');
    const tglEl = document.getElementById('tanggal-pickup');
    const jamEl = document.getElementById('jam-pickup');
    const metodeEl = document.getElementById('metode-pembayaran');

    if (outletEl) drafPesan.outlet = outletEl.value;
    if (namaEl && namaEl.value.trim()) drafPesan.nama = namaEl.value.trim();
    if (waEl && waEl.value.trim()) drafPesan.whatsapp = waEl.value.trim();
    if (alamatEl && alamatEl.value.trim()) drafPesan.alamat = alamatEl.value.trim();
    if (tglEl) drafPesan.tanggal = tglEl.value;
    if (jamEl) drafPesan.jam = jamEl.value.split('•')[0].trim();
    if (metodeEl) drafPesan.metodePembayaran = metodeEl.value;
    simpanSemuaState();
  }

  // Isi ulang field jika di halaman terpisah (pesan-alamat.html / pesan-bayar.html)
  function isiFormDariDraf() {
    const outletEl = document.getElementById('outlet-pilihan') || document.getElementById('outlet-pesan');
    const namaEl = document.getElementById('nama-pemesan');
    const waEl = document.getElementById('wa-pemesan');
    const alamatEl = document.getElementById('alamat-jemput');
    const metodeEl = document.getElementById('metode-pembayaran');

    if (outletEl && drafPesan.outlet) {
      for (let i = 0; i < outletEl.options.length; i++) {
        if (outletEl.options[i].value === drafPesan.outlet) outletEl.selectedIndex = i;
      }
    }
    if (namaEl && !namaEl.value) namaEl.value = drafPesan.nama;
    if (waEl && !waEl.value) waEl.value = drafPesan.whatsapp;
    if (alamatEl && !alamatEl.value) alamatEl.value = drafPesan.alamat;
    if (metodeEl && drafPesan.metodePembayaran) {
      for (let i = 0; i < metodeEl.options.length; i++) {
        if (metodeEl.options[i].value === drafPesan.metodePembayaran) metodeEl.selectedIndex = i;
      }
    }
  }

  isiFormDariDraf();

  // Render Step 3 (Pembayaran)
  function renderStep3Pembayaran() {
    tarikDataForm();
    const detailFinal = document.getElementById('detail-pesanan-final');
    const qrisBox = document.getElementById('qris-total-box');
    if (!detailFinal || !qrisBox) return;

    const subtotal = getSubtotal();
    const dp20 = Math.round(subtotal * 0.20);
    const totalPcs = hitungTotalPakaian();
    const layananTeks = keranjangItem.length
      ? keranjangItem.map(function (i) {
          const qty = i.tipe === 'kg' ? Number(i.jumlah).toFixed(1) : parseInt(i.jumlah, 10);
          return i.nama + ' (' + qty + ' ' + i.tipe + ')';
        }).join(', ')
      : '-';

    const pakaianTeks = daftarPakaian.length
      ? daftarPakaian.map(function (p) { return p.jenis + ' (' + p.jumlah + ' pcs)'; }).join(', ') + ' — Total ' + totalPcs + ' pcs'
      : 'Belum diisi (0 pcs)';

    detailFinal.innerHTML =
      '<div class="baris-detail">' +
        '<span class="detail-istilah">Outlet</span>' +
        '<span class="detail-nilai">' + drafPesan.outlet + '</span>' +
      '</div>' +
      '<div class="baris-detail">' +
        '<span class="detail-istilah">Layanan</span>' +
        '<span class="detail-nilai">' + layananTeks + '</span>' +
      '</div>' +
      '<div class="baris-detail">' +
        '<span class="detail-istilah">Estimasi Berat</span>' +
        '<span class="detail-nilai-kecil">' + Number(drafPesan.estimasiBerat || 0).toFixed(1) + ' kg</span>' +
      '</div>' +
      '<div class="baris-detail">' +
        '<span class="detail-istilah">Rincian Pakaian</span>' +
        '<span class="detail-nilai-kecil">' + pakaianTeks + '</span>' +
      '</div>' +
      '<div class="baris-detail">' +
        '<span class="detail-istilah">Alamat Penjemputan</span>' +
        '<span class="detail-nilai-kecil">' + drafPesan.alamat + ' (' + drafPesan.tanggal + ', ' + drafPesan.jam + ')</span>' +
      '</div>' +
      '<div class="baris-detail">' +
        '<span class="detail-istilah">Kontak</span>' +
        '<span class="detail-nilai-kecil">' + drafPesan.nama + ' • ' + drafPesan.whatsapp + '</span>' +
      '</div>' +
      '<div class="baris-detail">' +
        '<span class="detail-istilah">Metode Pembayaran</span>' +
        '<span class="detail-nilai-kecil">' + drafPesan.metodePembayaran + '</span>' +
      '</div>';

    qrisBox.innerHTML =
      '<div class="qris-baris-kecil">' +
        '<span>Estimasi Total Cucian</span>' +
        '<span>Rp ' + subtotal.toLocaleString('id-ID') + '</span>' +
      '</div>' +
      '<div class="qris-baris-kecil">' +
        '<span>Total Pakaian</span>' +
        '<span>' + totalPcs + ' pcs</span>' +
      '</div>' +
      '<div class="qris-baris-utama">' +
        '<span class="total-label">Bayar Uang Muka (20%)</span>' +
        '<span class="total-angka">Rp ' + dp20.toLocaleString('id-ID') + '</span>' +
      '</div>';
  }

  const metodeSelect = document.getElementById('metode-pembayaran');
  if (metodeSelect) {
    metodeSelect.addEventListener('change', function () {
      drafPesan.metodePembayaran = this.value;
      simpanSemuaState();
      renderStep3Pembayaran();
    });
  }

  // Simpan pesanan baru ke localStorage agar langsung tampil di Admin Kelola Pesanan & Status Pelanggan
  function buatDanSimpanPesanan() {
    tarikDataForm();
    if (keranjangItem.length === 0) {
      alert('Pilih minimal satu layanan terlebih dahulu sebelum melanjutkan.');
      return null;
    }

    const subtotal = getSubtotal();
    const dp20 = Math.round(subtotal * 0.20);
    const totalPcs = hitungTotalPakaian();
    const sekarang = new Date();
    const jamStr = String(sekarang.getHours()).padStart(2, '0') + '.' + String(sekarang.getMinutes()).padStart(2, '0');
    const nomorAcak = Math.floor(202610 + Math.random() * 890);

    const pesananBaru = {
      kode: '#GW-' + nomorAcak,
      waktu: 'Hari ini, ' + jamStr + ' WIB',
      cabang: drafPesan.outlet,
      pelanggan: drafPesan.nama,
      whatsapp: drafPesan.whatsapp,
      alamat: drafPesan.alamat,
      jadwal: drafPesan.tanggal + ', ' + drafPesan.jam,
      kecepatan: 'Kilat 3 Jam',
      layanan: keranjangItem.map(function (item) {
        return { nama: item.nama, jumlah: item.jumlah, satuan: item.tipe, harga: item.harga };
      }),
      estimasiBerat: Number(drafPesan.estimasiBerat || 0),
      pakaian: daftarPakaian.map(function (p) {
        return { jenis: p.jenis, jumlah: parseInt(p.jumlah, 10) || 1 };
      }),
      totalPakaian: totalPcs,
      opsiKhusus: ambilOpsiKhusus(),
      metodePembayaran: drafPesan.metodePembayaran,
      totalHarga: subtotal,
      uangMuka: dp20,
      statusPembayaran: drafPesan.metodePembayaran.indexOf('Tunai') !== -1 ? 'Bayar saat Jemput' : 'Uang Muka Lunas',
      status: 'Menunggu Konfirmasi',
      mesin: '-',
      kurir: 'Menunggu Penugasan'
    };

    if (Data) {
      Data.tambahPesanan(pesananBaru);
    }
    localStorage.removeItem(KUNCI_KERANJANG);
    return pesananBaru;
  }

  // Tombol Tambah di Katalog (halaman pelanggan)
  document.querySelectorAll('.card-harga').forEach(function (card) {
    const tombolTambah = card.querySelector('.btn-tambah-katalog');
    if (!tombolTambah) return;

    tombolTambah.addEventListener('click', function (e) {
      e.preventDefault();
      const namaLayanan = card.querySelector('h3').innerText.trim();
      const teksHarga = card.querySelector('.harga-angka').innerText;
      const hargaAngka = parseInt(teksHarga.replace(/[^0-9]/g, ''), 10);
      const satuanTeks = card.querySelector('.harga-satuan').innerText;
      const tipe = satuanTeks.indexOf('kg') !== -1 ? 'kg' : (satuanTeks.indexOf('psg') !== -1 ? 'psg' : 'pcs');
      const idLayanan = card.getAttribute('data-layanan-id') || namaLayanan.toLowerCase().replace(/[^a-z0-9]/g, '-');

      if (tambahKeKeranjang({ id: idLayanan, nama: namaLayanan, harga: hargaAngka, tipe: tipe })) {
        const tujuan = document.getElementById('reservasi') || document.getElementById('cara-pesan');
        if (tujuan) tujuan.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Navigasi Wizard In-Page di beranda-customer.html
  const step1 = document.getElementById('wizard-step-1');
  const step2 = document.getElementById('wizard-step-2');
  const step3 = document.getElementById('wizard-step-3');
  const tab1 = document.getElementById('tab-step-1');
  const tab2 = document.getElementById('tab-step-2');
  const tab3 = document.getElementById('tab-step-3');

  const btnLanjut2 = document.getElementById('btn-lanjut-step-2');
  if (btnLanjut2 && step1 && step2) {
    btnLanjut2.addEventListener('click', function () {
      if (keranjangItem.length === 0) {
        alert('Pilih minimal satu layanan terlebih dahulu sebelum melanjutkan.');
        return;
      }
      tarikDataForm();
      step1.style.display = 'none';
      step2.style.display = 'grid';
      tab1.className = 'step-tab selesai';
      tab1.querySelector('.step-bulat').innerHTML = '<img src="img/icon-centang-hijau.svg" alt="Selesai" width="14" height="14">';
      tab2.className = 'step-tab aktif';
      renderRingkasanHarga();
    });
  }

  const btnKembali1 = document.getElementById('btn-kembali-step-1');
  if (btnKembali1 && step1 && step2) {
    btnKembali1.addEventListener('click', function () {
      step2.style.display = 'none';
      step1.style.display = 'grid';
      tab2.className = 'step-tab';
      tab1.className = 'step-tab aktif';
      tab1.querySelector('.step-bulat').textContent = '1';
    });
  }

  const btnLanjut3 = document.getElementById('btn-lanjut-step-3');
  if (btnLanjut3 && step2 && step3) {
    btnLanjut3.addEventListener('click', function () {
      tarikDataForm();
      step2.style.display = 'none';
      step3.style.display = 'grid';
      tab2.className = 'step-tab selesai';
      tab2.querySelector('.step-bulat').innerHTML = '<img src="img/icon-centang-hijau.svg" alt="Selesai" width="14" height="14">';
      tab3.className = 'step-tab aktif';
      renderStep3Pembayaran();
    });
  }

  const btnKembali2 = document.getElementById('btn-kembali-step-2');
  if (btnKembali2 && step2 && step3) {
    btnKembali2.addEventListener('click', function () {
      step3.style.display = 'none';
      step2.style.display = 'grid';
      tab3.className = 'step-tab';
      tab2.className = 'step-tab aktif';
      tab2.querySelector('.step-bulat').textContent = '2';
    });
  }

  const btnKonfirmasi = document.getElementById('btn-konfirmasi-selesai');
  if (btnKonfirmasi) {
    btnKonfirmasi.addEventListener('click', function (e) {
      e.preventDefault();
      const hasil = buatDanSimpanPesanan();
      if (!hasil) return;
      alert('Pesanan ' + hasil.kode + ' berhasil dibuat dengan status Menunggu Konfirmasi. Anda akan diarahkan ke halaman Cek Status.');
      window.location.href = 'status.html';
    });
  }

  // Halaman terpisah pesan.html & pesan-alamat.html: simpan draf saat submit
  const formStep1Terpisah = document.getElementById('form-pesan-step1');
  if (formStep1Terpisah) {
    formStep1Terpisah.addEventListener('submit', function (e) {
      if (keranjangItem.length === 0) {
        e.preventDefault();
        alert('Pilih minimal satu layanan terlebih dahulu sebelum melanjutkan.');
        return;
      }
      tarikDataForm();
    });
  }

  const formStep2Terpisah = document.getElementById('form-pesan-step2');
  if (formStep2Terpisah) {
    formStep2Terpisah.addEventListener('submit', function () {
      tarikDataForm();
    });
  }

  // Render Pelacak Status 6 Tahap Tersinkronisasi (status.html & beranda-customer.html)
  function renderStatusPelanggan() {
    const wadahLacak = document.getElementById('kartu-lacak-aktif');
    const wadahRiwayat = document.getElementById('daftar-riwayat-dinamis');
    if (!wadahLacak || !Data) return;

    const semuaPesanan = Data.getPesanan();
    const kodeAktif = Data.getKodePesananAktif();
    const aktif = semuaPesanan.find(function (p) { return p.kode === kodeAktif; }) || semuaPesanan[0];
    if (!aktif) return;

    const tahapan = Data.DAFTAR_STATUS;
    const indeksAktif = Math.max(0, tahapan.indexOf(aktif.status));

    const ikonTahap = [
      'icon-dokumen-biru.svg',
      'icon-truk-abu.svg',
      'icon-mesin-abu.svg',
      'icon-setrika-abu.svg',
      'icon-truk-abu.svg',
      'icon-cek-hijau.svg'
    ];

    const gridTahapHTML = tahapan.map(function (namaTahap, idx) {
      let kelas = 'progres-menunggu';
      let ikon = ikonTahap[idx];
      let ket = 'Menunggu';

      if (idx < indeksAktif || (indeksAktif === tahapan.length - 1 && idx === indeksAktif)) {
        kelas = 'progres-selesai';
        ikon = 'icon-cek-hijau.svg';
        ket = 'Selesai';
      } else if (idx === indeksAktif) {
        kelas = 'progres-aktif';
        ikon = 'icon-mesin-putih.svg';
        ket = 'Sedang Berjalan';
      }

      return (
        '<div class="progres-kotak ' + kelas + '">' +
          '<img src="img/' + ikon + '" alt="" width="18" height="18">' +
          '<div class="progres-judul">' + namaTahap + '</div>' +
          '<div class="progres-waktu">' + ket + '</div>' +
        '</div>'
      );
    }).join('');

    const ringkasLayanan = (aktif.layanan || [])
      .map(function (l) { return l.nama + ' (' + l.jumlah + ' ' + l.satuan + ')'; })
      .join(', ');

    const ringkasPakaian = (aktif.pakaian || [])
      .map(function (p) { return p.jenis + ' ' + p.jumlah + ' pcs'; })
      .join(', ');

    wadahLacak.innerHTML =
      '<div class="lacak-header">' +
        '<div class="lacak-id-grup">' +
          '<span class="kode-pesanan badge-kode">' + aktif.kode + '</span>' +
          '<span class="nama-pelanggan">' + aktif.pelanggan + '</span>' +
        '</div>' +
        '<span class="badge-kecil badge-biru-muda">' + aktif.status + '</span>' +
      '</div>' +
      '<div class="lacak-info-rinci">' +
        '<span><strong>Layanan:</strong> ' + ringkasLayanan + '</span>' +
        '<span><strong>Berat &amp; Pakaian:</strong> ' + Number(aktif.estimasiBerat || 0).toFixed(1) + ' kg &bull; ' + (aktif.totalPakaian || 0) + ' pcs (' + (ringkasPakaian || '-') + ')</span>' +
        '<span><strong>Pembayaran:</strong> ' + aktif.metodePembayaran + ' &bull; ' + Data.formatRupiah(aktif.totalHarga) + '</span>' +
      '</div>' +
      '<div class="progres-grid progres-grid-6">' + gridTahapHTML + '</div>' +
      '<div class="lacak-footer">' +
        '<span>Cabang: ' + aktif.cabang + '</span>' +
        '<span>Kurir: ' + (aktif.kurir || 'Sedang Ditugaskan') + ' &bull; Notifikasi WhatsApp aktif</span>' +
      '</div>';

    if (wadahRiwayat) {
      wadahRiwayat.innerHTML = semuaPesanan.slice(0, 5).map(function (p) {
        const badgeKelas = p.status === 'Selesai' ? 'badge-hijau' : 'badge-biru-muda';
        const dipilih = p.kode === aktif.kode ? ' item-riwayat-aktif' : '';
        const layananPertama = p.layanan && p.layanan[0] ? p.layanan[0].nama + ' · ' + p.layanan[0].jumlah + ' ' + p.layanan[0].satuan : '-';
        return (
          '<button type="button" class="item-riwayat item-riwayat-tombol' + dipilih + '" data-kode="' + p.kode + '">' +
            '<div class="item-riwayat-kiri">' +
              '<div class="kode-pesanan">' + p.kode + '</div>' +
              '<div class="harga-catatan">' + layananPertama + ' &bull; ' + (p.totalPakaian || 0) + ' pcs</div>' +
            '</div>' +
            '<div class="item-riwayat-kanan">' +
              '<span class="nominal-riwayat">' + Data.formatRupiah(p.totalHarga) + '</span>' +
              '<span class="badge-kecil ' + badgeKelas + '">' + p.status + '</span>' +
            '</div>' +
          '</button>'
        );
      }).join('');

      wadahRiwayat.querySelectorAll('.item-riwayat-tombol').forEach(function (btn) {
        btn.addEventListener('click', function () {
          Data.setKodePesananAktif(this.getAttribute('data-kode'));
          renderStatusPelanggan();
        });
      });
    }
  }

  function perbaruiSemuaTampilan() {
    renderKeranjangForm();
    sinkronEstimasiBeratInput();
    renderFormPakaian();
    renderRingkasanHarga();
    renderStep3Pembayaran();
    renderStatusPelanggan();
  }

  perbaruiSemuaTampilan();
});