// =====================================================
//  TEMPLATES SURAT — SuratKu
//  Tambah template baru dengan format yang sama
// =====================================================

const TEMPLATES = {

  // ─── 1. SURAT KETERANGAN SISWA ───────────────────
  keterangan: {
    nama: 'Surat Keterangan Siswa',
    deskripsi: 'Isi data siswa yang membutuhkan surat keterangan',
    kode: 'SK',
    fields: [
      { id: 'nama_siswa',  label: 'Nama Siswa',  type: 'text', placeholder: 'Muhammad Rizki Pratama' },
      { id: 'nis',         label: 'NIS / NISN',  type: 'text', placeholder: '12345 / 0012345678' },
      { id: 'kelas',       label: 'Kelas',        type: 'text', placeholder: 'VIII A' },
      { id: 'keperluan',   label: 'Keperluan Keterangan', type: 'text', placeholder: 'Melanjutkan studi ke SMA' },
      { id: 'ket_tambahan',label: 'Keterangan Tambahan (opsional)', type: 'textarea', placeholder: 'Yang bersangkutan merupakan siswa aktif...' },
    ],
    labelUtama: d => d.nama_siswa || '—',
    generate(d) {
      return `
        <div class="kop-surat">${kopHtml(d)}</div>
        <div class="surat-judul"><div class="surat-judul-teks">Surat Keterangan</div></div>
        <div class="surat-nomor">Nomor: ${d.nomor_surat}</div>
        <p class="pembuka">Yang bertanda tangan di bawah ini:</p>
        <table class="data-table">
          <tr><td>Nama</td><td>:</td><td>${d.nama_ttd||'...'}</td></tr>
          <tr><td>NIP</td><td>:</td><td>${d.nip_ttd||'...'}</td></tr>
          <tr><td>Jabatan</td><td>:</td><td>${d.jabatan_ttd||'Kepala Sekolah'}</td></tr>
          <tr><td>Sekolah</td><td>:</td><td>${d.nama_sekolah}</td></tr>
        </table>
        <p class="isi-surat">Menerangkan dengan sesungguhnya bahwa:</p>
        <table class="data-table">
          <tr><td>Nama Siswa</td><td>:</td><td><strong>${d.nama_siswa||'...'}</strong></td></tr>
          <tr><td>NIS / NISN</td><td>:</td><td>${d.nis||'...'}</td></tr>
          <tr><td>Kelas</td><td>:</td><td>${d.kelas||'...'}</td></tr>
          <tr><td>Sekolah</td><td>:</td><td>${d.nama_sekolah}</td></tr>
        </table>
        <p class="isi-surat">Adalah benar-benar peserta didik aktif di ${d.nama_sekolah} Tahun Pelajaran ${tahunAjaran()} dan memerlukan surat keterangan ini untuk keperluan <strong>${d.keperluan||'...'}</strong>.</p>
        ${d.ket_tambahan ? `<p class="isi-surat">${d.ket_tambahan}</p>` : ''}
        <p class="isi-surat">Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.</p>
        ${ttdHtml(d)}`;
    }
  },

  // ─── 2. SURAT UNDANGAN ───────────────────────────
  undangan: {
    nama: 'Surat Undangan',
    deskripsi: 'Buat surat undangan kegiatan atau rapat',
    kode: 'SU',
    fields: [
      { id: 'kepada',      label: 'Kepada (Yth.)', type: 'text', placeholder: 'Orang Tua / Wali Murid Kelas VIII' },
      { id: 'acara',       label: 'Nama Acara',    type: 'text', placeholder: 'Rapat Komite Sekolah Tahun 2025' },
      { id: 'hari_tanggal',label: 'Hari, Tanggal', type: 'text', placeholder: 'Sabtu, 15 Februari 2025' },
      { id: 'waktu',       label: 'Waktu',         type: 'text', placeholder: '09.00 WIB s.d. selesai' },
      { id: 'tempat',      label: 'Tempat',        type: 'text', placeholder: 'Aula Sekolah' },
      { id: 'agenda',      label: 'Agenda',        type: 'textarea', placeholder: '1. Pembukaan\n2. Laporan kegiatan\n3. Diskusi dan penutup' },
    ],
    labelUtama: d => d.acara || '—',
    generate(d) {
      const agendaHtml = (d.agenda||'').split('\n').map(a=>a.trim()).filter(Boolean).map(a=>`<li>${a}</li>`).join('');
      return `
        <div class="kop-surat">${kopHtml(d)}</div>
        <table class="tabel-nomor" style="width:100%;font-size:13px;margin-bottom:10px;">
          <tr><td style="width:80px;">Nomor</td><td style="width:10px;">:</td><td>${d.nomor_surat}</td></tr>
          <tr><td>Lampiran</td><td>:</td><td>-</td></tr>
          <tr><td>Perihal</td><td>:</td><td><strong>Undangan ${d.acara||'...'}</strong></td></tr>
        </table>
        <p>Kepada Yth.<br/><strong>${d.kepada||'...'}</strong><br/>di tempat</p><br/>
        <p class="pembuka"><em>Assalamu'alaikum Wr. Wb.</em></p>
        <p class="isi-surat">Dengan hormat, dalam rangka ${d.acara||'...'}, kami mengundang Bapak/Ibu untuk hadir dalam kegiatan berikut:</p>
        <table class="data-table" style="margin:14px 0;">
          <tr><td>Hari, Tanggal</td><td>:</td><td>${d.hari_tanggal||'...'}</td></tr>
          <tr><td>Waktu</td><td>:</td><td>${d.waktu||'...'}</td></tr>
          <tr><td>Tempat</td><td>:</td><td>${d.tempat||'...'}</td></tr>
        </table>
        ${agendaHtml ? `<p class="isi-surat">Agenda kegiatan:</p><ol style="margin-left:20px;margin-bottom:10px;">${agendaHtml}</ol>` : ''}
        <p class="isi-surat">Mengingat pentingnya acara tersebut, kami berharap Bapak/Ibu dapat hadir tepat waktu. Atas perhatian dan kehadiran Bapak/Ibu, kami ucapkan terima kasih.</p>
        <p><em>Wassalamu'alaikum Wr. Wb.</em></p>
        ${ttdHtml(d)}`;
    }
  },

  // ─── 3. SURAT PERMOHONAN ─────────────────────────
  permohonan: {
    nama: 'Surat Permohonan',
    deskripsi: 'Buat surat permohonan resmi ke instansi lain',
    kode: 'SP',
    fields: [
      { id: 'kepada',         label: 'Ditujukan Kepada', type: 'text', placeholder: 'Kepala Dinas Pendidikan Kota Yogyakarta' },
      { id: 'perihal',        label: 'Perihal',          type: 'text', placeholder: 'Permohonan Bantuan Dana Operasional' },
      { id: 'isi_permohonan', label: 'Isi Permohonan',  type: 'textarea', placeholder: 'Dalam rangka mendukung kegiatan belajar mengajar...' },
      { id: 'tujuan',         label: 'Tujuan / Manfaat',type: 'textarea', placeholder: 'Dana yang diperoleh akan digunakan untuk...' },
    ],
    labelUtama: d => d.perihal || '—',
    generate(d) {
      return `
        <div class="kop-surat">${kopHtml(d)}</div>
        <table class="tabel-nomor" style="width:100%;font-size:13px;margin-bottom:10px;">
          <tr><td style="width:80px;">Nomor</td><td style="width:10px;">:</td><td>${d.nomor_surat}</td></tr>
          <tr><td>Lampiran</td><td>:</td><td>1 (satu) berkas</td></tr>
          <tr><td>Perihal</td><td>:</td><td><strong>${d.perihal||'...'}</strong></td></tr>
        </table>
        <p>Kepada Yth.<br/><strong>${d.kepada||'...'}</strong><br/>di tempat</p><br/>
        <p class="pembuka">Dengan hormat,</p>
        <p class="isi-surat">Yang bertanda tangan di bawah ini, ${d.jabatan_ttd||'Kepala Sekolah'} ${d.nama_sekolah}, mengajukan permohonan kepada Bapak/Ibu sebagai berikut:</p>
        <p class="isi-surat">${d.isi_permohonan||'...'}</p>
        ${d.tujuan ? `<p class="isi-surat">${d.tujuan}</p>` : ''}
        <p class="isi-surat">Demikian permohonan ini kami sampaikan. Besar harapan kami agar permohonan ini dapat dikabulkan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.</p>
        ${ttdHtml(d)}`;
    }
  },

  // ─── 4. SURAT TUGAS GURU ─────────────────────────
  tugas: {
    nama: 'Surat Tugas Guru',
    deskripsi: 'Buat surat tugas untuk guru atau staf sekolah',
    kode: 'ST',
    fields: [
      { id: 'nama_guru',    label: 'Nama Guru / Staf',       type: 'text', placeholder: 'Siti Rahmawati, S.Pd.' },
      { id: 'nip_guru',     label: 'NIP',                    type: 'text', placeholder: '198503152010012005' },
      { id: 'jabatan_guru', label: 'Jabatan / Mata Pelajaran',type: 'text', placeholder: 'Guru Matematika' },
      { id: 'tugas',        label: 'Ditugaskan Untuk',       type: 'text', placeholder: 'Mengikuti Pelatihan Kurikulum Merdeka' },
      { id: 'penyelenggara',label: 'Penyelenggara',          type: 'text', placeholder: 'Dinas Pendidikan Provinsi DIY' },
      { id: 'tgl_tugas',    label: 'Tanggal Pelaksanaan',    type: 'text', placeholder: '20–22 Februari 2025' },
      { id: 'tempat_tugas', label: 'Tempat Pelaksanaan',     type: 'text', placeholder: 'Hotel Grand Inna Malioboro, Yogyakarta' },
    ],
    labelUtama: d => d.nama_guru || '—',
    generate(d) {
      return `
        <div class="kop-surat">${kopHtml(d)}</div>
        <div class="surat-judul"><div class="surat-judul-teks">Surat Tugas</div></div>
        <div class="surat-nomor">Nomor: ${d.nomor_surat}</div>
        <p class="pembuka">Yang bertanda tangan di bawah ini:</p>
        <table class="data-table">
          <tr><td>Nama</td><td>:</td><td>${d.nama_ttd||'...'}</td></tr>
          <tr><td>NIP</td><td>:</td><td>${d.nip_ttd||'...'}</td></tr>
          <tr><td>Jabatan</td><td>:</td><td>${d.jabatan_ttd||'Kepala Sekolah'}</td></tr>
        </table>
        <p class="isi-surat">Menugaskan kepada:</p>
        <table class="data-table">
          <tr><td>Nama</td><td>:</td><td><strong>${d.nama_guru||'...'}</strong></td></tr>
          <tr><td>NIP</td><td>:</td><td>${d.nip_guru||'-'}</td></tr>
          <tr><td>Jabatan</td><td>:</td><td>${d.jabatan_guru||'...'}</td></tr>
        </table>
        <p class="isi-surat">Untuk melaksanakan tugas:</p>
        <table class="data-table" style="margin:12px 0;">
          <tr><td>Tugas</td><td>:</td><td><strong>${d.tugas||'...'}</strong></td></tr>
          <tr><td>Penyelenggara</td><td>:</td><td>${d.penyelenggara||'...'}</td></tr>
          <tr><td>Tanggal</td><td>:</td><td>${d.tgl_tugas||'...'}</td></tr>
          <tr><td>Tempat</td><td>:</td><td>${d.tempat_tugas||'...'}</td></tr>
        </table>
        <p class="isi-surat">Segala biaya yang timbul dibebankan pada anggaran yang relevan.</p>
        <p class="isi-surat">Demikian surat tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab.</p>
        ${ttdHtml(d)}`;
    }
  },

  // ─── 5. SURAT EDARAN ─────────────────────────────
  edaran: {
    nama: 'Surat Edaran',
    deskripsi: 'Buat surat edaran untuk warga sekolah',
    kode: 'SE',
    fields: [
      { id: 'kepada',         label: 'Kepada',          type: 'text', placeholder: 'Seluruh Peserta Didik' },
      { id: 'perihal',        label: 'Perihal',         type: 'text', placeholder: 'Jadwal Ujian Akhir Semester' },
      { id: 'latar_belakang', label: 'Latar Belakang',  type: 'textarea', placeholder: 'Sehubungan dengan akan dilaksanakannya...' },
      { id: 'isi_edaran',     label: 'Isi / Ketentuan', type: 'textarea', placeholder: '1. Ujian dilaksanakan mulai tanggal...\n2. Siswa wajib hadir 15 menit sebelum...' },
    ],
    labelUtama: d => d.perihal || '—',
    generate(d) {
      const isiHtml = (d.isi_edaran||'').split('\n').map(a=>a.trim()).filter(Boolean).map(a=>`<li style="margin-bottom:4px;">${a}</li>`).join('');
      return `
        <div class="kop-surat">${kopHtml(d)}</div>
        <div class="surat-judul"><div class="surat-judul-teks">Surat Edaran</div></div>
        <div class="surat-nomor">Nomor: ${d.nomor_surat}</div>
        <table class="tabel-nomor" style="width:100%;font-size:13px;margin-bottom:14px;">
          <tr><td style="width:80px;">Kepada</td><td style="width:10px;">:</td><td>${d.kepada||'Yth. Seluruh Warga Sekolah'}</td></tr>
          <tr><td>Perihal</td><td>:</td><td><strong>${d.perihal||'...'}</strong></td></tr>
        </table>
        <p class="pembuka">${d.latar_belakang||'Dengan hormat,'}</p>
        ${isiHtml ? `<p class="isi-surat">Sehubungan dengan hal tersebut, kami sampaikan ketentuan sebagai berikut:</p><ol style="margin-left:20px;margin-bottom:12px;">${isiHtml}</ol>` : ''}
        <p class="isi-surat">Demikian surat edaran ini kami sampaikan untuk menjadi perhatian dan dilaksanakan sebagaimana mestinya. Atas perhatian dan kerja sama semua pihak, kami ucapkan terima kasih.</p>
        ${ttdHtml(d)}`;
    }
  }
};

