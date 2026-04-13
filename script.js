function cekKelulusan() {
  var nisn = document.getElementById("nisn").value.trim();
  var hasil = document.getElementById("hasil");
  var tombol = document.getElementById("tombol");

  if (!nisn) {
    hasil.classList.remove("hidden");
    hasil.innerHTML = "<p style='color:red;'>Masukkan NISN dulu</p>";
    return;
  }

  tombol.disabled = true;
  tombol.innerText = "Memproses...";
  hasil.classList.remove("hidden");
  hasil.innerHTML = `
  <div class="skeleton-card">
    <div class="skeleton skeleton-img"></div>
    <div class="skeleton skeleton-text"></div>
    <div class="skeleton skeleton-text short"></div>
    <div class="skeleton skeleton-bar"></div>
    <div class="skeleton skeleton-bar"></div>
  </div>
`; 

const cache = JSON.parse(localStorage.getItem("data_" + nisn));

if (cache && (Date.now() - cache.time < 3600000)) {
  tombol.disabled = false;
  tombol.innerText = "Cek Kelulusan";

  tampilkanData(cache.data);
  return;
}

  fetch("https://script.google.com/macros/s/AKfycbxXEr4Vp0fT-NN6NZd75pV_weUUUrausgsVK4LuS1aRNNc0Ja4aLOzpn47VJSc2pQ-0IQ/exec?nisn=" + encodeURIComponent(nisn))
  .then(response => response.json())
  .then(data => {
    localStorage.setItem("data_" + nisn, JSON.stringify({
  data: data,
  time: Date.now()
}));
      tombol.disabled = false;
      tombol.innerText = "Cek Kelulusan";

      if (data.error) {
        hasil.innerHTML = "<p style='color:red;'>Data tidak ditemukan</p>";
        Swal.fire({
        title: "Data Tidak Ditemukan!",
        text: "Silakan masukkan NISN yang valid.",
        icon: "error",
        timer: 1500,
        timerProgressBar: true,
        showConfirmButton: false
      });
      } else {
        var statusClass = data.status === "LULUS" ? "lulus" : "tidak";
      tampilkanData(data);
}
    
      
    })
    .catch(() => {
      tombol.disabled = false;
      tombol.innerText = "Cek Kelulusan";
      hasil.innerHTML = "<p style='color:red;'>Terjadi kesalahan</p>";
    });
}

function cetak() {
  window.print();
}

function confettiLulus() {
  var duration = 4 * 1000;
  var end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 7,
      spread: 120,
      startVelocity: 30,
      origin: { y: 0.6 }
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  })();
}

function buatProgress(label, nilai) {
  let warna = "#00ffcc"; 

  if (nilai < 75) {
    warna = "#ff4d6d"; 
  } else if (nilai < 85) {
    warna = "#ffd166"; 
  }

  return `
    <div class="progress-group">
      <div class="progress-label">
        <span>${label}</span>
        <span>${nilai}</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" data-width="${nilai}" style="background:${warna};"></div>
      </div>
    </div>
  `;
}

function buatChart(data) {
  const ctx = document.getElementById("nilaiChart").getContext("2d");

  new Chart(ctx, {
    type: "bar",
    data: {
      labels: [
        "Matematika",
        "B. Indonesia",
        "B. Inggris",
        "Informatika",
        "Fisika"
      ],
      datasets: [{
        label: "Nilai",
        data: [
          data.matematika,
          data.bahasaindonesia,
          data.bahasainggris,
          data.informatika,
          data.fisika
        ],
        backgroundColor: [
          "#00c6ff",
          "#667eea",
          "#764ba2",
          "#00ffcc",
          "#ff9966"
        ],
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100
        }
      }
    }
  });
}

function tampilkanData(data) {
  var hasil = document.getElementById("hasil");
  var statusClass = data.status === "LULUS" ? "lulus" : "tidak";

  hasil.innerHTML = `
<div class="card print-area">

  <div class="header-print full">
    <h2>HASIL KELULUSAN</h2>
    <p>Tahun Ajaran 2025/2026</p>
  </div>

  <div class="big-text full ${data.status === "LULUS" ? "success-text" : "fail-text"}">
    ${data.status === "LULUS" ? "🎉 SELAMAT! 🎉" : "TETAP SEMANGAT 💪"}
  </div>

  <!-- KIRI -->
  <div class="left">
    <h3>${data.nama}</h3>
    <p>${data.kelas}</p>
    <p class="${statusClass}">${data.status}</p>

    <div class="section">
      ${buatProgress("Matematika", data.matematika)}
      ${buatProgress("Bahasa Indonesia", data.bahasaindonesia)}
      ${buatProgress("Bahasa Inggris", data.bahasainggris)}
      ${buatProgress("Informatika", data.informatika)}
      ${buatProgress("Fisika", data.fisika)}
    </div>

    <p><b>Rata-rata: ${data.ratarata}</b></p>
  </div>

  <!-- KANAN -->
  <div class="right">
    <img src="${data.foto}" 
      onerror="this.src='https://dummyimage.com/150x150/cccccc/000000&text=No+Image'" 
      class="foto-siswa">
    
    <canvas id="nilaiChart" height="200"></canvas>
  </div>

  <div class="ttd full">
    <p>Kepala Sekolah</p>
    <br><br>
    <p><b>(________________)</b></p>
  </div>

  <button class="print-btn" onclick="cetak()">Cetak Hasil</button>

</div>
`;

  setTimeout(() => {
    buatChart(data);
  }, 100);

  setTimeout(() => {
    document.querySelectorAll(".progress-fill").forEach(bar => {
      bar.style.width = bar.getAttribute("data-width") + "%";
    });
  }, 100);

  if (data.status === "LULUS") {
    confettiLulus();
  } else {
    setTimeout(() => {
      hasil.classList.add("shake");

      setTimeout(() => {
        hasil.classList.remove("shake");
      }, 500);
    }, 100);
  }
}