// =====================================================
//  APP.JS — SuratKu dengan Firebase
// =====================================================

// ── Firebase Config ───────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyC1C2aIAnhQajyHmQd6reXjc49kZNLgZxQ",
  authDomain: "surat-spenaka.firebaseapp.com",
  projectId: "surat-spenaka",
  storageBucket: "surat-spenaka.firebasestorage.app",
  messagingSenderId: "383411406690",
  appId: "1:383411406690:web:cb8142e75ba53f1da44e3b"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// ── State ─────────────────────────────────────────
let currentType    = 'keterangan';
let settings       = {};
let nomorCounters  = {};
let arsipData      = [];    // cache untuk filter lokal
let currentArsipId = null;  // ID dokumen Firestore yang sedang dibuka

// ── Init ──────────────────────────────────────────
window.addEventListener('DOMContentLoaded', async () => {
  setSyncStatus('loading');
  await loadSettingsFromFirebase();
  loadCounters();
  setToday();
  renderNavActive('keterangan');
  renderFields('keterangan');
  updateNomor();
  setSyncStatus('ok');

  document.querySelectorAll('.nav-item[data-type]').forEach(btn => {
    btn.addEventListener('click', () => switchType(btn.dataset.type));
  });
  document.querySelector('.nav-item[data-view="arsip"]').addEventListener('click', () => {
    showView('arsip');
    loadArsip();
  });

  document.getElementById('modal-settings').addEventListener('click', e => { if (e.target.id === 'modal-settings') closeSettings(); });
  document.getElementById('modal-arsip-detail').addEventListener('click', e => { if (e.target.id === 'modal-arsip-detail') closeArsipDetail(); });
});

// ── Sync Status ───────────────────────────────────
function setSyncStatus(state) {
  const el = document.getElementById('sync-status');
  if (state === 'ok')      { el.textContent = '⬤ Tersambung ke cloud'; el.className = 'sync-status ok'; }
  else if (state === 'err'){ el.textContent = '⬤ Gagal terhubung';     el.className = 'sync-status err'; }
  else                     { el.textContent = '⬤ Menghubungkan...';    el.className = 'sync-status'; }
}

// ── View Switcher ─────────────────────────────────
function showView(view) {
  document.getElementById('view-form').style.display  = view === 'form'  ? 'flex' : 'none';
  document.getElementById('view-arsip').style.display = view === 'arsip' ? 'flex' : 'none';
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  if (view === 'arsip') document.querySelector('.nav-item[data-view="arsip"]').classList.add('active');
}

function switchType(type) {
  showView('form');
  currentType = type;
  currentArsipId = null;
  renderNavActive(type);
  renderFields(type);
  updateNomor();
  document.getElementById('form-title').textContent = TEMPLATES[type].nama;
  document.getElementById('form-desc').textContent  = TEMPLATES[type].deskripsi;
  resetPreview();
}

function renderNavActive(type) {
  document.querySelectorAll('.nav-item[data-type]').forEach(b => b.classList.toggle('active', b.dataset.type === type));
}

function renderFields(type) {
  const container = document.getElementById('dynamic-fields');
  container.innerHTML = TEMPLATES[type].fields.map(f => {
    const el = f.type === 'textarea'
      ? `<textarea id="f_${f.id}" placeholder="${f.placeholder||''}"></textarea>`
      : `<input type="${f.type}" id="f_${f.id}" placeholder="${f.placeholder||''}"/>`;
    return `<div class="form-group"><label>${f.label}</label>${el}</div>`;
  }).join('');
}

function resetPreview() {
  document.getElementById('surat-preview').innerHTML = `
    <div class="preview-placeholder">
      <div class="placeholder-icon">📄</div>
      <p>Isi formulir dan klik<br/><strong>Preview</strong> untuk melihat surat</p>
    </div>`;
}

// ── Nomor Surat ───────────────────────────────────
function updateNomor() {
  const tpl        = TEMPLATES[currentType];
  const tahun      = document.getElementById('tahun-surat').value || new Date().getFullYear();
  const kodeSekolah= settings.kode_surat || '421';
  const nomorInput = document.getElementById('nomor-urut');
  const key        = `${currentType}_${tahun}`;
  if (!nomorCounters[key]) nomorCounters[key] = settings.nomor_awal || 1;
  if (!nomorInput.value)   nomorInput.value   = nomorCounters[key];
  const nomor     = String(nomorInput.value).padStart(3, '0');
  const formatted = `${nomor}/${kodeSekolah}/${tpl.kode}/${tahun}`;
  document.getElementById('display-nomor').textContent = formatted;
  return formatted;
}

