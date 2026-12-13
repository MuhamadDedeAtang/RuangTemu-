"use strict";

const KUNCI = "ruangtemu_pesanan";
const JAM_BUKA = 8;
const JAM_TUTUP = 20;

let daftarRuang = [];
let jadwalContoh = [];
let daftarPesanan = muatPesanan();

function muatPesanan() {
  try {
    const mentah = localStorage.getItem(KUNCI);
    const data = mentah ? JSON.parse(mentah) : [];
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

function simpanPesanan() {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(daftarPesanan));
  } catch (e) {
    tampilkanNotifikasi("Penyimpanan browser tidak tersedia.", true);
  }
}

function dua(n) {
  return String(n).padStart(2, "0");
}

function tanggalISO(offset) {
  const d = new Date();
  d.setDate(d.getDate() + (offset || 0));
  return d.getFullYear() + "-" + dua(d.getMonth() + 1) + "-" + dua(d.getDate());
}

function formatTanggal(iso) {
  const bagian = iso.split("-");
  return bagian[2] + "-" + bagian[1] + "-" + bagian[0];
}

function formatJam(jam) {
  return jam.replace(":", ".");
}

function jamString(angka) {
  return dua(angka) + ":00";
}

function cariRuang(id) {
  for (let i = 0; i < daftarRuang.length; i++) {
    if (daftarRuang[i].id === id) return daftarRuang[i];
  }
  return null;
}

function semuaJadwal() {
  const dariPesanan = daftarPesanan.map(function (p) {
    return {
      ruangId: p.ruangId,
      tanggal: p.tanggal,
      mulai: p.mulai,
      selesai: p.selesai,
      kegiatan: p.keperluan
    };
  });
  return jadwalContoh.concat(dariPesanan);
}

function cariBentrok(baru, daftar) {
  let hasil = null;
  for (let i = 0; i < daftar.length; i++) {
    const lama = daftar[i];
    if (lama.ruangId !== baru.ruangId || lama.tanggal !== baru.tanggal) continue;
    if (baru.mulai < lama.selesai && baru.selesai > lama.mulai) {
      hasil = lama;
      break;
    }
  }
  return hasil;
}

function tampilkanNotifikasi(pesan, gagal) {
  const $toast = $("<div>").addClass("toast").text(pesan).hide();
  if (gagal) $toast.addClass("gagal");
  $("#notifikasi").append($toast);
  $toast.fadeIn(200).delay(3000).fadeOut(300, function () {
    $(this).remove();
  });
}

function ambilDataRuang() {
  $("#teksStatus").text("Memuat data ruang...");
  $("#statusData").removeClass("gagal");
  $("#cobaLagi").prop("hidden", true);

  $.ajax({
    url: "data/ruang.json",
    method: "GET",
    dataType: "json",
    cache: false
  })
    .done(function (data) {
      daftarRuang = data.ruang || [];
      jadwalContoh = (data.jadwalContoh || []).map(function (j) {
        return {
          ruangId: j.ruangId,
          tanggal: tanggalISO(j.offsetHari),
          mulai: j.mulai,
          selesai: j.selesai,
          kegiatan: j.kegiatan
        };
      });
      $("#teksStatus").text("Data ruang berhasil dimuat.");
      isiPilihanRuang();
      tampilkanKartu();
      renderJadwal();
      isiPanelBeranda();
      infoKapasitas();
    })
    .fail(function () {
      $("#statusData").addClass("gagal");
      $("#teksStatus").text("Gagal memuat data ruang.");
      $("#cobaLagi").prop("hidden", false);
      $("#kartu").empty();
    });
}

function tampilkanKartu() {
  const kata = $("#cari").val().toLowerCase().trim();
  const minimal = parseInt($("#filterKapasitas").val(), 10) || 0;
  const $grid = $("#kartu").empty();
  let jumlah = 0;

  for (let i = 0; i < daftarRuang.length; i++) {
    const r = daftarRuang[i];
    const teksCari = (r.nama + " " + r.fasilitas.join(" ")).toLowerCase();
    if (r.kapasitas < minimal) continue;
    if (kata && teksCari.indexOf(kata) === -1) continue;
    jumlah++;

    const $kartu = $("<article>").addClass("kaca kartu");
    const $foto = $("<div>").addClass("foto").append(
      $("<img>").attr({
        src: r.foto,
        alt: "Ilustrasi ruang " + r.nama,
        loading: "lazy"
      })
    );
    const $tag = $("<ul>").addClass("tag");
    r.fasilitas.forEach(function (f) {
      $tag.append($("<li>").text(f));
    });

    $kartu.append(
      $foto,
      $("<h3>").text("Ruang " + r.nama),
      $("<p>").text(r.kapasitas + " orang, lantai " + r.lantai),
      $tag,
      $("<a>")
        .addClass("tombol btn-pesan")
        .attr("href", "#pemesanan")
        .attr("data-id", r.id)
        .text("Pesan ruang ini")
    );
    $grid.append($kartu);
  }

  if (jumlah === 0) {
    $grid.append(
      $("<p>").addClass("kosong").text("Tidak ada ruang yang cocok dengan pencarian.")
    );
  }
}