// ─── HELPERS ─────────────────────────────────────────

// ─── DAFTAR FONT ─────────────────────────────────────
// Kunci = nama yang tampil di menu. Nilai = urutan font (font cadangan dipakai jika font utama
// tidak terpasang di perangkat). Tambah font baru cukup dengan menambah satu baris di sini.
const DAFTAR_FONT = {
  'Times New Roman':   "'Times New Roman', Times, 'Liberation Serif', serif",
  'Arial':             "Arial, Helvetica, 'Liberation Sans', sans-serif",
  'Calibri':           "Calibri, Carlito, 'Segoe UI', Arial, sans-serif",
  'Cambria':           "Cambria, Caladea, Georgia, serif",
  'Tahoma':            "Tahoma, Verdana, 'DejaVu Sans', sans-serif",
  'Verdana':           "Verdana, 'DejaVu Sans', sans-serif",
  'Georgia':           "Georgia, 'Times New Roman', serif",
  'Garamond':          "Garamond, 'EB Garamond', 'Times New Roman', serif",
  'Century Gothic':    "'Century Gothic', 'URW Gothic', Arial, sans-serif",
  'Bookman Old Style': "'Bookman Old Style', Bookman, 'URW Bookman', Georgia, serif",
};

function stackFont(nama, cadangan) {
  return DAFTAR_FONT[nama] || DAFTAR_FONT[cadangan] || DAFTAR_FONT['Arial'];
}