function incrementCounter() {
  const tahun = document.getElementById('tahun-surat').value || new Date().getFullYear();
  const key   = `${currentType}_${tahun}`;
  nomorCounters[key] = (nomorCounters[key] || 1) + 1;
  saveCounters();
  document.getElementById('nomor-urut').value = '';
  updateNomor();
}

function setToday() {
  document.getElementById('tanggal-surat').value = new Date().toISOString().split('T')[0];
  document.getElementById('tahun-surat').value   = new Date().getFullYear();
}

// ── Collect Form Data ─────────────────────────────
// ── Data kop surat (selalu dari pengaturan terbaru) ─
function dataKop() {
  return {
    pemerintah_sekolah: settings.pemerintah ?? 'PEMERINTAH KABUPATEN MAGELANG',
    dinas_sekolah:      settings.dinas          || '',
    nama_sekolah:       settings.nama_sekolah   || 'NAMA SEKOLAH',
    alamat_sekolah:     settings.alamat         || '',
    kodepos_sekolah:    settings.kodepos        || '',
    telp_sekolah:       settings.telp           || '',
    email_sekolah:      settings.email          || '',
    website_sekolah:    settings.website        || '',
    logo_kiri:          settings.logo_kiri      || '',
    logo_kanan:         settings.logo_kanan     || '',
    font:               settings.font           || 'bawaan',
  };
}

// ── Tanda tangan tambahan (opsional) ──────────────
const MAKS_TTD_TAMBAHAN = 5;

function posisiTtdBerikutnya() {
  // Sarankan posisi yang paling jarang dipakai agar tanda tangan tersebar rata (kiri, tengah, kanan)
  const hitung = { kiri: 0, tengah: 0, kanan: 0 };
  hitung[document.getElementById('ttd-posisi').value]++;
  document.querySelectorAll('#ttd-tambahan-list [data-f="posisi"]').forEach(s => hitung[s.value]++);
  return ['kiri', 'tengah', 'kanan'].reduce((terbaik, p) => hitung[p] < hitung[terbaik] ? p : terbaik, 'kiri');
}

function tambahTtd(data) {
  const list = document.getElementById('ttd-tambahan-list');
  if (list.children.length >= MAKS_TTD_TAMBAHAN) {
    showToast(`Maksimal ${MAKS_TTD_TAMBAHAN} tanda tangan tambahan`, 'error');
    return;
  }
  data = data || {};
  const posisi = data.posisi || posisiTtdBerikutnya();   // hitung sebelum kartu baru ditambahkan

  const card = document.createElement('div');
  card.className = 'ttd-card';
  card.innerHTML = `
    <div class="ttd-card-head">
      <span class="ttd-card-judul"></span>
      <button type="button" class="btn-hapus-ttd" onclick="hapusTtd(this)" title="Hapus tanda tangan ini">✕ Hapus</button>
    </div>
    <div class="form-group">
      <label>Teks di atas jabatan <span class="opsional">(opsional, mis. Mengetahui,)</span></label>
      <input type="text" data-f="atas" placeholder="Mengetahui,"/>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Jabatan</label><input type="text" data-f="jabatan" placeholder="Ketua Komite"/></div>
      <div class="form-group"><label>Posisi</label>
        <select data-f="posisi">
          <option value="kiri">Kiri</option>
          <option value="tengah">Tengah</option>
          <option value="kanan">Kanan</option>
        </select>
      </div>
    </div>
    <div class="form-group"><label>Nama</label><input type="text" data-f="nama" placeholder="Nama lengkap beserta gelar"/></div>
    <div class="form-group"><label>NIP <span class="opsional">(kosongkan jika tidak ada)</span></label><input type="text" data-f="nip"/></div>`;
  list.appendChild(card);

  // isi nilai lewat DOM (bukan lewat string HTML) agar aman dari karakter khusus
  ['atas', 'jabatan', 'nama', 'nip'].forEach(k => { card.querySelector(`[data-f="${k}"]`).value = data[k] || ''; });
  card.querySelector('[data-f="posisi"]').value = posisi;
  segarkanDaftarTtd();
}

function hapusTtd(tombol) {
  tombol.closest('.ttd-card').remove();
  segarkanDaftarTtd();
}