function isiPilihanRuang() {
  const selJadwal = document.getElementById("jr");
  const selForm = document.getElementById("ruangForm");
  const nilaiForm = selForm.value;
  selJadwal.innerHTML = "";
  selForm.innerHTML = "";

  const awal = document.createElement("option");
  awal.value = "";
  awal.textContent = "Pilih ruang";
  selForm.appendChild(awal);

  daftarRuang.forEach(function (r) {
    const o1 = document.createElement("option");
    o1.value = r.id;
    o1.textContent = r.nama + " (" + r.kapasitas + " orang)";
    selJadwal.appendChild(o1);

    const o2 = o1.cloneNode(true);
    selForm.appendChild(o2);
  });

  selForm.value = nilaiForm;
}

function isiPilihanJam() {
  const mulai = document.getElementById("mulai");
  const selesai = document.getElementById("selesai");
  const a = document.createElement("option");
  a.value = "";
  a.textContent = "Pilih jam";
  const b = a.cloneNode(true);
  mulai.appendChild(a);
  selesai.appendChild(b);

  for (let j = JAM_BUKA; j <= JAM_TUTUP; j++) {
    if (j < JAM_TUTUP) {
      const o = document.createElement("option");
      o.value = jamString(j);
      o.textContent = dua(j) + ".00";
      mulai.appendChild(o);
    }
    if (j > JAM_BUKA) {
      const o = document.createElement("option");
      o.value = jamString(j);
      o.textContent = dua(j) + ".00";
      selesai.appendChild(o);
    }
  }
}

function slotTerisi(ruangId, tanggal, jam) {
  const awal = jamString(jam);
  const akhir = jamString(jam + 1);
  return cariBentrok(
    { ruangId: ruangId, tanggal: tanggal, mulai: awal, selesai: akhir },
    semuaJadwal()
  );
}

function renderJadwal() {
  const ruangId = document.getElementById("jr").value;
  const tanggal = document.getElementById("jt").value;
  const wadah = document.getElementById("slot");
  const info = document.getElementById("infoJadwal");

  while (wadah.firstChild) wadah.removeChild(wadah.firstChild);

  if (!ruangId || !tanggal) {
    info.textContent = "Pilih ruang dan tanggal untuk melihat jam yang tersedia.";
    return;
  }

  const ruang = cariRuang(ruangId);
  info.textContent = "Ruang " + ruang.nama + ", " + formatTanggal(tanggal) + ".";

  for (let j = JAM_BUKA; j < JAM_TUTUP; j++) {
    const terisi = slotTerisi(ruangId, tanggal, j);
    const kotak = document.createElement("div");
    const status = document.createElement("span");
    kotak.textContent = dua(j) + ".00";
    status.textContent = terisi ? "Terisi" : "Tersedia";

    if (terisi) {
      kotak.classList.add("isi");
      kotak.setAttribute("title", terisi.kegiatan);
    }

    kotak.appendChild(status);
    wadah.appendChild(kotak);
  }
}

function isiPanelBeranda() {
  const hariIni = tanggalISO(0);
  let agenda = "Belum ada agenda";

  for (let i = 0; i < jadwalContoh.length; i++) {
    if (jadwalContoh[i].tanggal === hariIni) {
      agenda = formatJam(jadwalContoh[i].mulai) + " " + jadwalContoh[i].kegiatan;
      break;
    }
  }
  $("#heroAgenda").text(agenda);

  let kosong = "Belum ada jam kosong";
  for (let j = JAM_BUKA; j < JAM_TUTUP - 1; j++) {
    if (!slotTerisi("R03", hariIni, j) && !slotTerisi("R03", hariIni, j + 1)) {
      kosong = dua(j) + ".00 - " + dua(j + 2) + ".00";
      break;
    }
  }
  $("#heroKosong").text(kosong);
}

const formPesan = document.getElementById("formPesan");
const urutanKolom = [
  "nama",
  "email",
  "telepon",
  "ruangForm",
  "tanggal",
  "mulai",
  "selesai",
  "peserta",
  "keperluan"
];