// Satu pilihan font untuk seluruh surat. 'bawaan' = kop Arial + isi Times New Roman.
function pasangFont(pilihan) {
  if (pilihan && DAFTAR_FONT[pilihan]) return { kop: pilihan, isi: pilihan };
  return { kop: 'Arial', isi: 'Times New Roman' };
}

function kopHtml(d) {
  const ada = v => v && String(v).trim() && String(v).trim() !== '-';

  // Pengaturan tampilan kop (ubah di sini bila perlu)
  const FONT_KOP    = 'font-family:' + stackFont(pasangFont(d.font).kop, 'Arial') + ';';
  const LEBAR_KOLOM = 76;  // lebar maksimum area logo kiri & kanan (px). Harus sama agar teks tetap di tengah.
  const INSET_ATAS  = 3;   // jarak (px) agar tepi atas logo sejajar dengan puncak huruf baris pertama
  const INSET_BAWAH = 2;   // jarak (px) agar tepi bawah logo sejajar dengan dasar huruf baris terakhir

  // Logo diregangkan setinggi blok teks kop (atas = baris pertama, bawah = baris terakhir),
  // lebarnya mengikuti proporsi gambar sehingga tidak gepeng.
  const logo = (src, alt, sisi) => `
    <div style="width:${LEBAR_KOLOM}px;flex:none;position:relative;">
      ${src ? `<img src="${src}" alt="${alt}" style="position:absolute;top:${INSET_ATAS}px;${sisi}:0;height:calc(100% - ${INSET_ATAS + INSET_BAWAH}px);max-width:100%;object-fit:contain;object-position:${sisi} center;"/>` : ''}
    </div>`;

  const baris = (isi, gaya) => `<div style="margin:0;padding:0;${FONT_KOP}${gaya}">${isi}</div>`;

  // Baris 1-2: pemerintah & dinas (huruf biasa, kapital)
  const atas = [];
  if (ada(d.pemerintah_sekolah)) atas.push(baris(d.pemerintah_sekolah, 'font-size:16px;line-height:1.2;text-transform:uppercase;'));
  if (ada(d.dinas_sekolah))      atas.push(baris(d.dinas_sekolah,      'font-size:16px;line-height:1.2;text-transform:uppercase;'));

  // Baris 3: nama sekolah (tebal, besar)
  const nama = baris(d.nama_sekolah, 'font-size:20px;line-height:1.25;font-weight:bold;text-transform:uppercase;');

  // Baris 4: alamat + telepon + kode pos dalam satu baris
  const teksAlamat = [
    ada(d.alamat_sekolah)  ? d.alamat_sekolah : '',
    ada(d.telp_sekolah)    ? `Telp.&nbsp;${d.telp_sekolah}` : '',
    ada(d.kodepos_sekolah) ? `Kode&nbsp;Pos.&nbsp;${d.kodepos_sekolah}` : '',
  ].filter(Boolean).join(' ');

  // Baris 5: email (dan website, jika diisi)
  const teksKontak = [
    ada(d.email_sekolah)   ? `Email: ${d.email_sekolah}`     : '',
    ada(d.website_sekolah) ? `Website: ${d.website_sekolah}` : '',
  ].filter(Boolean).join(' &nbsp;|&nbsp; ');

  const bawah = [];
  if (teksAlamat) bawah.push(baris(teksAlamat, 'font-size:11.5px;line-height:1.3;'));
  if (teksKontak) bawah.push(baris(teksKontak, 'font-size:11.5px;line-height:1.3;'));

  return `
    <div style="display:flex;align-items:stretch;width:100%;">
      ${logo(d.logo_kiri, 'logo kiri', 'left')}
      <div style="flex:1 1 auto;min-width:0;text-align:center;padding:0 4px;">
        ${atas.join('')}${nama}${bawah.join('')}
      </div>
      ${logo(d.logo_kanan, 'logo kanan', 'right')}
    </div>`;
}