function segarkanDaftarTtd() {
  const kartu = document.querySelectorAll('#ttd-tambahan-list .ttd-card');
  kartu.forEach((k, i) => { k.querySelector('.ttd-card-judul').textContent = `Tanda tangan tambahan ${i + 1}`; });
  const tombol = document.getElementById('btn-tambah-ttd');
  const penuh = kartu.length >= MAKS_TTD_TAMBAHAN;
  tombol.disabled = penuh;
  tombol.textContent = penuh ? `Batas ${MAKS_TTD_TAMBAHAN} tanda tangan tambahan tercapai` : '➕ Tambah Tanda Tangan';
}

function ambilTtdTambahan() {
  return [...document.querySelectorAll('#ttd-tambahan-list .ttd-card')].map(k => {
    const v = f => k.querySelector(`[data-f="${f}"]`).value.trim();
    return { atas: v('atas'), jabatan: v('jabatan'), nama: v('nama'), nip: v('nip'), posisi: v('posisi') };
  }).filter(s => s.nama || s.jabatan);
}

function setTtdTambahan(daftar) {
  document.getElementById('ttd-tambahan-list').innerHTML = '';
  (daftar || []).forEach(s => tambahTtd(s));
  segarkanDaftarTtd();
}

function collectData() {
  const data = {
    jenis_surat:    currentType,
    ...dataKop(),
    nomor_surat:    updateNomor(),
    tempat_ttd:     document.getElementById('tempat-ttd').value,
    tanggal_surat:  document.getElementById('tanggal-surat').value,
    jabatan_ttd:    document.getElementById('jabatan-ttd').value,
    nama_ttd:       document.getElementById('nama-ttd').value,
    nip_ttd:        document.getElementById('nip-ttd').value,
    ttd_posisi:     document.getElementById('ttd-posisi').value,
    ttd_rata:       document.getElementById('ttd-rata').value,
    ttd_ruang:      document.getElementById('ttd-ruang').value,
    ttd_tambahan:   ambilTtdTambahan(),
  };
  TEMPLATES[currentType].fields.forEach(f => {
    const el = document.getElementById(`f_${f.id}`);
    if (el) data[f.id] = el.value;
  });
  return data;
}

// ── Preview & Cetak ───────────────────────────────
function generatePreview() {
  const data = collectData();
  document.getElementById('surat-preview').innerHTML = TEMPLATES[currentType].generate(data);
}

function cetakSurat() {
  generatePreview();
  const html = document.getElementById('surat-preview').innerHTML;
  document.getElementById('print-area').innerHTML = `<div class="surat-preview">${html}</div>`;
  document.getElementById('print-area').style.display = 'block';
  setTimeout(() => {
    window.print();
    document.getElementById('print-area').style.display = 'none';
    incrementCounter();
  }, 200);
}

// ── Simpan ke Firestore ───────────────────────────
async function simpanSurat(danaCetak = false) {
  const data = collectData();
  // Jangan simpan base64 logo ke Firestore (sudah ada di settings)
  const { logo_kiri, logo_kanan, ...dataToSave } = data;
  dataToSave.label_utama   = TEMPLATES[currentType].labelUtama(data);
  dataToSave.tanggal_dibuat= firebase.firestore.FieldValue.serverTimestamp();
  dataToSave.tahun_ajaran  = tahunAjaran();

  try {
    if (currentArsipId) {
      // Update dokumen yang sudah ada
      await db.collection('surat').doc(currentArsipId).update(dataToSave);
      showToast('✅ Surat berhasil diperbarui', 'success');
    } else {
      // Dokumen baru
      const ref = await db.collection('surat').add(dataToSave);
      currentArsipId = ref.id;
      showToast('✅ Surat berhasil disimpan ke arsip', 'success');
      incrementCounter();
    }
    if (danaCetak) cetakSurat();
  } catch (e) {
    console.error(e);
    showToast('❌ Gagal menyimpan: ' + e.message, 'error');
  }
}

