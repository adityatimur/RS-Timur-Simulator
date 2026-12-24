const STORAGE_KEYS = {
  patients: "rs-timur-patients",
  encounters: "rs-timur-encounters",
  session: "rs-timur-session"
};

const serviceInfo = {
  outpatient: {
    title: "Rawat Jalan", short: "Rawat Jalan", icon: "↗",
    description: "Kelola kunjungan rawat jalan dari pendaftaran, pemeriksaan, hingga dokumentasi klinis.",
    intro: "Dokumentasikan perjalanan pasien rawat jalan, mulai dari registrasi hingga rencana tindak lanjut.",
    reference: "Dokumentasi RME Rawat Jalan",
    url: "https://satusehat.kemkes.go.id/platform/docs/id/interoperability/rme-rawat-jalan/",
    flow: "https://satusehat.kemkes.go.id/platform/docs/id/interoperability/_images/alur-integrasi-rajal.png",
    locationLabel: "Poli / unit layanan", locationPlaceholder: "Contoh: Poli Penyakit Dalam"
  },
  emergency: {
    title: "IGD", short: "IGD", icon: "✚",
    description: "Catat kunjungan instalasi gawat darurat dan informasi triase pasien.",
    intro: "Catat kedatangan, tingkat triase, asesmen, dan tindak lanjut pasien di instalasi gawat darurat.",
    reference: "Dokumentasi IGD",
    url: "https://satusehat.kemkes.go.id/platform/docs/id/interoperability/igd/",
    flow: "https://satusehat.kemkes.go.id/platform/docs/id/interoperability/_images/alur-integrasi-igd.png",
    locationLabel: "Area / ruang IGD", locationPlaceholder: "Contoh: Zona Kuning"
  },
  inpatient: {
    title: "Rawat Inap", short: "Rawat Inap", icon: "▰",
    description: "Pantau episode rawat inap, ruang perawatan, dan ringkasan klinis pasien.",
    intro: "Kelola episode rawat inap beserta penempatan ruang dan catatan perkembangan pasien.",
    reference: "Dokumentasi Rawat Inap",
    url: "https://satusehat.kemkes.go.id/platform/docs/id/interoperability/rawat-inap-new/",
    flow: "https://satusehat.kemkes.go.id/platform/docs/id/interoperability/_images/alur-integrasi-rawat-inap.svg",
    locationLabel: "Ruang perawatan", locationPlaceholder: "Contoh: Ruang Anggrek 201"
  },
  pharmacy: {
    title: "Kefarmasian", short: "Kefarmasian", icon: "⚕",
    description: "Buat dan pantau pelayanan resep serta pemberian obat pasien.",
    intro: "Catat resep, instruksi penggunaan, dan status penyerahan obat kepada pasien.",
    reference: "Dokumentasi Kefarmasian",
    url: "https://satusehat.kemkes.go.id/platform/docs/id/interoperability/kefarmasian/",
    flow: "https://satusehat.kemkes.go.id/platform/docs/id/interoperability/_images/alur-integrasi-kefarmasian.svg",
    locationLabel: "Unit farmasi", locationPlaceholder: "Contoh: Farmasi Rawat Jalan"
  }
};

const samplePatients = [
  { id: "p-1001", nik: "3174015208900001", name: "Aditya Pratama", gender: "male", birthDate: "1990-08-12", phone: "081234567801", email: "aditya@example.id", address: "Jl. Melati No. 12, Jakarta Selatan", city: "Jakarta Selatan", maritalStatus: "M", active: true },
  { id: "p-1002", nik: "3174024503920002", name: "Siti Rahmawati", gender: "female", birthDate: "1992-03-05", phone: "081234567802", email: "", address: "Jl. Kenanga No. 8, Jakarta Timur", city: "Jakarta Timur", maritalStatus: "M", active: true },
  { id: "p-1003", nik: "3174031101750003", name: "Budi Santoso", gender: "male", birthDate: "1975-01-11", phone: "081234567803", email: "budi@example.id", address: "Jl. Mawar No. 25, Jakarta Barat", city: "Jakarta Barat", maritalStatus: "M", active: true },
  { id: "p-1004", nik: "3174046206010004", name: "Dewi Anggraini", gender: "female", birthDate: "2001-06-22", phone: "081234567804", email: "", address: "Jl. Cempaka No. 4, Depok", city: "Depok", maritalStatus: "S", active: true }
];

