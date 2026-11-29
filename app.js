// =====================================================
//  APP.JS — Logika Utama Sistem Surat Sekolah
// =====================================================

// ── State ──────────────────────────────────────────
let currentType = 'keterangan';
let settings = {};
let nomorCounters = {};

// ── Init ───────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  loadCounters();
  setToday();
  renderNavActive('keterangan');
  renderFields('keterangan');
  updateNomor();

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      switchType(btn.dataset.type);
    });
  });
});

// ── Switch Letter Type ─────────────────────────────
function switchType(type) {
  currentType = type;
  renderNavActive(type);
  renderFields(type);
  updateNomor();
  document.getElementById('form-title').textContent = TEMPLATES[type].nama;
  document.getElementById('form-desc').textContent = TEMPLATES[type].deskripsi;
  document.getElementById('surat-preview').innerHTML = `
    <div class="preview-placeholder">
      <div class="placeholder-icon">📄</div>
      <p>Isi formulir dan klik<br/><strong>Lihat Preview</strong> untuk melihat surat</p>
    </div>`;
}

function renderNavActive(type) {
  document.querySelectorAll('.nav-item').forEach(b => {
    b.classList.toggle('active', b.dataset.type === type);
  });
}

// ── Render Dynamic Fields ──────────────────────────
function renderFields(type) {
  const container = document.getElementById('dynamic-fields');
  const fields = TEMPLATES[type].fields;
  container.innerHTML = fields.map(f => {
    if (f.type === 'textarea') {
      return `<div class="form-group">
        <label>${f.label}</label>
        <textarea id="f_${f.id}" placeholder="${f.placeholder || ''}"></textarea>
      </div>`;
    }
    return `<div class="form-group">
      <label>${f.label}</label>
      <input type="${f.type}" id="f_${f.id}" placeholder="${f.placeholder || ''}"/>
    </div>`;
  }).join('');
}

// ── Nomor Surat Otomatis ───────────────────────────
function updateNomor() {
  const tpl = TEMPLATES[currentType];
  const tahun = document.getElementById('tahun-surat').value || new Date().getFullYear();
  const kodeSurat = tpl.kode;
  const kodeSekolah = settings.kode_surat || '421';
  const nomorInput = document.getElementById('nomor-urut');

  const key = `${currentType}_${tahun}`;
  if (!nomorCounters[key]) nomorCounters[key] = settings.nomor_awal || 1;
  if (!nomorInput.value) nomorInput.value = nomorCounters[key];

  const nomor = String(nomorInput.value).padStart(3, '0');
  const formatted = `${nomor}/${kodeSekolah}/${kodeSurat}/${tahun}`;
  document.getElementById('display-nomor').textContent = formatted;
  return formatted;
}

// ── Set Today's Date ───────────────────────────────
function setToday() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('tanggal-surat').value = today;
  document.getElementById('tahun-surat').value = new Date().getFullYear();
}

// ── Collect Form Data ──────────────────────────────
function collectData() {
  const tpl = TEMPLATES[currentType];
  const data = {
    nama_sekolah: settings.nama_sekolah || 'SMA NEGERI 1 YOGYAKARTA',
    dinas_sekolah: settings.dinas || '',
    alamat_sekolah: settings.alamat || 'Jl. Cik Di Tiro No.29, Yogyakarta 55223',
    telp_sekolah: settings.telp || '(0274) 513269',
    email_sekolah: settings.email || 'info@sman1yk.sch.id',
    website_sekolah: settings.website || '',
    logo_kiri: settings.logo_kiri || '',
    logo_kanan: settings.logo_kanan || '',
    nomor_surat: updateNomor(),
    tempat_ttd: document.getElementById('tempat-ttd').value,
    tanggal_surat: document.getElementById('tanggal-surat').value,
    jabatan_ttd: document.getElementById('jabatan-ttd').value,
    nama_ttd: document.getElementById('nama-ttd').value,
    nip_ttd: document.getElementById('nip-ttd').value,
  };

  tpl.fields.forEach(f => {
    const el = document.getElementById(`f_${f.id}`);
    if (el) data[f.id] = el.value;
  });

  return data;
}

// ── Generate Preview ───────────────────────────────
function generatePreview() {
  const data = collectData();
  const html = TEMPLATES[currentType].generate(data);
  document.getElementById('surat-preview').innerHTML = html;
}

// ── Cetak Surat ────────────────────────────────────
function cetakSurat() {
  generatePreview();
  const html = document.getElementById('surat-preview').innerHTML;
  const printArea = document.getElementById('print-area');
  printArea.innerHTML = `<div class="surat-preview">${html}</div>`;
  printArea.style.display = 'block';

  setTimeout(() => {
    window.print();
    printArea.style.display = 'none';
    incrementCounter();
  }, 200);
}

function incrementCounter() {
  const tahun = document.getElementById('tahun-surat').value || new Date().getFullYear();
  const key = `${currentType}_${tahun}`;
  nomorCounters[key] = (nomorCounters[key] || 1) + 1;
  saveCounters();
  document.getElementById('nomor-urut').value = '';
  updateNomor();
}

