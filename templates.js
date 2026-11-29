// =====================================================
//  TEMPLATES SURAT
//  Tambahkan template baru dengan format yang sama
// =====================================================

const TEMPLATES = {

  // ─────────────────────────────────────
  //  1. SURAT KETERANGAN SISWA
  // ─────────────────────────────────────
  keterangan: {
    nama: 'Surat Keterangan Siswa',
    deskripsi: 'Isi data siswa yang membutuhkan surat keterangan',
    kode: 'SK',
    fields: [
      { id: 'nama_siswa', label: 'Nama Siswa', type: 'text', placeholder: 'Muhammad Rizki Pratama' },
      { id: 'nis', label: 'NIS / NISN', type: 'text', placeholder: '12345 / 0012345678' },
      { id: 'kelas', label: 'Kelas', type: 'text', placeholder: 'XII IPA 2' },
      { id: 'keperluan', label: 'Keperluan Keterangan', type: 'text', placeholder: 'Melanjutkan studi ke perguruan tinggi' },
      { id: 'keterangan_tambahan', label: 'Keterangan Tambahan (opsional)', type: 'textarea', placeholder: 'Yang bersangkutan merupakan siswa aktif dan berprestasi...' },
    ],
    generate(d) {
      const tambahan = d.keterangan_tambahan
        ? `<p class="isi-surat">${d.keterangan_tambahan}</p>` : '';
      return `
        <div class="kop-surat">
          ${kopHtml(d)}
        </div>
        <div class="surat-judul">
          <div class="surat-judul-teks">Surat Keterangan</div>
        </div>
        <div class="surat-nomor">Nomor: ${d.nomor_surat}</div>
        <p class="pembuka">Yang bertanda tangan di bawah ini:</p>
        <table class="data-table">
          <tr><td>Nama</td><td>:</td><td>${d.nama_ttd || '...'}</td></tr>
          <tr><td>NIP</td><td>:</td><td>${d.nip_ttd || '...'}</td></tr>
          <tr><td>Jabatan</td><td>:</td><td>${d.jabatan_ttd || 'Kepala Sekolah'}</td></tr>
          <tr><td>Sekolah</td><td>:</td><td>${d.nama_sekolah}</td></tr>
        </table>
        <p class="isi-surat">Menerangkan dengan sesungguhnya bahwa:</p>
        <table class="data-table">
          <tr><td>Nama Siswa</td><td>:</td><td><strong>${d.nama_siswa || '...'}</strong></td></tr>
          <tr><td>NIS / NISN</td><td>:</td><td>${d.nis || '...'}</td></tr>
          <tr><td>Kelas</td><td>:</td><td>${d.kelas || '...'}</td></tr>
          <tr><td>Sekolah</td><td>:</td><td>${d.nama_sekolah}</td></tr>
        </table>
        <p class="isi-surat">Adalah benar-benar peserta didik aktif di ${d.nama_sekolah} Tahun Pelajaran ${tahunAjaran()} dan memerlukan surat keterangan ini untuk keperluan <strong>${d.keperluan || '...'}</strong>.</p>
        ${tambahan}
        <p class="isi-surat">Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.</p>
        ${ttdHtml(d)}
      `;
    }
  },

  // ─────────────────────────────────────
  //  2. SURAT UNDANGAN
  // ─────────────────────────────────────
  undangan: {
    nama: 'Surat Undangan',
    deskripsi: 'Buat surat undangan kegiatan atau rapat',
    kode: 'SU',
    fields: [
      { id: 'kepada', label: 'Kepada (Yth.)', type: 'text', placeholder: 'Orang Tua / Wali Murid Kelas X' },
      { id: 'acara', label: 'Nama Acara / Kegiatan', type: 'text', placeholder: 'Rapat Komite Sekolah Tahun 2025' },
      { id: 'hari_tanggal', label: 'Hari, Tanggal', type: 'text', placeholder: 'Sabtu, 15 Februari 2025' },
      { id: 'waktu', label: 'Waktu', type: 'text', placeholder: '09.00 WIB s.d. selesai' },
      { id: 'tempat', label: 'Tempat', type: 'text', placeholder: 'Aula SMA Negeri 1 Yogyakarta' },
      { id: 'agenda', label: 'Agenda Kegiatan', type: 'textarea', placeholder: '1. Pembukaan\n2. Laporan kegiatan\n3. Diskusi dan penutup' },
    ],
    generate(d) {
      const agendaHtml = (d.agenda || '').split('\n')
        .map(a => a.trim()).filter(Boolean)
        .map(a => `<li>${a}</li>`).join('');
      return `
        <div class="kop-surat">${kopHtml(d)}</div>
        <br/>
        <table style="width:100%; font-size:13px; margin-bottom:10px;">
          <tr>
            <td style="width:80px;">Nomor</td><td style="width:10px;">:</td>
            <td>${d.nomor_surat}</td>
          </tr>
          <tr><td>Lampiran</td><td>:</td><td>-</td></tr>
          <tr><td>Perihal</td><td>:</td><td><strong>Undangan ${d.acara || '...'}</strong></td></tr>
        </table>
        <p>Kepada Yth.<br/><strong>${d.kepada || '...'}</strong><br/>di tempat</p>
        <br/>
        <p class="pembuka"><em>Assalamu'alaikum Wr. Wb.</em></p>
        <p class="isi-surat">Dengan hormat, dalam rangka ${d.acara || '...'}, kami mengundang Bapak/Ibu untuk hadir dalam kegiatan berikut:</p>
        <table class="data-table" style="margin: 14px 0;">
          <tr><td>Hari, Tanggal</td><td>:</td><td>${d.hari_tanggal || '...'}</td></tr>
          <tr><td>Waktu</td><td>:</td><td>${d.waktu || '...'}</td></tr>
          <tr><td>Tempat</td><td>:</td><td>${d.tempat || '...'}</td></tr>
        </table>
        ${agendaHtml ? `<p class="isi-surat">Agenda kegiatan:</p><ol style="margin-left:20px; margin-bottom:10px;">${agendaHtml}</ol>` : ''}
        <p class="isi-surat">Mengingat pentingnya acara tersebut, kami berharap Bapak/Ibu dapat hadir tepat waktu. Atas perhatian dan kehadiran Bapak/Ibu, kami ucapkan terima kasih.</p>
        <p><em>Wassalamu'alaikum Wr. Wb.</em></p>
        ${ttdHtml(d)}
      `;
    }
  },

  // ─────────────────────────────────────
  //  3. SURAT PERMOHONAN
  // ─────────────────────────────────────
  permohonan: {
    nama: 'Surat Permohonan',
    deskripsi: 'Buat surat permohonan resmi ke instansi lain',
    kode: 'SP',
    fields: [
      { id: 'kepada', label: 'Ditujukan Kepada', type: 'text', placeholder: 'Kepala Dinas Pendidikan Kota Yogyakarta' },
      { id: 'perihal', label: 'Perihal Permohonan', type: 'text', placeholder: 'Permohonan Bantuan Dana Operasional' },
      { id: 'isi_permohonan', label: 'Isi Permohonan', type: 'textarea', placeholder: 'Dalam rangka mendukung kegiatan belajar mengajar, kami mengajukan permohonan...' },
      { id: 'tujuan', label: 'Tujuan / Manfaat', type: 'textarea', placeholder: 'Dana yang diperoleh akan digunakan untuk...' },
    ],
    generate(d) {
      return `
        <div class="kop-surat">${kopHtml(d)}</div>
        <br/>
        <table style="width:100%; font-size:13px; margin-bottom:10px;">
          <tr><td style="width:80px;">Nomor</td><td style="width:10px;">:</td><td>${d.nomor_surat}</td></tr>
          <tr><td>Lampiran</td><td>:</td><td>1 (satu) berkas</td></tr>
          <tr><td>Perihal</td><td>:</td><td><strong>${d.perihal || '...'}</strong></td></tr>
        </table>
        <p>Kepada Yth.<br/><strong>${d.kepada || '...'}</strong><br/>di tempat</p>
        <br/>
        <p class="pembuka">Dengan hormat,</p>
        <p class="isi-surat">Yang bertanda tangan di bawah ini, ${d.jabatan_ttd || 'Kepala Sekolah'} ${d.nama_sekolah}, mengajukan permohonan kepada Bapak/Ibu sebagai berikut:</p>
        <p class="isi-surat">${d.isi_permohonan || '...'}</p>
        ${d.tujuan ? `<p class="isi-surat">${d.tujuan}</p>` : ''}
        <p class="isi-surat">Demikian permohonan ini kami sampaikan. Besar harapan kami agar permohonan ini dapat dikabulkan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.</p>
        ${ttdHtml(d)}
      `;
    }
  },

  // ─────────────────────────────────────
  //  4. SURAT TUGAS GURU
  // ─────────────────────────────────────
  tugas: {
    nama: 'Surat Tugas Guru',
    deskripsi: 'Buat surat tugas untuk guru atau staf sekolah',
    kode: 'ST',
    fields: [
      { id: 'nama_guru', label: 'Nama Guru / Staf', type: 'text', placeholder: 'Siti Rahmawati, S.Pd.' },
      { id: 'nip_guru', label: 'NIP Guru', type: 'text', placeholder: '198503152010012005' },
      { id: 'jabatan_guru', label: 'Jabatan / Mata Pelajaran', type: 'text', placeholder: 'Guru Matematika' },
      { id: 'tugas', label: 'Ditugaskan Untuk', type: 'text', placeholder: 'Mengikuti Pelatihan Kurikulum Merdeka' },
      { id: 'penyelenggara', label: 'Penyelenggara', type: 'text', placeholder: 'Dinas Pendidikan Provinsi DIY' },
      { id: 'tanggal_tugas', label: 'Tanggal Pelaksanaan', type: 'text', placeholder: '20-22 Februari 2025' },
      { id: 'tempat_tugas', label: 'Tempat Pelaksanaan', type: 'text', placeholder: 'Hotel Grand Inna Malioboro, Yogyakarta' },
    ],
    generate(d) {
      return `
        <div class="kop-surat">${kopHtml(d)}</div>
        <div class="surat-judul">
          <div class="surat-judul-teks">Surat Tugas</div>
        </div>
        <div class="surat-nomor">Nomor: ${d.nomor_surat}</div>
        <p class="pembuka">Yang bertanda tangan di bawah ini:</p>
        <table class="data-table">
          <tr><td>Nama</td><td>:</td><td>${d.nama_ttd || '...'}</td></tr>
          <tr><td>NIP</td><td>:</td><td>${d.nip_ttd || '...'}</td></tr>
          <tr><td>Jabatan</td><td>:</td><td>${d.jabatan_ttd || 'Kepala Sekolah'}</td></tr>
        </table>
        <p class="isi-surat">Menugaskan kepada:</p>
        <table class="data-table">
          <tr><td>Nama</td><td>:</td><td><strong>${d.nama_guru || '...'}</strong></td></tr>
          <tr><td>NIP</td><td>:</td><td>${d.nip_guru || '-'}</td></tr>
          <tr><td>Jabatan</td><td>:</td><td>${d.jabatan_guru || '...'}</td></tr>
        </table>
        <p class="isi-surat">Untuk melaksanakan tugas sebagai berikut:</p>
        <table class="data-table" style="margin:12px 0;">
          <tr><td>Tugas</td><td>:</td><td><strong>${d.tugas || '...'}</strong></td></tr>
          <tr><td>Penyelenggara</td><td>:</td><td>${d.penyelenggara || '...'}</td></tr>
          <tr><td>Tanggal</td><td>:</td><td>${d.tanggal_tugas || '...'}</td></tr>
          <tr><td>Tempat</td><td>:</td><td>${d.tempat_tugas || '...'}</td></tr>
        </table>
        <p class="isi-surat">Segala biaya yang timbul akibat pelaksanaan surat tugas ini dibebankan pada anggaran yang relevan.</p>
        <p class="isi-surat">Demikian surat tugas ini dibuat untuk dapat dilaksanakan dengan penuh tanggung jawab.</p>
        ${ttdHtml(d)}
      `;
    }
  },

  // ─────────────────────────────────────
  //  5. SURAT EDARAN
  // ─────────────────────────────────────
  edaran: {
    nama: 'Surat Edaran',
    deskripsi: 'Buat surat edaran untuk warga sekolah',
    kode: 'SE',
    fields: [
      { id: 'kepada', label: 'Kepada', type: 'text', placeholder: 'Seluruh Peserta Didik SMA Negeri 1 Yogyakarta' },
      { id: 'perihal', label: 'Perihal', type: 'text', placeholder: 'Jadwal Pelaksanaan Ujian Akhir Semester' },
      { id: 'latar_belakang', label: 'Latar Belakang / Dasar', type: 'textarea', placeholder: 'Sehubungan dengan akan dilaksanakannya Ujian Akhir Semester Genap...' },
      { id: 'isi_edaran', label: 'Isi Edaran / Ketentuan', type: 'textarea', placeholder: '1. Ujian dilaksanakan mulai tanggal...\n2. Siswa wajib hadir 15 menit sebelum...\n3. Dilarang membawa...' },
    ],
    generate(d) {
      const isiHtml = (d.isi_edaran || '').split('\n')
        .map(a => a.trim()).filter(Boolean)
        .map(a => `<li style="margin-bottom:4px;">${a}</li>`).join('');
      return `
        <div class="kop-surat">${kopHtml(d)}</div>
        <div class="surat-judul">
          <div class="surat-judul-teks">Surat Edaran</div>
        </div>
        <div class="surat-nomor">Nomor: ${d.nomor_surat}</div>
        <table style="width:100%; font-size:13px; margin-bottom:14px;">
          <tr><td style="width:80px;">Kepada</td><td style="width:10px;">:</td><td>${d.kepada || 'Yth. Seluruh Warga Sekolah'}</td></tr>
          <tr><td>Perihal</td><td>:</td><td><strong>${d.perihal || '...'}</strong></td></tr>
        </table>
        <p class="pembuka">${d.latar_belakang || 'Dengan hormat,'}</p>
        ${isiHtml ? `<p class="isi-surat">Sehubungan dengan hal tersebut, kami sampaikan ketentuan sebagai berikut:</p><ol style="margin-left:20px; margin-bottom:12px;">${isiHtml}</ol>` : ''}
        <p class="isi-surat">Demikian surat edaran ini kami sampaikan untuk menjadi perhatian dan dilaksanakan sebagaimana mestinya. Atas perhatian dan kerja sama semua pihak, kami ucapkan terima kasih.</p>
        ${ttdHtml(d)}
      `;
    }
  }

};