const today = new Date();
const dateInput = today.toISOString().slice(0, 10);
const state = {
  page: "dashboard",
  patients: loadData(STORAGE_KEYS.patients, samplePatients),
  encounters: loadData(STORAGE_KEYS.encounters, []),
  patientSearch: "",
  encounterFilter: "all"
};

const pageNames = {
  dashboard: "Dashboard", patients: "Master Pasien",
  outpatient: "Rawat Jalan", emergency: "IGD",
  inpatient: "Rawat Inap", pharmacy: "Kefarmasian"
};

function loadData(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : structuredClone(fallback);
  } catch (error) {
    console.error(`Gagal membaca data ${key} dari penyimpanan lokal.`, error);
    return structuredClone(fallback);
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEYS.patients, JSON.stringify(state.patients));
    localStorage.setItem(STORAGE_KEYS.encounters, JSON.stringify(state.encounters));
  } catch (error) {
    console.error("Gagal menyimpan data simulator.", error);
    showToast("Data tidak dapat disimpan di perangkat.", "!");
  }
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
}

function formatDate(value, options = { day: "numeric", month: "short", year: "numeric" }) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", options).format(new Date(`${value}T00:00:00`));
}

function ageAt(birthDate) {
  if (!birthDate) return "—";
  const birth = new Date(`${birthDate}T00:00:00`);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDifference = today.getMonth() - birth.getMonth();
  if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birth.getDate())) age--;
  return `${age} th`;
}

function genderLabel(gender) {
  return gender === "male" ? "Laki-laki" : gender === "female" ? "Perempuan" : "Tidak diketahui";
}

function currentDateLabel() {
  return new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(today);
}

function setPage(page) {
  state.page = pageNames[page] ? page : "dashboard";
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.page === state.page));
  document.getElementById("page-breadcrumb").textContent = pageNames[state.page];
  document.getElementById("patient-nav-count").textContent = state.patients.length;
  document.getElementById("page-content").innerHTML = renderPage();
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebar-scrim").classList.remove("open");
  bindPageEvents();
}

function renderPage() {
  if (state.page === "dashboard") return renderDashboard();
  if (state.page === "patients") return renderPatients();
  return renderService(state.page);
}

function renderHeading(title, subtitle, action = "") {
  return `<div class="page-heading"><div><h1>${title}</h1><p>${subtitle}</p></div>${action ? `<div class="heading-actions">${action}</div>` : ""}</div>`;
}