function ttdHtml(d) {
  const ada = v => v && String(v).trim() && String(v).trim() !== '-';
  const tgl = d.tanggal_surat
    ? new Date(d.tanggal_surat).toLocaleDateString('id-ID', {day:'numeric', month:'long', year:'numeric'})
    : '...';
  const POSISI  = ['kiri', 'tengah', 'kanan'];
  const pilihan = (v, daftar, def) => daftar.includes(v) ? v : def;
  const posisi  = pilihan(d.ttd_posisi, POSISI, 'kanan');
  const rata    = pilihan(d.ttd_rata,   POSISI, 'kiri');
  const tinggi  = { kecil: 40, sedang: 64, besar: 90 }[d.ttd_ruang] || 64;
  const barisTanggal = `${d.tempat_ttd ? d.tempat_ttd + ', ' : ''}${tgl}`;

  // Tanda tangan tambahan (opsional); kartu yang kosong diabaikan
  const tambahan = (Array.isArray(d.ttd_tambahan) ? d.ttd_tambahan : [])
    .filter(s => s && (ada(s.nama) || ada(s.jabatan)));

  // ── Satu penandatangan: tampilan seperti biasa ──
  if (!tambahan.length) {
    return `
    <div class="ttd-area pos-${posisi}">
      <div class="ttd-blok rata-${rata}">
        <div>${barisTanggal}</div>
        <div>${d.jabatan_ttd || 'Kepala Sekolah'},</div>
        <div class="ttd-ruang" style="height:${tinggi}px;"></div>
        <div class="ttd-nama">${d.nama_ttd || '...'}</div>
        ${d.nip_ttd ? `<div class="ttd-nip">NIP. ${d.nip_ttd}</div>` : ''}
      </div>
    </div>`;
  }

  // ── Beberapa penandatangan ──
  const semua = [
    { atas: barisTanggal, jabatan: d.jabatan_ttd || 'Kepala Sekolah', nama: d.nama_ttd || '...', nip: d.nip_ttd, posisi },
    ...tambahan.map(s => {
      let atas = s.atas || '', jabatan = s.jabatan || '';
      // Jika hanya satu teks yang diisi (mis. "Ketua Panitia" diketik di kolom "teks di atas jabatan"),
      // anggap itu jabatan agar sejajar dengan jabatan penandatangan lain ("Kepala Sekolah,")
      if (!ada(jabatan) && ada(atas)) { jabatan = atas; atas = ''; }
      return { atas, jabatan, nama: s.nama || '...', nip: s.nip || '', posisi: pilihan(s.posisi, POSISI, 'kiri') };
    }),
  ];

  // Susun ke baris: tiap baris punya 3 slot (kiri/tengah/kanan). Jika slot sudah terisi,
  // tanda tangan turun ke baris berikutnya.
  const baris = [];
  semua.forEach(s => {
    let b = baris.find(r => !r[s.posisi]);
    if (!b) { b = {}; baris.push(b); }
    b[s.posisi] = s;
  });

  const koma = j => /[,;:]\s*$/.test(String(j)) ? j : j + ',';
  const SELF = { kiri: 'start', tengah: 'center', kanan: 'end' };

  const htmlBaris = baris.map(row => {
    const isi     = POSISI.filter(p => row[p]);
    const adaAtas = isi.some(p => ada(row[p].atas));
    const adaNip  = isi.some(p => ada(row[p].nip));
    // kolom: 1 orang = 1 kolom, kiri+kanan = 2 kolom, ada yang di tengah = 3 kolom
    const tigaKolom = !!row.tengah;
    const jmlKolom  = tigaKolom ? 3 : (isi.length === 1 ? 1 : 2);
    const noKolom   = tigaKolom ? { kiri: 1, tengah: 2, kanan: 3 }
                    : (isi.length === 1 ? { kiri: 1, kanan: 1 } : { kiri: 1, kanan: 2 });

    const blok = isi.map(p => {
      const s = row[p];
      const sendiri = isi.length === 1 ? 'min-width:220px;max-width:60%;' : '';
      return `
      <div class="ttd-blok2 rata-${rata}" style="grid-column:${noKolom[p]};justify-self:${SELF[p]};${sendiri}">
        ${adaAtas ? `<div>${ada(s.atas) ? s.atas : '&nbsp;'}</div>` : ''}
        <div>${ada(s.jabatan) ? koma(s.jabatan) : '&nbsp;'}</div>
        <div class="ttd-ruang" style="height:${tinggi}px;flex:none;"></div>
        <div class="ttd-bawah">
          <div class="ttd-nama">${s.nama}</div>
          ${ada(s.nip) ? `<div class="ttd-nip">NIP. ${s.nip}</div>` : (adaNip ? '<div class="ttd-nip">&nbsp;</div>' : '')}
        </div>
      </div>`;
    }).join('');

    return `<div class="ttd-baris" style="grid-template-columns:repeat(${jmlKolom}, minmax(0, 1fr));">${blok}</div>`;
  }).join('');

  return `<div class="ttd-multi">${htmlBaris}</div>`;
}

function tahunAjaran() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  return m >= 7 ? `${y}/${y+1}` : `${y-1}/${y}`;
}