function validasiKolom(id) {
  const el = document.getElementById(id);
  const nilai = el.value.trim();

  switch (id) {
    case "nama":
      if (!nilai) return "Nama pemesan wajib diisi.";
      if (nilai.length < 3) return "Nama minimal 3 karakter.";
      if (!/^[A-Za-zÀ-ÿ .'’]+$/.test(nilai)) {
        return "Nama hanya boleh berisi huruf, spasi, titik, dan apostrof.";
      }
      return "";
    case "email":
      if (!nilai) return "Email wajib diisi.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(nilai)) {
        return "Format email tidak valid. Contoh: nama@domain.com.";
      }
      return "";
    case "telepon":
      if (!nilai) return "Nomor telepon wajib diisi.";
      if (!/^(08|\+628)[0-9]+$/.test(nilai)) {
        return "Nomor telepon harus diawali 08 atau +628 dan hanya berisi angka.";
      }
      if (nilai.length < 10 || nilai.length > 14) {
        return "Nomor telepon harus 10 sampai 14 karakter.";
      }
      return "";
    case "ruangForm":
      return nilai ? "" : "Pilih ruang terlebih dahulu.";
    case "tanggal":
      if (!nilai) return "Tanggal wajib diisi.";
      if (nilai < tanggalISO(0)) return "Tanggal tidak boleh sebelum hari ini.";
      return "";
    case "mulai": {
      if (!nilai) return "Pilih jam mulai.";
      const tgl = document.getElementById("tanggal").value;
      if (tgl === tanggalISO(0)) {
        const skrg = new Date();
        if (nilai < dua(skrg.getHours()) + ":" + dua(skrg.getMinutes())) {
          return "Jam mulai hari ini sudah lewat.";
        }
      }
      return "";
    }
    case "selesai": {
      if (!nilai) return "Pilih jam selesai.";
      const mulai = document.getElementById("mulai").value;
      if (mulai && nilai <= mulai) return "Jam selesai harus setelah jam mulai.";
      return "";
    }
    case "peserta": {
      if (!nilai) return "Jumlah peserta wajib diisi.";
      const n = Number(nilai);
      if (!Number.isInteger(n) || n < 2) return "Jumlah peserta minimal 2 orang.";
      const ruang = cariRuang(document.getElementById("ruangForm").value);
      if (ruang && n > ruang.kapasitas) {
        return "Jumlah peserta melebihi kapasitas ruang " + ruang.nama + " (" + ruang.kapasitas + " orang).";
      }
      return "";
    }
    case "keperluan":
      if (!nilai) return "Keperluan wajib diisi.";
      if (nilai.length < 5) return "Keperluan minimal 5 karakter.";
      if (nilai.length > 150) return "Keperluan maksimal 150 karakter.";
      return "";
  }
  return "";
}

function tampilkanError(id, pesan) {
  const el = document.getElementById(id);
  const induk = el.closest(".bidang");
  let p = induk.querySelector(".pesan-error");
  if (!p) {
    p = document.createElement("p");
    p.className = "pesan-error";
    p.id = "err-" + id;
    induk.appendChild(p);
  }
  p.textContent = pesan;
  el.classList.add("salah");
  el.setAttribute("aria-invalid", "true");
  el.setAttribute("aria-describedby", p.id);
}

function hapusError(id) {
  const el = document.getElementById(id);
  const p = el.closest(".bidang").querySelector(".pesan-error");
  if (p) p.remove();
  el.classList.remove("salah");
  el.removeAttribute("aria-invalid");
  el.removeAttribute("aria-describedby");
}

function periksaKolom(id) {
  const pesan = validasiKolom(id);
  if (pesan) {
    tampilkanError(id, pesan);
  } else {
    hapusError(id);
  }
  return pesan === "";
}