function renderDashboard() {
  const visitsToday = state.encounters.filter((encounter) => encounter.date === dateInput).length;
  const recent = [...state.encounters].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);
  return `
    ${renderHeading("Dashboard", `Ringkasan aktivitas pelayanan · ${currentDateLabel()}`)}
    <section class="welcome-banner">
      <div class="banner-content"><span class="eyebrow">RS TIMUR SIMULATOR · SATUSEHAT</span><h2>Selamat datang, Administrator 👋</h2><p>Semua pelayanan pasien Anda, dalam satu tampilan terintegrasi.</p></div>
      <div class="banner-date">▦ &nbsp; ${formatDate(dateInput, { day: "numeric", month: "long", year: "numeric" })}</div>
    </section>
    <section class="stats-grid" aria-label="Ringkasan">
      <article class="stat-card"><div class="stat-head"><span>Total pasien MPI</span><span class="stat-icon green">♙</span></div><div class="stat-value">${state.patients.length}<span class="stat-change">terdaftar</span></div><div class="stat-foot">Data identitas pasien</div></article>
      <article class="stat-card"><div class="stat-head"><span>Kunjungan hari ini</span><span class="stat-icon blue">▦</span></div><div class="stat-value">${visitsToday}<span class="stat-change">kunjungan</span></div><div class="stat-foot">Semua modul pelayanan</div></article>
      <article class="stat-card"><div class="stat-head"><span>Rawat jalan</span><span class="stat-icon purple">↗</span></div><div class="stat-value">${countServices("outpatient")}<span class="stat-change">total</span></div><div class="stat-foot">Episode tercatat</div></article>
      <article class="stat-card"><div class="stat-head"><span>Pelayanan IGD</span><span class="stat-icon orange">✚</span></div><div class="stat-value">${countServices("emergency")}<span class="stat-change">total</span></div><div class="stat-foot">Episode tercatat</div></article>
    </section>
    <section class="dashboard-grid">
      <article class="panel">
        <div class="panel-header"><div><div class="panel-title">Aktivitas pelayanan terbaru</div><div class="panel-subtitle">Kunjungan terakhir di seluruh modul</div></div><button class="text-link" data-action="go-page" data-page="outpatient">Lihat semua →</button></div>
        <div class="activity-list">${recent.length ? recent.map((encounter) => {
          const patient = state.patients.find((item) => item.id === encounter.patientId);
          return `<div class="activity-row"><span class="activity-marker">${serviceInfo[encounter.service]?.icon || "•"}</span><div class="activity-copy"><b>${escapeHtml(patient?.name || "Pasien tidak ditemukan")} · ${escapeHtml(serviceInfo[encounter.service]?.short || "Pelayanan")}</b><small>${escapeHtml(encounter.location || "Lokasi belum diisi")} · ${formatDate(encounter.date)}</small></div><span class="activity-time">${encounter.status === "completed" ? "Selesai" : "Dalam proses"}</span></div>`;
        }).join("") : `<div class="empty-state"><span>◷</span>Belum ada aktivitas. Mulai pelayanan dari MPI.</div>`}</div>
      </article>
      <article class="panel">
        <div class="panel-header"><div><div class="panel-title">Akses cepat</div><div class="panel-subtitle">Pintasan menu yang sering digunakan</div></div></div>
        <div class="quick-grid">
          <button class="quick-link" data-action="go-page" data-page="patients"><span class="quick-icon">♙</span>Master Pasien</button>
          <button class="quick-link" data-action="go-page" data-page="outpatient"><span class="quick-icon">↗</span>Rawat Jalan</button>
          <button class="quick-link" data-action="go-page" data-page="emergency"><span class="quick-icon">✚</span>Pelayanan IGD</button>
          <button class="quick-link" data-action="go-page" data-page="pharmacy"><span class="quick-icon">⚕</span>Kefarmasian</button>
        </div>
      </article>
    </section>`;
}

function countServices(service) {
  return state.encounters.filter((encounter) => encounter.service === service).length;
}