// ─────────────────────────────────────
//  HELPER FUNCTIONS
// ─────────────────────────────────────

function kopHtml(d) {
  const logoKiri = d.logo_kiri
    ? `<img src="${d.logo_kiri}" style="width:70px; height:70px; object-fit:contain;" alt="logo kiri"/>`
    : `<div style="width:70px; height:70px;"></div>`;

  const logoKanan = d.logo_kanan
    ? `<img src="${d.logo_kanan}" style="width:70px; height:70px; object-fit:contain;" alt="logo kanan"/>`
    : `<div style="width:70px; height:70px;"></div>`;

  const dinas = d.dinas_sekolah
    ? `<div style="font-size:12px; font-weight:normal; text-transform:uppercase; letter-spacing:0.3px;">${d.dinas_sekolah}</div>`
    : '';

  const website = d.website_sekolah
    ? `<div style="font-size:11px;">Website: ${d.website_sekolah}</div>` : '';

  return `
    <table style="width:100%; border-collapse:collapse;">
      <tr>
        <td style="width:80px; text-align:center; vertical-align:middle;">${logoKiri}</td>
        <td style="text-align:center; vertical-align:middle; padding: 0 8px;">
          ${dinas}
          <div class="kop-nama-sekolah">${d.nama_sekolah}</div>
          <div class="kop-alamat">${d.alamat_sekolah}</div>
          <div class="kop-alamat">Telp. ${d.telp_sekolah} &nbsp;|&nbsp; Email: ${d.email_sekolah}</div>
          ${website}
        </td>
        <td style="width:80px; text-align:center; vertical-align:middle;">${logoKanan}</td>
      </tr>
    </table>
  `;
}

function ttdHtml(d) {
  const tgl = d.tanggal_surat
    ? new Date(d.tanggal_surat).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    : '...';
  return `
    <div class="ttd-area">
      <div class="ttd-kanan">
        <p>${d.tempat_ttd || 'Yogyakarta'}, ${tgl}</p>
        <p>${d.jabatan_ttd || 'Kepala Sekolah'},</p>
        <br/><br/><br/>
        <p class="ttd-nama">${d.nama_ttd || '...'}</p>
        <p class="ttd-nip">NIP. ${d.nip_ttd || '...'}</p>
      </div>
    </div>
  `;
}

function tahunAjaran() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  return m >= 7 ? `${y}/${y+1}` : `${y-1}/${y}`;
}