// ── Logo Upload ────────────────────────────────────
function previewLogo(sisi, input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const base64 = e.target.result;
    const img = document.getElementById(`preview-logo-${sisi}`);
    const ph  = document.getElementById(`placeholder-logo-${sisi}`);
    img.src = base64;
    img.style.display = 'block';
    ph.style.display  = 'none';
    // Simpan sementara ke settings (belum ke localStorage, baru saat Save)
    settings[`logo_${sisi}_temp`] = base64;
  };
  reader.readAsDataURL(file);
}

function hapusLogo(sisi) {
  const img = document.getElementById(`preview-logo-${sisi}`);
  const ph  = document.getElementById(`placeholder-logo-${sisi}`);
  img.src = '';
  img.style.display = 'none';
  ph.style.display  = 'flex';
  settings[`logo_${sisi}_temp`] = '';
  document.getElementById(`input-logo-${sisi}`).value = '';
}

// ── Settings ───────────────────────────────────────
function openSettings() {
  document.getElementById('modal-settings').style.display = 'flex';
  document.getElementById('set-nama-sekolah').value = settings.nama_sekolah || '';
  document.getElementById('set-dinas').value         = settings.dinas || '';
  document.getElementById('set-alamat').value        = settings.alamat || '';
  document.getElementById('set-telp').value          = settings.telp || '';
  document.getElementById('set-email').value         = settings.email || '';
  document.getElementById('set-website').value       = settings.website || '';
  document.getElementById('set-nss').value           = settings.nss || '';
  document.getElementById('set-kode').value          = settings.kode_surat || '421';
  document.getElementById('set-nomor-awal').value    = settings.nomor_awal || 1;

  // Tampilkan logo yang sudah tersimpan
  ['kiri', 'kanan'].forEach(sisi => {
    const src = settings[`logo_${sisi}`] || '';
    const img = document.getElementById(`preview-logo-${sisi}`);
    const ph  = document.getElementById(`placeholder-logo-${sisi}`);
    if (src) {
      img.src = src; img.style.display = 'block'; ph.style.display = 'none';
    } else {
      img.src = ''; img.style.display = 'none'; ph.style.display = 'flex';
    }
  });
}

function closeSettings() {
  document.getElementById('modal-settings').style.display = 'none';
}

function saveSettings() {
  // Ambil logo dari temp jika ada perubahan, atau pertahankan yang lama
  const logoKiri  = settings.logo_kiri_temp  !== undefined ? settings.logo_kiri_temp  : (settings.logo_kiri  || '');
  const logoKanan = settings.logo_kanan_temp !== undefined ? settings.logo_kanan_temp : (settings.logo_kanan || '');

  settings = {
    nama_sekolah: document.getElementById('set-nama-sekolah').value,
    dinas:        document.getElementById('set-dinas').value,
    alamat:       document.getElementById('set-alamat').value,
    telp:         document.getElementById('set-telp').value,
    email:        document.getElementById('set-email').value,
    website:      document.getElementById('set-website').value,
    nss:          document.getElementById('set-nss').value,
    kode_surat:   document.getElementById('set-kode').value,
    nomor_awal:   parseInt(document.getElementById('set-nomor-awal').value) || 1,
    logo_kiri:    logoKiri,
    logo_kanan:   logoKanan,
  };

  // Logo base64 bisa besar — simpan terpisah agar settings JSON tetap ringkas
  try {
    const slim = Object.assign({}, settings, { logo_kiri: '<<stored>>', logo_kanan: '<<stored>>' });
    localStorage.setItem('suratku_settings', JSON.stringify(slim));
    if (logoKiri)  localStorage.setItem('suratku_logo_kiri',  logoKiri);
    else           localStorage.removeItem('suratku_logo_kiri');
    if (logoKanan) localStorage.setItem('suratku_logo_kanan', logoKanan);
    else           localStorage.removeItem('suratku_logo_kanan');
  } catch (e) {
    // localStorage penuh (logo terlalu besar) — tetap jalan tanpa simpan logo
    const slim = Object.assign({}, settings, { logo_kiri: '', logo_kanan: '' });
    localStorage.setItem('suratku_settings', JSON.stringify(slim));
    alert('⚠️ Logo terlalu besar untuk disimpan permanen, tapi surat tetap bisa dicetak sesi ini.');
  }

  closeSettings();
  updateNomor();
  alert('✅ Pengaturan berhasil disimpan!');
}

function loadSettings() {
  try {
    const s = localStorage.getItem('suratku_settings');
    settings = s ? JSON.parse(s) : {};
    // Muat logo dari key terpisah
    settings.logo_kiri  = localStorage.getItem('suratku_logo_kiri')  || '';
    settings.logo_kanan = localStorage.getItem('suratku_logo_kanan') || '';
  } catch { settings = {}; }
}

function loadCounters() {
  try {
    const c = localStorage.getItem('suratku_counters');
    nomorCounters = c ? JSON.parse(c) : {};
  } catch { nomorCounters = {}; }
}

function saveCounters() {
  localStorage.setItem('suratku_counters', JSON.stringify(nomorCounters));
}

// Close modal on overlay click
document.getElementById('modal-settings').addEventListener('click', function(e) {
  if (e.target === this) closeSettings();
});