function renderPatients() {
  const action = `<button class="button button-primary" data-action="new-patient"><span>＋</span> Daftarkan pasien</button>`;
  const query = state.patientSearch.trim().toLowerCase();
  const patients = state.patients.filter((patient) =>
    [patient.name, patient.nik, patient.phone, patient.city].some((value) => String(value || "").toLowerCase().includes(query))
  );
  return `${renderHeading("Master Pasien (MPI)", "Kelola identitas pasien sebagai sumber data untuk seluruh modul pelayanan.", action)}
    <section class="panel table-panel">
      <div class="table-toolbar"><div class="search-box"><span>⌕</span><input id="patient-search" value="${escapeHtml(state.patientSearch)}" placeholder="Cari nama, NIK, atau nomor telepon..." /></div>
        <div class="table-tools"><button class="button button-secondary" data-action="export-patients">↓ &nbsp; Ekspor data</button><button class="button button-secondary" data-action="new-patient">＋ &nbsp; Pasien baru</button></div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>IDENTITAS PASIEN</th><th>NIK</th><th>JENIS KELAMIN</th><th>USIA</th><th>TELEPON</th><th>STATUS</th><th style="text-align:right">AKSI</th></tr></thead>
      <tbody>${patients.length ? patients.map((patient) => `<tr>
        <td><div class="patient-cell"><span class="patient-avatar">${escapeHtml(initials(patient.name))}</span><span><b>${escapeHtml(patient.name)}</b><small>${escapeHtml(patient.city || "Alamat belum dilengkapi")}</small></span></div></td>
        <td><span class="id-code">${escapeHtml(patient.nik)}</span></td><td><span class="tag ${patient.gender === "female" ? "female" : ""}">${genderLabel(patient.gender)}</span></td>
        <td>${ageAt(patient.birthDate)}</td><td>${escapeHtml(patient.phone || "—")}</td><td><span class="tag status-active">Aktif</span></td>
        <td><div class="row-actions"><button class="icon-button" title="Mulai pelayanan" aria-label="Mulai pelayanan untuk ${escapeHtml(patient.name)}" data-action="start-service" data-id="${patient.id}">＋</button><button class="icon-button" title="Edit pasien" aria-label="Edit ${escapeHtml(patient.name)}" data-action="edit-patient" data-id="${patient.id}">✎</button><button class="icon-button delete" title="Hapus pasien" aria-label="Hapus ${escapeHtml(patient.name)}" data-action="delete-patient" data-id="${patient.id}">⌫</button></div></td>
      </tr>`).join("") : `<tr><td colspan="7"><div class="empty-state"><span>⌕</span>${query ? "Tidak ada pasien yang cocok dengan pencarian." : "Belum ada data pasien. Daftarkan pasien pertama."}</div></td></tr>`}</tbody></table></div>
      <div class="table-footer"><span>Menampilkan ${patients.length} dari ${state.patients.length} pasien</span><div class="pagination"><button aria-label="Halaman sebelumnya">‹</button><button class="current">1</button><button aria-label="Halaman berikutnya">›</button></div></div>
    </section>`;
}

function renderService(service) {
  const info = serviceInfo[service];
  const records = state.encounters.filter((encounter) => encounter.service === service && (state.encounterFilter === "all" || encounter.status === state.encounterFilter)).sort((a, b) => b.createdAt - a.createdAt);
  const action = `<button class="button button-primary" data-action="new-encounter" data-service="${service}"><span>＋</span> Buat kunjungan</button>`;
  return `${renderHeading(info.title, info.description, action)}
    <section class="service-overview"><div class="service-intro"><span class="service-large-icon">${info.icon}</span><div><h2>${info.title} · RS Timur Simulator</h2><p>${info.intro}</p></div></div>
      <div class="reference-card"><b>Referensi SATUSEHAT</b><a href="${info.url}" target="_blank" rel="noopener noreferrer">↗ &nbsp;${info.reference}</a><a href="${info.flow}" target="_blank" rel="noopener noreferrer">↗ &nbsp;Lihat alur integrasi</a></div>
    </section>
    <section class="panel">
      <div class="module-toolbar"><div><h3>Daftar pelayanan</h3><div class="panel-subtitle">Semua kunjungan ${info.title.toLowerCase()} yang tercatat</div></div>
        <select class="module-filter" id="encounter-filter" aria-label="Filter status"><option value="all" ${state.encounterFilter === "all" ? "selected" : ""}>Semua status</option><option value="in-progress" ${state.encounterFilter === "in-progress" ? "selected" : ""}>Dalam proses</option><option value="completed" ${state.encounterFilter === "completed" ? "selected" : ""}>Selesai</option></select>
      </div>
      ${records.length ? `<div class="encounter-grid">${records.map(renderEncounterCard).join("")}</div>` : `<div class="empty-state"><span>${info.icon}</span>Belum ada kunjungan ${info.title.toLowerCase()}.${state.patients.length ? " Pilih pasien MPI untuk memulai pelayanan." : " Daftarkan data pasien di MPI terlebih dahulu."}</div>`}
    </section>`;
}

