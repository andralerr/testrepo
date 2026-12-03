document.addEventListener('DOMContentLoaded', function () {
  const Data = window.GoWashData;
  if (!Data) return;

  function tampilkanNotifikasiAdmin(pesan) {
    let box = document.getElementById('gowash-toast-admin');
    if (!box) {
      box = document.createElement('div');
      box.id = 'gowash-toast-admin';
      box.setAttribute('role', 'status');
      box.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:9999;max-width:360px;padding:12px 16px;border-radius:12px;background:#0F172A;color:#FFFFFF;font-size:13px;font-weight:500;line-height:1.45;box-shadow:0 8px 24px rgba(15,23,42,0.18);transition:opacity 0.2s ease;';
      document.body.appendChild(box);
    }
    box.textContent = pesan;
    box.style.opacity = '1';
    box.style.display = 'block';
    clearTimeout(window.__gwAdminToastTimer);
    window.__gwAdminToastTimer = setTimeout(function () {
      box.style.opacity = '0';
      setTimeout(function () { box.style.display = 'none'; }, 200);
    }, 2600);
  }

  function badgeStatusKelas(status) {
    if (status === 'Selesai') return 'badge-hijau';
    if (status === 'Menunggu Konfirmasi' || status === 'Penjemputan') return 'badge-amber';
    return 'badge-biru-muda';
  }

  // ========================================================
  // 1. HALAMAN RINGKASAN (admin/dashboard.html)
  // ========================================================
  const kpiTotalPesanan = document.getElementById('kpi-total-pesanan');
  if (kpiTotalPesanan) {
    const semuaPesanan = Data.getPesanan();
    const semuaMesin = Data.getMesin();
    const mesinAktif = semuaMesin.filter(function (m) { return m.status === 'Aktif'; }).length;
    const persenMesin = semuaMesin.length ? Math.round((mesinAktif / semuaMesin.length) * 100) : 0;
    const menunggu = semuaPesanan.filter(function (p) {
      return p.status === 'Menunggu Konfirmasi' || p.status === 'Penjemputan';
    }).length;
    const totalOmzet = semuaPesanan.reduce(function (sum, p) { return sum + (Number(p.totalHarga) || 0); }, 0);

    kpiTotalPesanan.textContent = semuaPesanan.length + ' Pesanan';
    const kpiMesinEl = document.getElementById('kpi-kapasitas-mesin');
    const kpiPersenEl = document.getElementById('kpi-persen-mesin');
    const kpiBarEl = document.getElementById('kpi-bar-mesin');
    const kpiMenungguEl = document.getElementById('kpi-menunggu');
    const kpiOmzetEl = document.getElementById('kpi-omzet');

    if (kpiMesinEl) kpiMesinEl.textContent = mesinAktif + ' / ' + semuaMesin.length + ' Mesin';
    if (kpiPersenEl) kpiPersenEl.textContent = persenMesin + '%';
    if (kpiBarEl) kpiBarEl.style.width = persenMesin + '%';
    if (kpiMenungguEl) kpiMenungguEl.textContent = menunggu + ' Pesanan';
    if (kpiOmzetEl) kpiOmzetEl.textContent = Data.formatRupiah(totalOmzet);

    // Monitor 5 mesin ringkas
    const gridMesinMini = document.getElementById('ringkasan-mesin-grid');
    if (gridMesinMini) {
      gridMesinMini.innerHTML = semuaMesin.slice(0, 5).map(function (m) {
        if (m.status === 'Aktif') {
          return (
            '<div class="mesin-mini-card mesin-mini-aktif">' +
              '<div class="mesin-mini-atas">' +
                '<span class="mesin-mini-nama">' + m.nama.replace('Mesin Cuci ', 'Mesin ') + '</span>' +
                '<span class="badge-biru-solid">Aktif</span>' +
              '</div>' +
              '<div>' +
                '<p class="teks-mono-biru">' + (m.kodePesanan || '-') + '</p>' +
                '<p class="mesin-mini-sisa">Sisa ' + m.sisaMenit + ' mnt</p>' +
              '</div>' +
            '</div>'
          );
        }
        return (
          '<div class="mesin-mini-card mesin-mini-kosong">' +
            '<div class="mesin-mini-atas">' +
              '<span class="mesin-mini-nama">' + m.nama.replace('Mesin Cuci ', 'Mesin ') + '</span>' +
              '<span class="badge-hijau">Kosong</span>' +
            '</div>' +
            '<div>' +
              '<p class="teks-sub">Siaga higienis</p>' +
              '<a href="alokasi-mesin.html" class="link-biru">Siap alokasi</a>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    // Pintasan 3 pesanan terbaru menuju kelola-pesanan.html
    const daftarRingkas = document.getElementById('ringkasan-pesanan-terbaru');
    if (daftarRingkas) {
      daftarRingkas.innerHTML = semuaPesanan.slice(0, 3).map(function (p) {
        const ringkasLayanan = (p.layanan || []).map(function (l) {
          return l.nama + ' (' + l.jumlah + ' ' + l.satuan + ')';
        }).join(', ');
        return (
          '<div class="pintasan-pesanan-item">' +
            '<div class="pintasan-kiri">' +
              '<div class="baris-inline">' +
                '<span class="teks-mono-biru">' + p.kode + '</span>' +
                '<span class="teks-tebal">' + p.pelanggan + '</span>' +
                '<span class="' + badgeStatusKelas(p.status) + '">' + p.status + '</span>' +
              '</div>' +
              '<p class="teks-sub">' + ringkasLayanan + ' &bull; ' + (p.totalPakaian || 0) + ' pcs &bull; ' + Data.formatRupiah(p.totalHarga) + '</p>' +
            '</div>' +
            '<a href="kelola-pesanan.html" class="tombol-aksi-kecil">Kelola &rarr;</a>' +
          '</div>'
        );
      }).join('');
    }
  }

  // ========================================================
  // 2. HALAMAN KELOLA PESANAN (admin/kelola-pesanan.html)
  // ========================================================
  const tbodyPesanan = document.getElementById('tbody-kelola-pesanan');
  if (tbodyPesanan) {
    let filterStatusAktif = 'Semua';
    let kataKunci = '';

    const modalDetail = document.getElementById('modal-detail-pesanan');
    const isiModalDetail = document.getElementById('isi-detail-pesanan');
    const btnTutupModal = document.getElementById('btn-tutup-detail-pesanan');

    function bukaDetailPesanan(kode) {
      const p = Data.getPesanan().find(function (item) { return item.kode === kode; });
      if (!p || !modalDetail || !isiModalDetail) return;

      const daftarLayananHtml = (p.layanan || []).map(function (l) {
        return '<li>' + l.nama + ' — ' + l.jumlah + ' ' + l.satuan + ' (' + Data.formatRupiah(l.harga * l.jumlah) + ')</li>';
      }).join('');

      const daftarPakaianHtml = (p.pakaian && p.pakaian.length)
        ? p.pakaian.map(function (row) { return '<li>' + row.jenis + ': ' + row.jumlah + ' pcs</li>'; }).join('')
        : '<li>Belum ada rincian pakaian</li>';

      const opsiTeks = (p.opsiKhusus && p.opsiKhusus.length) ? p.opsiKhusus.join(', ') : 'Standar';

      isiModalDetail.innerHTML =
        '<div class="detail-modal-grid">' +
          '<div class="detail-baris-info"><span>Kode Pesanan</span><strong class="teks-mono-biru">' + p.kode + '</strong></div>' +
          '<div class="detail-baris-info"><span>Waktu Masuk</span><strong>' + p.waktu + '</strong></div>' +
          '<div class="detail-baris-info"><span>Cabang</span><strong>' + p.cabang + '</strong></div>' +
          '<div class="detail-baris-info"><span>Pelanggan</span><strong>' + p.pelanggan + ' (' + (p.whatsapp || '-') + ')</strong></div>' +
          '<div class="detail-baris-info"><span>Alamat Penjemputan</span><strong>' + p.alamat + '</strong></div>' +
          '<div class="detail-baris-info"><span>Jadwal Penjemputan</span><strong>' + (p.jadwal || '-') + '</strong></div>' +
          '<div class="detail-baris-info"><span>Estimasi Berat</span><strong>' + Number(p.estimasiBerat || 0).toFixed(1) + ' kg</strong></div>' +
          '<div class="detail-baris-info"><span>Total Pakaian</span><strong>' + (p.totalPakaian || 0) + ' pcs</strong></div>' +
          '<div class="detail-baris-info"><span>Opsi Khusus</span><strong>' + opsiTeks + '</strong></div>' +
          '<div class="detail-baris-info"><span>Metode Pembayaran</span><strong>' + (p.metodePembayaran || '-') + '</strong></div>' +
          '<div class="detail-baris-info"><span>Total Biaya</span><strong class="teks-mono">' + Data.formatRupiah(p.totalHarga) + ' (Uang Muka: ' + Data.formatRupiah(p.uangMuka || 0) + ')</strong></div>' +
          '<div class="detail-baris-info"><span>Status Saat Ini</span><span class="' + badgeStatusKelas(p.status) + '">' + p.status + '</span></div>' +
        '</div>' +
        '<div class="detail-daftar-kotak">' +
          '<div><strong>Layanan Terpilih:</strong><ul>' + daftarLayananHtml + '</ul></div>' +
          '<div><strong>Rincian Jenis &amp; Jumlah Pakaian:</strong><ul>' + daftarPakaianHtml + '</ul></div>' +
        '</div>';

      modalDetail.classList.add('terbuka');
    }

    if (btnTutupModal && modalDetail) {
      btnTutupModal.addEventListener('click', function () {
        modalDetail.classList.remove('terbuka');
      });
      modalDetail.addEventListener('click', function (e) {
        if (e.target === modalDetail) modalDetail.classList.remove('terbuka');
      });
    }

    function renderFilterPills() {
      const wadahFilter = document.getElementById('filter-status-pesanan');
      if (!wadahFilter) return;
      const semua = Data.getPesanan();
      const daftarTab = ['Semua'].concat(Data.DAFTAR_STATUS);

      wadahFilter.innerHTML = daftarTab.map(function (st) {
        const jml = st === 'Semua'
          ? semua.length
          : semua.filter(function (p) { return p.status === st; }).length;
        const aktif = filterStatusAktif === st ? ' aktif' : '';
        return '<button type="button" class="pill-filter' + aktif + '" data-status="' + st + '">' + st + ' (' + jml + ')</button>';
      }).join('');

      wadahFilter.querySelectorAll('.pill-filter').forEach(function (btn) {
        btn.addEventListener('click', function () {
          filterStatusAktif = this.getAttribute('data-status');
          renderFilterPills();
          renderTabelPesanan();
        });
      });
    }

    function renderTabelPesanan() {
      const semua = Data.getPesanan();
      const tersaring = semua.filter(function (p) {
        const cocokStatus = filterStatusAktif === 'Semua' || p.status === filterStatusAktif;
        const cocokCari = !kataKunci ||
          p.kode.toLowerCase().indexOf(kataKunci) !== -1 ||
          p.pelanggan.toLowerCase().indexOf(kataKunci) !== -1 ||
          p.alamat.toLowerCase().indexOf(kataKunci) !== -1;
        return cocokStatus && cocokCari;
      });

      if (tersaring.length === 0) {
        tbodyPesanan.innerHTML = '<tr><td colspan="6" class="teks-kosong-tabel">Tidak ada pesanan yang sesuai dengan saringan saat ini.</td></tr>';
        return;
      }

      tbodyPesanan.innerHTML = tersaring.map(function (p) {
        const layananTeks = (p.layanan || []).map(function (l) {
          return l.nama + ' (' + l.jumlah + ' ' + l.satuan + ')';
        }).join(', ');

        const pakaianRingkas = (p.pakaian && p.pakaian.length)
          ? p.pakaian.map(function (row) { return row.jenis + ' (' + row.jumlah + ')'; }).join(', ')
          : '-';

        const opsiStatus = Data.DAFTAR_STATUS.map(function (st) {
          const sel = p.status === st ? ' selected' : '';
          return '<option value="' + st + '"' + sel + '>' + st + '</option>';
        }).join('');

        return (
          '<tr>' +
            '<td>' +
              '<div class="teks-mono">' + p.kode + '</div>' +
              '<div class="teks-sub">' + p.waktu + '</div>' +
            '</td>' +
            '<td>' +
              '<div class="teks-tebal">' + p.pelanggan + '</div>' +
              '<div class="teks-sub">' + p.alamat + '</div>' +
            '</td>' +
            '<td>' +
              '<div class="teks-tebal">' + layananTeks + '</div>' +
              '<div class="teks-sub">Estimasi: ' + Number(p.estimasiBerat || 0).toFixed(1) + ' kg</div>' +
            '</td>' +
            '<td>' +
              '<div class="teks-tebal">' + (p.totalPakaian || 0) + ' pcs</div>' +
              '<div class="teks-sub">' + pakaianRingkas + '</div>' +
            '</td>' +
            '<td>' +
              '<div class="teks-mono">' + Data.formatRupiah(p.totalHarga) + '</div>' +
              '<div class="teks-sub">' + (p.metodePembayaran || 'QRIS Nontunai') + '</div>' +
            '</td>' +
            '<td class="rata-kanan">' +
              '<div class="aksi-baris">' +
                '<select class="select-status select-ubah-status" data-kode="' + p.kode + '" aria-label="Ubah status ' + p.kode + '">' +
                  opsiStatus +
                '</select>' +
                '<button type="button" class="tombol-aksi-kecil btn-lihat-detail" data-kode="' + p.kode + '">Rincian</button>' +
              '</div>' +
            '</td>' +
          '</tr>'
        );
      }).join('');

      tbodyPesanan.querySelectorAll('.select-ubah-status').forEach(function (sel) {
        sel.addEventListener('change', function () {
          const kode = this.getAttribute('data-kode');
          Data.ubahStatusPesanan(kode, this.value);
          renderFilterPills();
          tampilkanNotifikasiAdmin('Status pesanan ' + kode + ' diperbarui menjadi "' + this.value + '".');
        });
      });

      tbodyPesanan.querySelectorAll('.btn-lihat-detail').forEach(function (btn) {
        btn.addEventListener('click', function () {
          bukaDetailPesanan(this.getAttribute('data-kode'));
        });
      });
    }

    const inputCari = document.getElementById('cari-pesanan');
    if (inputCari) {
      inputCari.addEventListener('input', function () {
        kataKunci = this.value.trim().toLowerCase();
        renderTabelPesanan();
      });
    }

    renderFilterPills();
    renderTabelPesanan();
  }

  // ========================================================
  // 3. HALAMAN KELOLA MESIN (admin/kelola-mesin.html)
  // ========================================================
  const gridMesin = document.getElementById('grid-kelola-mesin');
  if (gridMesin) {
    function renderKelolaMesin() {
      const semua = Data.getMesin();
      const aktifCount = semua.filter(function (m) { return m.status === 'Aktif'; }).length;
      const siapCount = semua.length - aktifCount;

      const elTotal = document.getElementById('stat-mesin-total');
      const elAktif = document.getElementById('stat-mesin-aktif');
      const elSiap = document.getElementById('stat-mesin-siap');
      if (elTotal) elTotal.textContent = semua.length + ' Unit';
      if (elAktif) elAktif.textContent = aktifCount + ' Mesin';
      if (elSiap) elSiap.textContent = siapCount + ' Mesin';

      gridMesin.innerHTML = semua.map(function (m) {
        if (m.status === 'Aktif') {
          return (
            '<article class="card-mesin card-mesin-aktif">' +
              '<div class="card-mesin-atas">' +
                '<div class="kpi-baris">' +
                  '<div><h2>' + m.nama + '</h2><p class="teks-sub">' + m.jenis + ' &bull; Kapasitas ' + m.kapasitas + '</p></div>' +
                  '<span class="badge-biru-solid">Aktif</span>' +
                '</div>' +
                '<div class="kotak-order-mesin">' +
                  '<span class="teks-tebal">' + (m.pelanggan || 'Pelanggan') + '</span>' +
                  '<span class="teks-mono-biru">' + (m.kodePesanan || '-') + '</span>' +
                '</div>' +
                '<div class="progres-blok">' +
                  '<div class="progres-info"><span>Progres Siklus Cuci</span><span class="teks-biru-kecil">Sisa ' + m.sisaMenit + ' menit</span></div>' +
                  '<div class="progres-bar"><div class="progres-isi" style="width:' + (m.progres || 50) + '%"></div></div>' +
                '</div>' +
              '</div>' +
              '<div class="card-mesin-footer">' +
                '<span class="teks-sub">1 mesin 1 pelanggan</span>' +
                '<button type="button" class="tombol-aksi-kecil btn-selesai-mesin" data-id="' + m.id + '">Tandai Selesai</button>' +
              '</div>' +
            '</article>'
          );
        }
        return (
          '<article class="card-mesin">' +
            '<div class="card-mesin-atas">' +
              '<div class="kpi-baris">' +
                '<div><h2>' + m.nama + '</h2><p class="teks-sub">' + m.jenis + ' &bull; Kapasitas ' + m.kapasitas + '</p></div>' +
                '<span class="badge-hijau">Kosong &amp; Steril</span>' +
              '</div>' +
              '<div class="kotak-steril-mesin">' +
                '<span class="kotak-steril-judul">Tabung Telah Disterilisasi</span>' +
                '<p class="kotak-steril-desc">Siap menerima cucian kiloan maupun selimut tebal.</p>' +
              '</div>' +
            '</div>' +
            '<div class="card-mesin-footer">' +
              '<span class="teks-hijau-kecil">Tersedia</span>' +
              '<a href="alokasi-mesin.html?mesin=' + m.id + '" class="tombol-admin-biru">Alokasi Pesanan</a>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      gridMesin.querySelectorAll('.btn-selesai-mesin').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = this.getAttribute('data-id');
          const daftar = Data.getMesin();
          const target = daftar.find(function (m) { return m.id === id; });
          if (target) {
            if (target.kodePesanan) {
              Data.ubahStatusPesanan(target.kodePesanan, 'Sedang Disetrika');
            }
            target.status = 'Kosong & Steril';
            target.kodePesanan = '';
            target.pelanggan = '';
            target.sisaMenit = 0;
            target.progres = 0;
            Data.simpanMesin(daftar);
            renderKelolaMesin();
            tampilkanNotifikasiAdmin('Siklus ' + target.nama + ' selesai. Status pesanan diperbarui menjadi Sedang Disetrika.');
          }
        });
      });
    }

    renderKelolaMesin();
  }

  // ========================================================
  // 4. HALAMAN ALOKASI MESIN (admin/alokasi-mesin.html)
  // ========================================================
  const formAlokasi = document.getElementById('form-alokasi-mesin');
  if (formAlokasi) {
    const selMesin = document.getElementById('pilih-mesin-steril');
    const selPesanan = document.getElementById('pilih-pesanan-antrean');
    const wadahMesinSiap = document.getElementById('daftar-mesin-siap');

    function renderAlokasi() {
      const daftarMesin = Data.getMesin();
      const mesinSiap = daftarMesin.filter(function (m) { return m.status !== 'Aktif'; });
      const semuaPesanan = Data.getPesanan();
      const antrean = semuaPesanan.filter(function (p) {
        return p.status === 'Menunggu Konfirmasi' || p.status === 'Penjemputan';
      });
      const daftarPilihPesanan = antrean.length ? antrean : semuaPesanan;

      const paramMesin = new URLSearchParams(window.location.search).get('mesin');

      if (selMesin) {
        selMesin.innerHTML = mesinSiap.length
          ? mesinSiap.map(function (m) {
              const sel = paramMesin === m.id ? ' selected' : '';
              return '<option value="' + m.id + '"' + sel + '>' + m.nama + ' (' + m.kapasitas + ' — Steril)</option>';
            }).join('')
          : '<option value="">Semua mesin sedang beroperasi</option>';
      }

      if (selPesanan) {
        selPesanan.innerHTML = daftarPilihPesanan.map(function (p) {
          return '<option value="' + p.kode + '">' + p.kode + ' &bull; ' + p.pelanggan + ' (' + Number(p.estimasiBerat || 0).toFixed(1) + ' kg, ' + (p.totalPakaian || 0) + ' pcs — ' + p.status + ')</option>';
        }).join('');
      }

      if (wadahMesinSiap) {
        wadahMesinSiap.innerHTML = mesinSiap.length
          ? mesinSiap.map(function (m) {
              return (
                '<div class="item-mesin-siap">' +
                  '<div>' +
                    '<div class="teks-tebal">' + m.nama + '</div>' +
                    '<div class="teks-sub">' + m.jenis + ' &bull; Kapasitas ' + m.kapasitas + '</div>' +
                  '</div>' +
                  '<span class="badge-hijau">Siap Pakai</span>' +
                '</div>'
              );
            }).join('')
          : '<p class="teks-sub">Saat ini seluruh mesin sedang beroperasi.</p>';
      }
    }

    formAlokasi.addEventListener('submit', function (e) {
      e.preventDefault();
      const idMesin = selMesin ? selMesin.value : '';
      const kodeOrder = selPesanan ? selPesanan.value : '';
      if (!idMesin || !kodeOrder) {
        alert('Pilih mesin yang kosong dan pesanan dalam antrean terlebih dahulu.');
        return;
      }

      const daftarMesin = Data.getMesin();
      const targetMesin = daftarMesin.find(function (m) { return m.id === idMesin; });
      const targetPesanan = Data.getPesanan().find(function (p) { return p.kode === kodeOrder; });
      if (targetMesin && targetPesanan) {
        targetMesin.status = 'Aktif';
        targetMesin.kodePesanan = targetPesanan.kode;
        targetMesin.pelanggan = targetPesanan.pelanggan;
        targetMesin.sisaMenit = 45;
        targetMesin.progres = 15;
        Data.simpanMesin(daftarMesin);
        Data.ubahStatusPesanan(targetPesanan.kode, 'Sedang Dicuci');
        alert('Pesanan ' + targetPesanan.kode + ' berhasil dialokasikan ke ' + targetMesin.nama + '. Status pesanan diperbarui menjadi Sedang Dicuci.');
        window.location.href = 'kelola-mesin.html';
      }
    });

    renderAlokasi();
  }

  // ========================================================
  // 5. TAMBAH MESIN (admin/tambah-mesin.html)
  // ========================================================
  const formTambahMesin = document.getElementById('form-tambah-mesin');
  if (formTambahMesin) {
    formTambahMesin.addEventListener('submit', function (e) {
      e.preventDefault();
      const nama = document.getElementById('kode-mesin').value.trim() || ('Mesin Cuci #' + (Data.getMesin().length + 1));
      const jenis = document.getElementById('jenis-kering').checked ? 'Mesin Pengering' : 'Mesin Cuci';
      const kapasitas = document.getElementById('kapasitas').value;
      const daftar = Data.getMesin();
      daftar.push({
        id: 'mesin-' + Date.now(),
        nama: nama,
        jenis: jenis,
        kapasitas: kapasitas,
        status: 'Kosong & Steril',
        kodePesanan: '',
        pelanggan: '',
        sisaMenit: 0,
        progres: 0
      });
      Data.simpanMesin(daftar);
      alert('Unit mesin baru berhasil ditambahkan.');
      window.location.href = 'kelola-mesin.html';
    });
  }

  // ========================================================
  // 6. KELOLA LAYANAN & TARIF (admin/kelola-layanan.html)
  // ========================================================
  const tbodyLayanan = document.getElementById('tbody-kelola-layanan');
  if (tbodyLayanan) {
    let kategoriAktif = 'Semua';

    function renderFilterKategoriLayanan() {
      const wadah = document.getElementById('filter-kategori-layanan');
      if (!wadah) return;
      const kategoriList = ['Semua', 'Cuci Kiloan', 'Satuan & Dry Clean', 'Bed Cover & Seprai', 'Sepatu & Tas'];
      wadah.innerHTML = kategoriList.map(function (kat) {
        const aktif = kategoriAktif === kat ? ' aktif' : '';
        return '<button type="button" class="pill-filter' + aktif + '" data-kat="' + kat + '">' + kat + '</button>';
      }).join('');

      wadah.querySelectorAll('.pill-filter').forEach(function (btn) {
        btn.addEventListener('click', function () {
          kategoriAktif = this.getAttribute('data-kat');
          renderFilterKategoriLayanan();
          renderTabelLayanan();
        });
      });
    }

    function renderTabelLayanan() {
      const semua = Data.getLayanan();
      const daftar = semua.filter(function (item) {
        return kategoriAktif === 'Semua' || item.kategori === kategoriAktif;
      });

      tbodyLayanan.innerHTML = daftar.map(function (item) {
        const badgePopuler = item.populer ? '<span class="badge-hijau">Populer</span>' : '';
        const checked = item.aktif ? ' checked' : '';
        return (
          '<tr>' +
            '<td>' +
              '<div class="layanan-sel">' +
                '<div class="ikon-layanan-kotak">' +
                  '<img src="../img/' + (item.ikon || 'icon-baju-biru.svg') + '" alt="" width="18" height="18">' +
                '</div>' +
                '<div>' +
                  '<div class="baris-inline">' +
                    '<span class="teks-tebal">' + item.nama + '</span>' +
                    badgePopuler +
                  '</div>' +
                  '<div class="teks-sub">' + item.minimal + ' &bull; ' + item.kategori + '</div>' +
                '</div>' +
              '</div>' +
            '</td>' +
            '<td><span class="teks-mono">' + Data.formatRupiah(item.reguler) + '</span><span class="teks-sub">/' + item.satuan + '</span></td>' +
            '<td><span class="teks-mono">' + Data.formatRupiah(item.sehari) + '</span><span class="teks-sub">/' + item.satuan + '</span></td>' +
            '<td><span class="teks-mono">' + Data.formatRupiah(item.cepat) + '</span><span class="teks-sub">/' + item.satuan + '</span></td>' +
            '<td><span class="tarif-quick-badge">' + Data.formatRupiah(item.harga) + '/' + item.satuan + '</span></td>' +
            '<td class="rata-kanan">' +
              '<div class="aksi-baris">' +
                '<label class="saklar" aria-label="Aktifkan ' + item.nama + '">' +
                  '<input type="checkbox" class="toggle-layanan" data-id="' + item.id + '"' + checked + '>' +
                  '<span class="saklar-track"></span>' +
                '</label>' +
                '<a href="edit-tarif.html?id=' + item.id + '" class="tombol-aksi-kecil">' +
                  '<img src="../img/icon-edit-biru.svg" alt="" width="13" height="13">' +
                  '<span>Ubah Harga</span>' +
                '</a>' +
              '</div>' +
            '</td>' +
          '</tr>'
        );
      }).join('');

      tbodyLayanan.querySelectorAll('.toggle-layanan').forEach(function (cb) {
        cb.addEventListener('change', function () {
          const id = this.getAttribute('data-id');
          const daftarBaru = Data.getLayanan();
          const target = daftarBaru.find(function (x) { return x.id === id; });
          if (target) {
            target.aktif = this.checked;
            Data.simpanLayanan(daftarBaru);
            tampilkanNotifikasiAdmin('Status layanan "' + target.nama + '" ' + (target.aktif ? 'diaktifkan.' : 'dinonaktifkan.'));
          }
        });
      });
    }

    renderFilterKategoriLayanan();
    renderTabelLayanan();
  }

  // ========================================================
  // 7. UBAH TARIF LAYANAN (admin/edit-tarif.html)
  // ========================================================
  const formEditTarif = document.getElementById('form-edit-tarif');
  if (formEditTarif) {
    const idParam = new URLSearchParams(window.location.search).get('id');
    const daftarLayanan = Data.getLayanan();
    const item = daftarLayanan.find(function (l) { return l.id === idParam; }) || daftarLayanan[1];

    if (item) {
      document.getElementById('nama-paket').value = item.nama;
      document.getElementById('kategori').value = item.kategori;
      document.getElementById('minimal-order').value = item.minimal;
      document.getElementById('tarif-reguler').value = item.reguler;
      document.getElementById('tarif-oneday').value = item.sehari;
      document.getElementById('tarif-express').value = item.cepat;
      document.getElementById('tarif-quick').value = item.harga;
    }

    formEditTarif.addEventListener('submit', function (e) {
      e.preventDefault();
      const angka = function (id) {
        return parseInt(String(document.getElementById(id).value).replace(/[^0-9]/g, ''), 10) || 0;
      };
      if (item) {
        item.nama = document.getElementById('nama-paket').value.trim() || item.nama;
        item.kategori = document.getElementById('kategori').value;
        item.minimal = document.getElementById('minimal-order').value.trim() || item.minimal;
        item.reguler = angka('tarif-reguler') || item.reguler;
        item.sehari = angka('tarif-oneday') || item.sehari;
        item.cepat = angka('tarif-express') || item.cepat;
        item.harga = angka('tarif-quick') || item.harga;
        Data.simpanLayanan(daftarLayanan);
      }
      alert('Perubahan tarif layanan berhasil disimpan dan langsung diterapkan ke katalog.');
      window.location.href = 'kelola-layanan.html';
    });
  }

  // ========================================================
  // 8. PELANGGAN & KURIR (admin/pelanggan-kurir.html & tambah-kurir.html)
  // ========================================================
  const gridKurir = document.getElementById('grid-kurir-aktif');
  if (gridKurir) {
    const semuaKurir = Data.getKurir();
    gridKurir.innerHTML = semuaKurir.map(function (k) {
      let badge = '<span class="badge-hijau"><span class="dot dot-hijau"></span><span>Siaga &bull; Siap Jemput</span></span>';
      let avatarKelas = 'kurir-avatar-abu';
      let ikonTruk = 'icon-truk-gelap.svg';
      let ikonFooter = 'icon-cek-hijau.svg';
      let teksKelas = 'teks-hijau-kecil';

      if (k.status === 'Menjemput') {
        badge = '<span class="badge-biru-muda"><span class="dot dot-biru"></span><span>Sedang Menjemput</span></span>';
        avatarKelas = 'kurir-avatar-biru';
        ikonTruk = 'icon-truk-utama.svg';
        ikonFooter = 'icon-waktu-utama.svg';
        teksKelas = 'teks-biru-kecil';
      } else if (k.status === 'Mengantar') {
        badge = '<span class="badge-amber"><span class="dot dot-amber"></span><span>Mengantar Pesanan</span></span>';
        avatarKelas = 'kurir-avatar-amber';
        ikonTruk = 'icon-truk-amber.svg';
        ikonFooter = 'icon-waktu-amber.svg';
        teksKelas = '';
      }

      return (
        '<article class="card-kurir">' +
          '<div>' + badge + '</div>' +
          '<div class="kurir-profil">' +
            '<div class="kurir-avatar ' + avatarKelas + '">' +
              '<img src="../img/' + ikonTruk + '" alt="" width="18" height="18">' +
            '</div>' +
            '<div>' +
              '<div class="teks-tebal">' + k.nama + '</div>' +
              '<div class="teks-sub">' + k.kendaraan + ' &bull; ' + k.plat + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="kurir-footer">' +
            '<img src="../img/' + ikonFooter + '" alt="" width="15" height="15">' +
            '<span class="' + teksKelas + '">' + k.keterangan + '</span>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  const formTambahKurir = document.getElementById('form-tambah-kurir');
  if (formTambahKurir) {
    formTambahKurir.addEventListener('submit', function (e) {
      e.preventDefault();
      const nama = document.getElementById('nama-kurir').value.trim() || 'Kurir Baru';
      const wa = document.getElementById('wa-kurir').value.trim() || '0812-0000-0000';
      const kendaraan = document.getElementById('kendaraan-van').checked ? 'Mobil Boks' : 'Motor Boks';
      const plat = document.getElementById('plat-nomor').value.trim() || 'N 0000 AA';
      const daftar = Data.getKurir();
      daftar.push({
        id: 'kurir-' + Date.now(),
        nama: nama + ' (Kurir #0' + (daftar.length + 1) + ')',
        whatsapp: wa,
        kendaraan: kendaraan,
        plat: plat,
        status: 'Siaga',
        keterangan: 'Siap menjemput maksimal 30 menit'
      });
      Data.simpanKurir(daftar);
      alert('Data kurir baru berhasil disimpan.');
      window.location.href = 'pelanggan-kurir.html';
    });
  }
});
