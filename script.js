// TEMPEL URL WEB APP DARI GOOGLE APPS SCRIPT DI SINI:
const URL_APPS_SCRIPT = "https://script.google.com/macros/s/AKfycbzWPlI6vS-Re2jzQnjAOr9pRP8-0z9DYsBiVJNqtcn84WIEYdgYYtL-uFJ4WmP3jMyo/exec";

const form = document.querySelector("#formBacalon");
const inputNama = document.querySelector("#nama");
const inputNim = document.querySelector("#nim");
const inputIpk = document.querySelector("#ipk");
const inputLamaAktif = document.querySelector("#lamaAktif");
const inputDomisili = document.querySelector("#domisili");
const inputKomitmen = document.querySelector("#komitmen");
const labelKomitmen = document.querySelector(".checkbox-label");
const btnDaftar = document.querySelector("#btnDaftar");

const notifError = document.querySelector("#notifError");
const pesanError = document.querySelector("#pesanError");
const ringkasan = document.querySelector("#ringkasan");

function bersihkanStatus() {
  pesanError.textContent = "";
  notifError.classList.remove("aktif");
  ringkasan.textContent = "";
  ringkasan.classList.remove("aktif");

  inputNama.classList.remove("tidak-valid");
  inputNim.classList.remove("tidak-valid");
  inputIpk.classList.remove("tidak-valid");
  inputLamaAktif.classList.remove("tidak-valid");
  inputDomisili.classList.remove("tidak-valid");
  labelKomitmen.classList.remove("tidak-valid");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  bersihkanStatus();

  const nama = inputNama.value.trim();
  const nim = inputNim.value.trim();
  const ipk = parseFloat(inputIpk.value);
  const lamaAktif = parseFloat(inputLamaAktif.value);
  const domisili = inputDomisili.value.trim();
  const komitmenCentang = inputKomitmen.checked;

  const daftarError = [];
  let fieldSalahPertama = null;

  if (nama.length < 3) {
    daftarError.push("• Nama lengkap wajib diisi minimal 3 karakter.");
    inputNama.classList.add("tidak-valid");
    if (!fieldSalahPertama) fieldSalahPertama = inputNama;
  }

  if (nim === "") {
    daftarError.push("• NIM / status mahasiswa aktif wajib diisi.");
    inputNim.classList.add("tidak-valid");
    if (!fieldSalahPertama) fieldSalahPertama = inputNim;
  }

  if (inputIpk.value.trim() === "" || Number.isNaN(ipk) || ipk < 3.0 || ipk > 4.0) {
    daftarError.push("• IPK wajib diisi minimal 3.00 (maksimal 4.00).");
    inputIpk.classList.add("tidak-valid");
    if (!fieldSalahPertama) fieldSalahPertama = inputIpk;
  }

  if (inputLamaAktif.value.trim() === "" || Number.isNaN(lamaAktif) || lamaAktif < 1) {
    daftarError.push("• Pengalaman aktif sebagai BPH HIPERMAWA KOPERTI UINAM minimal 1 tahun.");
    inputLamaAktif.classList.add("tidak-valid");
    if (!fieldSalahPertama) fieldSalahPertama = inputLamaAktif;
  }

  if (!domisili.toLowerCase().includes("wajo")) {
    daftarError.push("• Domisili KTP wajib di Kabupaten Wajo.");
    inputDomisili.classList.add("tidak-valid");
    if (!fieldSalahPertama) fieldSalahPertama = inputDomisili;
  }

  if (!komitmenCentang) {
    daftarError.push("• Centang persetujuan syarat dan komitmen bakal calon ketua umum.");
    labelKomitmen.classList.add("tidak-valid");
    if (!fieldSalahPertama) fieldSalahPertama = inputKomitmen;
  }

  if (daftarError.length > 0) {
    pesanError.textContent = daftarError.join("\n");
    notifError.classList.add("aktif");
    fieldSalahPertama.focus();
    return;
  }

  // Kirim data ke Google Sheets
  btnDaftar.disabled = true;
  btnDaftar.textContent = "Mengirim data...";

  const payload = {
    nama,
    nim,
    ipk: ipk.toFixed(2),
    lamaAktif,
    domisili,
    komitmen: "Setuju & Memenuhi Syarat"
  };

  try {
    await fetch(URL_APPS_SCRIPT, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload)
    });

    ringkasan.textContent =
      `Terima kasih, ${nama} (${nim}). Data pendaftaran bakal calon ketua umum dengan IPK ${ipk.toFixed(2)}, domisili ${domisili}, dan masa aktif BPH ${lamaAktif} tahun berhasil disimpan! Silakan bawa kelengkapan berkas (KTM, transkrip, KTP, SK, dan pernyataan sikap) dalam map biru sesuai jadwal.`;
    ringkasan.classList.add("aktif");
    form.reset();
  } catch (error) {
    pesanError.textContent = "• Gagal terhubung ke server penyimpanan. Periksa koneksi internet lalu coba lagi.";
    notifError.classList.add("aktif");
  } finally {
    btnDaftar.disabled = false;
    btnDaftar.textContent = "Daftar Bacalon";
  }
});

form.addEventListener("reset", () => {
  bersihkanStatus();
});