function renderEncounterCard(encounter) {
  const patient = state.patients.find((item) => item.id === encounter.patientId);
  const pharmacy = encounter.service === "pharmacy";
  return `<article class="encounter-card">
    <div class="encounter-top"><div class="encounter-patient"><span class="patient-avatar">${escapeHtml(initials(patient?.name || "?"))}</span><div><b>${escapeHtml(patient?.name || "Pasien tidak ditemukan")}</b><small>${escapeHtml(patient?.nik || "MPI tidak tersedia")}</small></div></div>
      <span class="tag ${encounter.status === "completed" ? "status-active" : ""}">${encounter.status === "completed" ? "Selesai" : "Dalam proses"}</span></div>
    <div class="encounter-meta"><div><span>Tanggal</span><b>${formatDate(encounter.date)}</b></div><div><span>${pharmacy ? "Unit farmasi" : "Lokasi layanan"}</span><b>${escapeHtml(encounter.location || "—")}</b></div>${pharmacy ? `<div><span>Obat</span><b>${escapeHtml(encounter.medication || "—")}</b></div>` : `<div><span>Tenaga medis</span><b>${escapeHtml(encounter.practitioner || "—")}</b></div>`}<div><span>No. kunjungan</span><b>${escapeHtml(encounter.code)}</b></div></div>
    <p class="encounter-note">${escapeHtml(pharmacy ? `${encounter.medication || "Resep"} · ${encounter.dosage || "Instruksi belum diisi"}` : encounter.complaint || encounter.diagnosis || "Catatan belum diisi")}</p>
    <div class="row-actions" style="margin-top:8px"><button class="button button-secondary" data-action="toggle-encounter" data-id="${encounter.id}">${encounter.status === "completed" ? "Tandai dalam proses" : "Tandai selesai"}</button></div>
  </article>`;
}

function bindPageEvents() {
  const search = document.getElementById("patient-search");
  if (search) search.addEventListener("input", (event) => {
    state.patientSearch = event.target.value;
    const cursor = event.target.selectionStart;
    document.getElementById("page-content").innerHTML = renderPatients();
    const updatedSearch = document.getElementById("patient-search");
    updatedSearch.focus();
    updatedSearch.setSelectionRange(cursor, cursor);
    bindPageEvents();
  });
  const filter = document.getElementById("encounter-filter");
  if (filter) filter.addEventListener("change", (event) => {
    state.encounterFilter = event.target.value;
    document.getElementById("page-content").innerHTML = renderService(state.page);
    bindPageEvents();
  });
}

function showToast(message, icon = "✓") {
  const region = document.getElementById("toast-region");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span>${icon}</span>${escapeHtml(message)}`;
  region.append(toast);
  window.setTimeout(() => toast.remove(), 3000);
}

function openModal(title, subtitle, content, submitLabel, onSubmit) {
  const root = document.getElementById("modal-root");
  root.innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div class="modal-header"><div><h2 id="modal-title">${title}</h2><p>${subtitle}</p></div><button class="modal-close" type="button" aria-label="Tutup" data-action="close-modal">×</button></div>
    <form id="modal-form"><div class="modal-body">${content}</div><div class="modal-footer"><button class="button button-secondary" type="button" data-action="close-modal">Batal</button><button class="button button-primary" type="submit">${submitLabel}</button></div></form>
  </section></div>`;
  root.querySelector(".modal-backdrop").addEventListener("click", (event) => {
    if (event.target === event.currentTarget || event.target.closest('[data-action="close-modal"]')) root.innerHTML = "";
  });
  root.querySelector("#modal-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSubmit(Object.fromEntries(formData.entries()));
  });
  root.querySelector(".modal").addEventListener("keydown", (event) => {
    if (event.key === "Escape") root.innerHTML = "";
  });
  root.querySelector("input, select, textarea, button")?.focus();
}