// ── Arsip ─────────────────────────────────────────
async function loadArsip() {
  document.getElementById('arsip-list').innerHTML = '<div class="arsip-loading">Memuat arsip dari cloud...</div>';
  document.getElementById('filter-cari').value = '';

  try {
    let query = db.collection('surat').orderBy('tanggal_dibuat', 'desc').limit(200);
    const jenis = document.getElementById('filter-jenis').value;
    if (jenis) query = db.collection('surat').where('jenis_surat','==',jenis).orderBy('tanggal_dibuat','desc').limit(200);

    const snapshot = await query.get();
    arsipData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    renderArsip(arsipData);
    document.getElementById('arsip-info').textContent = `${arsipData.length} surat tersimpan di cloud`;
  } catch (e) {
    console.error(e);
    document.getElementById('arsip-list').innerHTML = '<div class="arsip-loading">❌ Gagal memuat arsip. Periksa koneksi.</div>';
  }
}

function renderArsip(list) {
  const container = document.getElementById('arsip-list');
  if (!list.length) {
    container.innerHTML = '<div class="arsip-empty">📂 Belum ada surat tersimpan</div>';
    return;
  }
  const badgeClass = { keterangan:'badge-keterangan', undangan:'badge-undangan', permohonan:'badge-permohonan', tugas:'badge-tugas', edaran:'badge-edaran' };
  container.innerHTML = list.map(item => {
    const tpl     = TEMPLATES[item.jenis_surat] || {};
    const badge   = badgeClass[item.jenis_surat] || '';
    const label   = item.label_utama || '—';
    const nomor   = item.nomor_surat || '—';
    const tgl     = item.tanggal_dibuat?.toDate
      ? item.tanggal_dibuat.toDate().toLocaleDateString('id-ID', {day:'numeric', month:'long', year:'numeric'})
      : '—';
    return `
      <div class="arsip-card" onclick="bukaSurat('${item.id}')">
        <div class="arsip-card-top">
          <span class="arsip-jenis-badge ${badge}">${tpl.nama||item.jenis_surat}</span>
          <span class="arsip-nomor">${nomor}</span>
        </div>
        <div class="arsip-nama">${label}</div>
        <div class="arsip-tanggal">📅 ${tgl}</div>
        <div class="arsip-aksi">
          <button class="btn-arsip-edit"  onclick="event.stopPropagation(); editSuratLangsung('${item.id}')">✏️ Edit</button>
          <button class="btn-arsip-cetak" onclick="event.stopPropagation(); cetakSuratArsip('${item.id}')">🖨 Cetak</button>
        </div>
      </div>`;
  }).join('');
}

function filterArsipLocal() {
  const kata = document.getElementById('filter-cari').value.toLowerCase();
  if (!kata) { renderArsip(arsipData); return; }
  const filtered = arsipData.filter(s =>
    (s.label_utama  || '').toLowerCase().includes(kata) ||
    (s.nomor_surat  || '').toLowerCase().includes(kata) ||
    (s.nama_siswa   || '').toLowerCase().includes(kata) ||
    (s.nama_guru    || '').toLowerCase().includes(kata) ||
    (s.perihal      || '').toLowerCase().includes(kata)
  );
  renderArsip(filtered);
  document.getElementById('arsip-info').textContent = `${filtered.length} dari ${arsipData.length} surat`;
}

// ── Buka Detail Arsip ─────────────────────────────
async function bukaSurat(id) {
  try {
    const doc  = await db.collection('surat').doc(id).get();
    const data = { id: doc.id, ...doc.data(), ...dataKop() };
    const tpl  = TEMPLATES[data.jenis_surat];
    document.getElementById('arsip-detail-judul').textContent = `${tpl?.nama||data.jenis_surat} — ${data.label_utama||''}`;
    document.getElementById('arsip-surat-preview').innerHTML  = tpl ? tpl.generate(data) : '<p>Template tidak ditemukan.</p>';
    currentArsipId = id;
    document.getElementById('modal-arsip-detail').style.display = 'flex';
  } catch(e) {
    showToast('❌ Gagal membuka surat', 'error');
  }
}

function closeArsipDetail() {
  document.getElementById('modal-arsip-detail').style.display = 'none';
  currentArsipId = null;
}

function cetakDariArsip() {
  const html = document.getElementById('arsip-surat-preview').innerHTML;
  document.getElementById('print-area').innerHTML = `<div class="surat-preview">${html}</div>`;
  document.getElementById('print-area').style.display = 'block';
  setTimeout(() => { window.print(); document.getElementById('print-area').style.display = 'none'; }, 200);
}