formPesan.addEventListener("submit", function (e) {
  e.preventDefault();

  let valid = true;
  let pertama = null;
  for (let i = 0; i < urutanKolom.length; i++) {
    if (!periksaKolom(urutanKolom[i])) {
      valid = false;
      if (!pertama) pertama = urutanKolom[i];
    }
  }
  if (!valid) {
    document.getElementById(pertama).focus();
    tampilkanNotifikasi("Periksa kembali kolom yang bertanda merah.", true);
    return;
  }

  const ruang = cariRuang(document.getElementById("ruangForm").value);
  const baru = {
    ruangId: ruang.id,
    tanggal: document.getElementById("tanggal").value,
    mulai: document.getElementById("mulai").value,
    selesai: document.getElementById("selesai").value
  };

  const bentrok = cariBentrok(baru, semuaJadwal());
  if (bentrok) {
    tampilkanError(
      "selesai",
      'Jadwal bentrok dengan "' +
        bentrok.kegiatan +
        '" pukul ' +
        formatJam(bentrok.mulai) +
        " - " +
        formatJam(bentrok.selesai) +
        ". Pilih jam lain."
    );
    document.getElementById("mulai").focus();
    tampilkanNotifikasi("Pesanan ditolak karena jadwal bentrok.", true);
    return;
  }

  daftarPesanan.push({
    id: kodeBaru(),
    nama: document.getElementById("nama").value.trim(),
    email: document.getElementById("email").value.trim(),
    telepon: document.getElementById("telepon").value.trim(),
    ruangId: ruang.id,
    ruangNama: ruang.nama,
    tanggal: baru.tanggal,
    mulai: baru.mulai,
    selesai: baru.selesai,
    peserta: Number(document.getElementById("peserta").value),
    keperluan: document.getElementById("keperluan").value.trim(),
    catatan: document.getElementById("catatan").value.trim()
  });

  simpanPesanan();
  renderTabel();
  renderJadwal();
  isiPanelBeranda();
  tampilkanNotifikasi("Pesanan berhasil disimpan.");

  formPesan.reset();
  bersihkanForm();
});

document.getElementById("resetForm").addEventListener("click", function () {
  setTimeout(bersihkanForm, 0);
});

function bersihkanForm() {
  urutanKolom.forEach(hapusError);
  document.getElementById("hitung").textContent = "0/150 karakter";
  document.getElementById("infoKapasitas").textContent = "";
  document.getElementById("peserta").removeAttribute("max");
  document.getElementById("tanggal").value = tanggalISO(0);
}

function kodeBaru() {
  let maks = 0;
  for (let i = 0; i < daftarPesanan.length; i++) {
    const n = parseInt(String(daftarPesanan[i].id).replace("RT-", ""), 10);
    if (n > maks) maks = n;
  }
  return "RT-" + String(maks + 1).padStart(3, "0");
}

document.getElementById("keperluan").addEventListener("input", function () {
  document.getElementById("hitung").textContent = this.value.length + "/150 karakter";
});

function infoKapasitas() {
  const ruang = cariRuang(document.getElementById("ruangForm").value);
  const info = document.getElementById("infoKapasitas");
  const peserta = document.getElementById("peserta");
  if (ruang) {
    info.textContent = "Kapasitas maksimal " + ruang.kapasitas + " orang, lantai " + ruang.lantai + ".";
    peserta.setAttribute("max", ruang.kapasitas);
  } else {
    info.textContent = "";
    peserta.removeAttribute("max");
  }
}

document.getElementById("ruangForm").addEventListener("change", function () {
  infoKapasitas();
  if (document.getElementById("peserta").classList.contains("salah")) periksaKolom("peserta");
});

document.getElementById("jr").addEventListener("change", renderJadwal);
document.getElementById("jt").addEventListener("change", renderJadwal);

formPesan.addEventListener("input", koreksiLangsung);
formPesan.addEventListener("change", koreksiLangsung);

function koreksiLangsung(e) {
  const id = e.target.id;
  if (urutanKolom.indexOf(id) !== -1 && e.target.classList.contains("salah")) periksaKolom(id);
  if (id === "mulai" && document.getElementById("selesai").classList.contains("salah")) {
    periksaKolom("selesai");
  }
}

function renderTabel() {
  const $isi = $("#isiTabel").empty();
  $("#kosong").toggle(daftarPesanan.length === 0);
  $("#tabelPesanan").toggle(daftarPesanan.length > 0);

  for (let i = 0; i < daftarPesanan.length; i++) {
    const p = daftarPesanan[i];
    const $aksi = $("<div>").addClass("sel-aksi").append(
      $("<button>").attr({ type: "button", "data-id": p.id }).addClass("tombol kecil btn-detail").text("Detail"),
      $("<button>").attr({ type: "button", "data-id": p.id }).addClass("tombol kecil hapus btn-hapus").text("Hapus")
    );
    const $baris = $("<tr>").attr("data-id", p.id).append(
      $("<td>").attr("data-label", "Kode").text(p.id),
      $("<td>").attr("data-label", "Nama").text(p.nama),
      $("<td>").attr("data-label", "Ruang").text(p.ruangNama),
      $("<td>").attr("data-label", "Tanggal").text(formatTanggal(p.tanggal)),
      $("<td>").attr("data-label", "Jam").text(formatJam(p.mulai) + " - " + formatJam(p.selesai)),
      $("<td>").attr("data-label", "Peserta").text(p.peserta),
      $("<td>").attr("data-label", "Aksi").append($aksi)
    );
    $isi.append($baris);
  }
}