function patientFormMarkup(patient = {}) {
  return `<div class="form-section-title"><span>♙</span> Informasi identitas</div>
    <div class="form-grid">
      <div class="field"><label for="patient-name">Nama lengkap <span class="required">*</span></label><input id="patient-name" name="name" value="${escapeHtml(patient.name)}" required autocomplete="name" /></div>
      <div class="field"><label for="patient-nik">NIK <span class="required">*</span></label><input id="patient-nik" name="nik" value="${escapeHtml(patient.nik)}" inputmode="numeric" pattern="[0-9]{16}" minlength="16" maxlength="16" required /><p class="form-help">16 digit Nomor Induk Kependudukan (identifier).</p></div>
      <div class="field"><label for="patient-gender">Jenis kelamin <span class="required">*</span></label><select id="patient-gender" name="gender" required><option value="">Pilih jenis kelamin</option><option value="male" ${patient.gender === "male" ? "selected" : ""}>Laki-laki</option><option value="female" ${patient.gender === "female" ? "selected" : ""}>Perempuan</option><option value="unknown" ${patient.gender === "unknown" ? "selected" : ""}>Tidak diketahui</option></select></div>
      <div class="field"><label for="patient-birthdate">Tanggal lahir <span class="required">*</span></label><input id="patient-birthdate" name="birthDate" type="date" max="${dateInput}" value="${escapeHtml(patient.birthDate)}" required /></div>
      <div class="field"><label for="patient-phone">Nomor telepon</label><input id="patient-phone" name="phone" type="tel" value="${escapeHtml(patient.phone)}" placeholder="08xxxxxxxxxx" autocomplete="tel" /></div>
      <div class="field"><label for="patient-email">Email</label><input id="patient-email" name="email" type="email" value="${escapeHtml(patient.email)}" placeholder="nama@email.com" autocomplete="email" /></div>
    </div>
    <div class="form-section-title" style="margin-top:18px"><span>⌂</span> Informasi alamat</div>
    <div class="form-grid">
      <div class="field full"><label for="patient-address">Alamat lengkap</label><textarea id="patient-address" name="address" placeholder="Jalan, nomor rumah, RT/RW">${escapeHtml(patient.address)}</textarea></div>
      <div class="field"><label for="patient-city">Kota / kabupaten</label><input id="patient-city" name="city" value="${escapeHtml(patient.city)}" placeholder="Contoh: Jakarta Selatan" /></div>
      <div class="field"><label for="patient-marital">Status perkawinan</label><select id="patient-marital" name="maritalStatus"><option value="">Pilih status</option><option value="S" ${patient.maritalStatus === "S" ? "selected" : ""}>Belum menikah</option><option value="M" ${patient.maritalStatus === "M" ? "selected" : ""}>Menikah</option><option value="D" ${patient.maritalStatus === "D" ? "selected" : ""}>Cerai</option><option value="W" ${patient.maritalStatus === "W" ? "selected" : ""}>Pasangan meninggal</option></select></div>
    </div><p class="form-help" style="margin-top:13px">Data identitas disusun mengikuti elemen FHIR Patient (identifier, name, gender, birthDate, telecom, address, maritalStatus).</p>`;
}