async function cetakSuratArsip(id) {
  try {
    const doc  = await db.collection('surat').doc(id).get();
    const data = { ...doc.data(), ...dataKop() };
    const html = TEMPLATES[data.jenis_surat]?.generate(data) || '';
    document.getElementById('print-area').innerHTML = `<div class="surat-preview">${html}</div>`;
    document.getElementById('print-area').style.display = 'block';
    setTimeout(() => { window.print(); document.getElementById('print-area').style.display = 'none'; }, 200);
  } catch(e) {
    showToast('❌ Gagal mencetak', 'error');
  }
}

// ── Edit dari Arsip ───────────────────────────────
async function editSuratLangsung(id) {
  await isiFormDariArsip(id);
}

async function editDariArsip() {
  if (!currentArsipId) return;
  await isiFormDariArsip(currentArsipId);
  closeArsipDetail();
}

async function isiFormDariArsip(id) {
  try {
    const doc  = await db.collection('surat').doc(id).get();
    const data = doc.data();
    const type = data.jenis_surat;
    currentArsipId = id;

    // Pindah ke form
    showView('form');
    switchType(type);

    // Isi field umum
    const nomParts = (data.nomor_surat||'').split('/');
    document.getElementById('nomor-urut').value  = nomParts[0] ? parseInt(nomParts[0]) : '';
    document.getElementById('tahun-surat').value = nomParts[3] || new Date().getFullYear();
    document.getElementById('tempat-ttd').value  = data.tempat_ttd  || '';
    document.getElementById('tanggal-surat').value = data.tanggal_surat || '';
    document.getElementById('jabatan-ttd').value = data.jabatan_ttd || '';
    document.getElementById('nama-ttd').value    = data.nama_ttd    || '';
    document.getElementById('nip-ttd').value     = data.nip_ttd     || '';
    document.getElementById('ttd-posisi').value  = data.ttd_posisi || 'kanan';
    document.getElementById('ttd-rata').value    = data.ttd_rata   || 'kiri';
    document.getElementById('ttd-ruang').value   = data.ttd_ruang  || 'sedang';
    setTtdTambahan(data.ttd_tambahan || []);
    updateNomor();

    // Isi dynamic fields
    TEMPLATES[type].fields.forEach(f => {
      const el = document.getElementById(`f_${f.id}`);
      if (el) el.value = data[f.id] || '';
    });

    generatePreview();
    showToast('✏️ Surat dibuka untuk diedit', 'success');
  } catch(e) {
    showToast('❌ Gagal membuka untuk edit', 'error');
  }
}

async function hapusSurat() {
  if (!currentArsipId) return;
  if (!confirm('Hapus surat ini dari arsip secara permanen?')) return;
  try {
    await db.collection('surat').doc(currentArsipId).delete();
    closeArsipDetail();
    showToast('🗑 Surat dihapus dari arsip', 'success');
    loadArsip();
  } catch(e) {
    showToast('❌ Gagal menghapus', 'error');
  }
}

// ── Logo dari GitHub ──────────────────────────────
// Logo dibaca otomatis dari folder images/ di repositori yang sama.
// Nama file wajib: logo-kiri.png dan logo-kanan.png
// Tambahkan ?v=... agar browser tidak pakai cache lama setelah logo diganti.
function getLogoUrl(sisi) {
  const base = window.location.href.replace(/\/[^/]*$/, '');
  return `${base}/images/logo-${sisi}.png?v=${Date.now()}`;
}

async function loadLogos() {
  for (const sisi of ['kiri', 'kanan']) {
    const url = getLogoUrl(sisi);
    const img = new Image();
    await new Promise(resolve => {
      img.onload  = () => { settings[`logo_${sisi}`] = url; resolve(); };
      img.onerror = () => { settings[`logo_${sisi}`] = '';  resolve(); };
      img.src = url;
    });
  }
}

function refreshLogoPreview() {
  for (const sisi of ['kiri', 'kanan']) {
    const url = getLogoUrl(sisi);
    const img = document.getElementById(`preview-logo-${sisi}`);
    const ph  = document.getElementById(`placeholder-logo-${sisi}`);
    const test = new Image();
    test.onload  = () => { img.src = url; img.style.display = 'block'; ph.style.display = 'none'; };
    test.onerror = () => { img.src = '';  img.style.display = 'none';  ph.style.display = 'flex'; };
    test.src = url;
  }
  showToast('🔄 Preview logo diperbarui', '');
}