$(function () {
  isiPilihanJam();
  document.getElementById("tanggal").min = tanggalISO(0);
  document.getElementById("tanggal").value = tanggalISO(0);
  document.getElementById("jt").value = tanggalISO(0);
  renderTabel();
  ambilDataRuang();

  $("#cobaLagi").click(ambilDataRuang);

  $("#burger").click(function () {
    const $menu = $("#menu");
    $menu.slideToggle(200, function () {
      const terbuka = $menu.is(":visible");
      $("#burger").attr({
        "aria-expanded": terbuka,
        "aria-label": terbuka ? "Tutup menu" : "Buka menu"
      });
    });
  });

  $("#menu a").click(function () {
    if (window.innerWidth <= 860) {
      $("#menu").slideUp(200);
      $("#burger").attr({
        "aria-expanded": "false",
        "aria-label": "Buka menu"
      });
    }
  });

  $(window).on("resize", function () {
    if (window.innerWidth > 860) $("#menu").removeAttr("style");
  });

  $("#menu a")
    .mouseenter(function () {
      $(this).addClass("sorot");
    })
    .mouseleave(function () {
      $(this).removeClass("sorot");
    });

  $("#cari").keyup(tampilkanKartu);
  $("#filterKapasitas").on("change", tampilkanKartu);

  $("#formPesan input, #formPesan select, #formPesan textarea")
    .focus(function () {
      $(this).closest(".bidang").addClass("fokus");
    })
    .blur(function () {
      $(this).closest(".bidang").removeClass("fokus");
      if (urutanKolom.indexOf(this.id) !== -1 && $(this).val().trim() !== "") {
        periksaKolom(this.id);
      }
    });

  $("#kartu").on("click", ".btn-pesan", function () {
    $("#ruangForm").val($(this).data("id"));
    document.getElementById("ruangForm").dispatchEvent(new Event("change", { bubbles: true }));
  });

  $("#isiTabel").on("click", ".btn-detail", function () {
    const id = $(this).data("id");
    const $baris = $(this).closest("tr");
    const $sudah = $baris.next(".detail");
    if ($sudah.length) {
      $sudah.find(".isi-detail").slideUp(200, function () {
        $sudah.remove();
      });
      return;
    }

    let p = null;
    for (let i = 0; i < daftarPesanan.length; i++) {
      if (daftarPesanan[i].id === id) {
        p = daftarPesanan[i];
        break;
      }
    }
    if (!p) return;

    const $isi = $("<div>").addClass("isi-detail").hide().append(
      $("<p>").text("Email: " + p.email + " | Telepon: " + p.telepon),
      $("<p>").text("Keperluan: " + p.keperluan),
      $("<p>").text("Catatan: " + (p.catatan || "-"))
    );
    $("<tr>").addClass("detail").append($("<td>").attr("colspan", 7).append($isi)).insertAfter($baris);
    $isi.slideDown(200);
  });

  $("#isiTabel").on("click", ".btn-hapus", function () {
    const id = $(this).data("id");
    if (!window.confirm("Hapus pesanan " + id + "?")) return;
    for (let i = 0; i < daftarPesanan.length; i++) {
      if (daftarPesanan[i].id === id) {
        daftarPesanan.splice(i, 1);
        break;
      }
    }
    simpanPesanan();
    renderTabel();
    renderJadwal();
    isiPanelBeranda();
    tampilkanNotifikasi("Pesanan " + id + " dihapus.");
  });
});

(function () {
  const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bagian = Array.prototype.slice.call(document.querySelectorAll("main section"));
  const tautan = document.querySelectorAll("#menu a");
  let jalan = false;

  function perbarui() {
    const y = window.scrollY;
    if (!kurangiGerak) {
      document.querySelectorAll("[data-speed]").forEach(function (el) {
        el.style.transform = "translate3d(0," + (y * el.dataset.speed) + "px,0)";
      });
      document.querySelectorAll("[data-float]").forEach(function (el) {
        el.style.translate = "0 " + (Math.min(y, 700) * el.dataset.float) + "px";
      });
    }

    let aktif = bagian[0].id;
    for (let i = 0; i < bagian.length; i++) {
      if (bagian[i].getBoundingClientRect().top <= window.innerHeight * 0.35) {
        aktif = bagian[i].id;
      }
    }
    tautan.forEach(function (a) {
      a.classList.toggle("aktif", a.getAttribute("href") === "#" + aktif);
    });
    jalan = false;
  }

  window.addEventListener("scroll", function () {
    if (jalan) return;
    jalan = true;
    requestAnimationFrame(perbarui);
  }, { passive: true });
})();