function openPatientForm(patient = null) {
  const editing = Boolean(patient);
  openModal(editing ? "Edit data pasien" : "Registrasi pasien baru", editing ? "Perbarui informasi identitas pada Master Patient Index." : "Lengkapi identitas pasien untuk ditambahkan ke Master Patient Index.", patientFormMarkup(patient || {}), editing ? "Simpan perubahan" : "Daftarkan pasien", (form) => {
    const duplicate = state.patients.find((item) => item.nik === form.nik && item.id !== patient?.id);
    if (duplicate) {
      showToast("NIK sudah terdaftar di MPI.", "!");
      document.getElementById("patient-nik").focus();
      return;
    }
    const record = {
      ...patient, id: patient?.id || `p-${Date.now()}`, name: form.name.trim(),
      nik: form.nik.trim(), gender: form.gender, birthDate: form.birthDate,
      phone: form.phone.trim(), email: form.email.trim(), address: form.address.trim(),
      city: form.city.trim(), maritalStatus: form.maritalStatus, active: true
    };
    if (editing) state.patients = state.patients.map((item) => item.id === patient.id ? record : item);
    else state.patients.unshift(record);
    saveData();
    document.getElementById("modal-root").innerHTML = "";
    setPage("patients");
    showToast(editing ? "Data pasien berhasil diperbarui." : "Pasien berhasil didaftarkan.");
  });
}

function openEncounterForm(service, patientId = "") {
  if (!state.patients.length) {
    showToast("Daftarkan pasien di MPI sebelum memulai pelayanan.", "!");
    setPage("patients");
    return;
  }
  const info = serviceInfo[service];
  if (!info) return;
  const patientOptions = state.patients.map((patient) => `<option value="${patient.id}" ${patient.id === patientId ? "selected" : ""}>${escapeHtml(patient.name)} · ${escapeHtml(patient.nik)}</option>`).join("");
  const clinicalFields = service === "pharmacy" ? `
    <div class="field"><label for="enc-medication">Nama obat <span class="required">*</span></label><input id="enc-medication" name="medication" placeholder="Contoh: Paracetamol 500 mg" required /></div>
    <div class="field"><label for="enc-dosage">Aturan pakai</label><input id="enc-dosage" name="dosage" placeholder="Contoh: 3 x sehari sesudah makan" /></div>
    <div class="field full"><label for="enc-complaint">Catatan resep</label><textarea id="enc-complaint" name="complaint" placeholder="Informasi resep atau instruksi tambahan"></textarea></div>` : `
    <div class="field"><label for="enc-practitioner">Tenaga medis</label><input id="enc-practitioner" name="practitioner" placeholder="Nama dokter / tenaga medis" /></div>
    <div class="field"><label for="enc-diagnosis">Diagnosis / asesmen</label><input id="enc-diagnosis" name="diagnosis" placeholder="Diagnosis atau hasil asesmen" /></div>
    <div class="field full"><label for="enc-complaint">Keluhan utama</label><textarea id="enc-complaint" name="complaint" placeholder="Ringkasan keluhan pasien"></textarea></div>`;
  const content = `<div class="form-section-title"><span>${info.icon}</span> Informasi kunjungan ${info.title}</div>
    <div class="form-grid">
      <div class="field full"><label for="enc-patient">Pasien MPI <span class="required">*</span></label><select id="enc-patient" name="patientId" required>${patientOptions}</select><p class="form-help">Kunjungan akan ditautkan ke data pasien yang dipilih di Master Patient Index.</p></div>
      <div class="field"><label for="enc-date">Tanggal kunjungan <span class="required">*</span></label><input id="enc-date" type="date" name="date" value="${dateInput}" required /></div>
      <div class="field"><label for="enc-location">${info.locationLabel}</label><input id="enc-location" name="location" placeholder="${info.locationPlaceholder}" /></div>
      ${clinicalFields}
    </div>`;
  openModal(`Buat kunjungan ${info.title}`, `Catat pelayanan baru di RS Timur Simulator.`, content, "Simpan kunjungan", (form) => {
    const encounter = {
      id: `e-${Date.now()}`, code: `RT-${String(Date.now()).slice(-6)}`,
      patientId: form.patientId, service, date: form.date, location: form.location.trim(),
      practitioner: form.practitioner?.trim() || "", diagnosis: form.diagnosis?.trim() || "",
      complaint: form.complaint?.trim() || "", medication: form.medication?.trim() || "",
      dosage: form.dosage?.trim() || "", status: "in-progress", createdAt: Date.now()
    };
    state.encounters.unshift(encounter);
    saveData();
    document.getElementById("modal-root").innerHTML = "";
    setPage(service);
    showToast(`Kunjungan ${info.title} berhasil dibuat.`);
  });
}