// ── Settings ──────────────────────────────────────
async function loadSettingsFromFirebase() {
  try {
    const doc = await db.collection('config').doc('sekolah').get();
    if (doc.exists) settings = doc.data();
    terapkanFont();
    // Selalu muat logo dari GitHub (bukan dari Firestore)
    await loadLogos();
    setSyncStatus('ok');
  } catch(e) {
    console.error('Load settings error:', e);
    setSyncStatus('err');
  }
}

// ── Font surat ────────────────────────────────────
// Satu pilihan font untuk seluruh surat (kop + isi). 'bawaan' = kop Arial, isi Times New Roman.
// Font isi dipasang lewat variabel CSS (--font-isi) sehingga berlaku di preview, arsip, dan cetak.
// Font kop dibaca langsung oleh kopHtml() dari data surat (d.font).
function terapkanFont() {
  document.documentElement.style.setProperty('--font-isi', stackFont(pasangFont(settings.font).isi, 'Times New Roman'));
}

function isiPilihanFont() {
  const pilihan = document.getElementById('set-font');
  pilihan.value = (settings.font && DAFTAR_FONT[settings.font]) ? settings.font : 'bawaan';
}

function openSettings() {
  document.getElementById('modal-settings').style.display = 'flex';
  document.getElementById('set-dinas').value        = settings.dinas        || '';
  document.getElementById('set-pemerintah').value   = settings.pemerintah ?? 'PEMERINTAH KABUPATEN MAGELANG';
  document.getElementById('set-kodepos').value      = settings.kodepos     || '';
  document.getElementById('set-nama-sekolah').value = settings.nama_sekolah || '';
  document.getElementById('set-alamat').value       = settings.alamat       || '';
  document.getElementById('set-telp').value         = settings.telp         || '';
  document.getElementById('set-email').value        = settings.email        || '';
  document.getElementById('set-website').value      = settings.website      || '';
  document.getElementById('set-kode').value         = settings.kode_surat   || '421';
  document.getElementById('set-nomor-awal').value   = settings.nomor_awal   || 1;
  document.getElementById('settings-status').textContent = '';
  // Tampilkan preview logo saat ini
  refreshLogoPreview();
  isiPilihanFont();
}

function closeSettings() {
  document.getElementById('modal-settings').style.display = 'none';
}

// Jika preview surat sedang tampil, buat ulang agar kop mengikuti pengaturan terbaru
function segarkanPreview() {
  if (document.querySelector('#surat-preview .kop-surat')) generatePreview();
}

async function saveSettings() {
  const statusEl = document.getElementById('settings-status');
  statusEl.textContent = 'Menyimpan...';

  const newSettings = {
    dinas:        document.getElementById('set-dinas').value,
    pemerintah:   document.getElementById('set-pemerintah').value.trim(),
    kodepos:      document.getElementById('set-kodepos').value.trim(),
    font:         document.getElementById('set-font').value,
    nama_sekolah: document.getElementById('set-nama-sekolah').value,
    alamat:       document.getElementById('set-alamat').value,
    telp:         document.getElementById('set-telp').value,
    email:        document.getElementById('set-email').value,
    website:      document.getElementById('set-website').value,
    kode_surat:   document.getElementById('set-kode').value,
    nomor_awal:   parseInt(document.getElementById('set-nomor-awal').value) || 1,
  };

  try {
    await db.collection('config').doc('sekolah').set(newSettings, { merge: true });
    settings = { ...settings, ...newSettings };
    closeSettings();
    terapkanFont();
    segarkanPreview();
    showToast('✅ Pengaturan berhasil disimpan', 'success');
  } catch(e) {
    console.error(e);
    statusEl.textContent = '❌ Gagal menyimpan: ' + e.message;
    showToast('❌ Gagal menyimpan pengaturan', 'error');
  }
}

// ── Counter (localStorage) ────────────────────────
function loadCounters() {
  try { nomorCounters = JSON.parse(localStorage.getItem('suratku_counters') || '{}'); }
  catch { nomorCounters = {}; }
}
function saveCounters() {
  localStorage.setItem('suratku_counters', JSON.stringify(nomorCounters));
}

// ── Toast ─────────────────────────────────────────
function showToast(msg, type = '') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className   = `toast ${type}`;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 3000);
}

// ── Helpers ───────────────────────────────────────
function tahunAjaran() {
  const y = new Date().getFullYear(), m = new Date().getMonth() + 1;
  return m >= 7 ? `${y}/${y+1}` : `${y-1}/${y}`;
}