function startServiceForPatient(patientId) {
  const serviceOptions = Object.entries(serviceInfo).map(([key, info]) => `<option value="${key}">${info.title}</option>`).join("");
  const patient = state.patients.find((item) => item.id === patientId);
  openModal("Pilih modul pelayanan", `Mulai kunjungan untuk ${escapeHtml(patient?.name || "pasien terpilih")}.`, `<div class="form-grid"><div class="field full"><label for="service-select">Modul pelayanan <span class="required">*</span></label><select id="service-select" name="service" required>${serviceOptions}</select></div></div>`, "Lanjutkan", (form) => {
    document.getElementById("modal-root").innerHTML = "";
    openEncounterForm(form.service, patientId);
  });
}

function deletePatient(patientId) {
  const patient = state.patients.find((item) => item.id === patientId);
  if (!patient) return;
  if (!window.confirm(`Hapus data pasien ${patient.name} dari MPI? Kunjungan yang sudah tercatat tetap disimpan.`)) return;
  state.patients = state.patients.filter((item) => item.id !== patientId);
  saveData();
  setPage("patients");
  showToast("Data pasien berhasil dihapus.");
}

function exportPatients() {
  const columns = ["id", "nik", "name", "gender", "birthDate", "phone", "email", "address", "city", "maritalStatus", "active"];
  const csv = [columns.join(","), ...state.patients.map((patient) => columns.map((column) => `"${String(patient[column] ?? "").replaceAll('"', '""')}"`).join(","))].join("\r\n");
  const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "rs-timur-mpi.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Data MPI diekspor sebagai CSV.");
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const { action, id, page, service } = target.dataset;
  if (action === "go-page") setPage(page);
  if (action === "new-patient") openPatientForm();
  if (action === "edit-patient") openPatientForm(state.patients.find((patient) => patient.id === id));
  if (action === "delete-patient") deletePatient(id);
  if (action === "start-service") startServiceForPatient(id);
  if (action === "new-encounter") openEncounterForm(service);
  if (action === "export-patients") exportPatients();
  if (action === "toggle-encounter") {
    state.encounters = state.encounters.map((encounter) => encounter.id === id ? { ...encounter, status: encounter.status === "completed" ? "in-progress" : "completed" } : encounter);
    saveData();
    setPage(state.page);
    showToast("Status kunjungan diperbarui.");
  }
});

document.querySelectorAll(".nav-item").forEach((item) => item.addEventListener("click", () => setPage(item.dataset.page)));
document.getElementById("menu-toggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("sidebar-scrim").classList.add("open");
});
document.getElementById("sidebar-scrim").addEventListener("click", () => {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebar-scrim").classList.remove("open");
});
document.getElementById("today-label").title = currentDateLabel();

document.getElementById("login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const username = form.get("username");
  const password = form.get("password");
  if (username !== "admin" || password !== "admin") {
    document.getElementById("login-error").textContent = "Username atau password tidak sesuai.";
    return;
  }
  sessionStorage.setItem(STORAGE_KEYS.session, "admin");
  document.getElementById("login-error").textContent = "";
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  setPage("dashboard");
});

document.getElementById("logout-button").addEventListener("click", () => {
  sessionStorage.removeItem(STORAGE_KEYS.session);
  document.getElementById("app").classList.add("hidden");
  document.getElementById("login-screen").classList.remove("hidden");
  document.getElementById("login-form").reset();
});

if (sessionStorage.getItem(STORAGE_KEYS.session) === "admin") {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  setPage("dashboard");
}
