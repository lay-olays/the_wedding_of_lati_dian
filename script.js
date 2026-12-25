const STORAGE_KEY = "wedding_demo_data_v3";

const defaultData = {
  names: "Lati & Dian",
  eventDate: "2027-01-20T09:00",
  location: "Pondok Abah, Cikopo Sel-Nagrog, Sukamahi-megamendung",
  account: "1234567890",
  wishes: [
    { name: "Rina", status: "Hadir", message: "Selamat menempuh hidup baru!" }
  ]
};

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { ...defaultData, wishes: [...defaultData.wishes] };
    const parsed = JSON.parse(saved);
    return {
      ...defaultData,
      ...parsed,
      wishes: Array.isArray(parsed.wishes) ? parsed.wishes : [...defaultData.wishes]
    };
  } catch {
    return { ...defaultData, wishes: [...defaultData.wishes] };
  }
}

const state = loadData();

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getGuestFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("kpd") || "Tamu Undangan";
}

function formatTanggalIndo(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function render() {
  document.getElementById("guest-name").textContent = getGuestFromUrl();
  document.getElementById("cover-names").textContent = state.names;
  document.getElementById("hero-names").textContent = state.names;
  document.getElementById("cover-date").textContent = formatTanggalIndo(state.eventDate);
  document.getElementById("hero-location").textContent = state.location;

  const wishList = document.getElementById("wish-list");
  wishList.innerHTML = state.wishes
    .map(
      (w) => `
        <li class="wish-item">
          <strong>${escapeHtml(w.name)}</strong> <span>(${escapeHtml(w.status)})</span>
          <p style="margin:6px 0 0">${escapeHtml(w.message)}</p>
        </li>
      `
    )
    .join("");
}

function updateCountdown() {
  const target = new Date(state.eventDate).getTime();
  const diff = Number.isNaN(target) ? 0 : Math.max(0, target - Date.now());

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  document.getElementById("cd-days").textContent = String(days).padStart(2, "0");
  document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("cd-mins").textContent = String(mins).padStart(2, "0");
  document.getElementById("cd-secs").textContent = String(secs).padStart(2, "0");
}

// Musik latar
const audio = document.getElementById("bg-music");
const musicBtn = document.getElementById("music-btn");

function syncMusicButton() {
  const playing = !audio.paused;
  musicBtn.textContent = playing ? "Musik: On" : "Musik: Off";
  musicBtn.setAttribute("aria-pressed", String(playing));
}

async function toggleMusic() {
  try {
    if (audio.paused) {
      await audio.play();
    } else {
      audio.pause();
    }
  } catch {
    alert("Pastikan file assets/music.mp3 ada dan dibuka lewat server/hosting.");
  }
  syncMusicButton();
}

musicBtn.addEventListener("click", toggleMusic);
audio.addEventListener("play", syncMusicButton);
audio.addEventListener("pause", syncMusicButton);

// Auto Scroll
const scrollBtn = document.getElementById("scroll-btn");
let autoScrollTimer = null;

function syncScrollButton() {
  const active = autoScrollTimer !== null;
  scrollBtn.textContent = active ? "Auto Scroll: On" : "Auto Scroll: Off";
  scrollBtn.setAttribute("aria-pressed", String(active));
}

function stopAutoScroll() {
  if (autoScrollTimer !== null) {
    clearInterval(autoScrollTimer);
    autoScrollTimer = null;
    syncScrollButton();
  }
}

function startAutoScroll() {
  if (autoScrollTimer !== null) return;
  autoScrollTimer = setInterval(() => {
    const reachedBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (reachedBottom) {
      stopAutoScroll();
      return;
    }
    window.scrollBy(0, 1);
  }, 30);
  syncScrollButton();
}

scrollBtn.addEventListener("click", () => {
  if (autoScrollTimer !== null) {
    stopAutoScroll();
  } else {
    startAutoScroll();
  }
});

["wheel", "touchstart"].forEach((evt) => {
  window.addEventListener(evt, stopAutoScroll, { passive: true });
});

// Buka undangan
document.getElementById("open-btn").addEventListener("click", async () => {
  document.getElementById("cover").classList.add("hidden");
  document.getElementById("content").classList.remove("hidden");
  try {
    await audio.play();
  } catch {
    // Abaikan jika diblokir browser
  }
  syncMusicButton();
  startAutoScroll();
});

// Salin rekening
document.getElementById("copy-btn").addEventListener("click", async (e) => {
  try {
    await navigator.clipboard.writeText(state.account);
    e.currentTarget.textContent = "Tersalin";
    setTimeout(() => {
      e.currentTarget.textContent = "Salin";
    }, 1500);
  } catch {
    alert("Gagal menyalin nomor rekening.");
  }
});

// Submit RSVP
// ... kode di atasnya (Salin rekening) biarkan tetap seperti semula ...
document.getElementById("copy-btn").addEventListener("click", async (e) => {
  try {
    await navigator.clipboard.writeText(state.account);
    e.currentTarget.textContent = "Tersalin";
    setTimeout(() => {
      e.currentTarget.textContent = "Salin";
    }, 1500);
  } catch {
    alert("Gagal menyalin nomor rekening.");
  }
});

// ⬇️ TEMPELKAN KODE BARU DI SINI (menggantikan blok Submit RSVP lama) ⬇️
const RSVP_ENDPOINT = "https://script.google.com/macros/s/AKfycbwsvS6QUPfYIo5QzDPzG0zY3SR20n_cTzAXgBIs3ZF14Og5lGrCfvebuyYC5O8Ft6awaA/exec";

const rsvpForm = document.getElementById("rsvp-form");
const rsvpSubmit = document.getElementById("rsvp-submit");
const rsvpFeedback = document.getElementById("rsvp-feedback");

if (rsvpForm) {
  rsvpForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
      name: document.getElementById("rsvp-name").value.trim(),
      status: document.getElementById("rsvp-status").value,
      message: document.getElementById("rsvp-msg").value.trim()
    };

    if (!payload.name || !payload.message) return;

    rsvpSubmit.disabled = true;
    rsvpFeedback.textContent = "Mengirim ucapan...";

    try {
      await fetch(RSVP_ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });

      rsvpForm.reset();
      rsvpFeedback.textContent = "Terima kasih, ucapan Anda sudah terkirim.";
    } catch {
      rsvpFeedback.textContent = "Gagal mengirim. Coba beberapa saat lagi.";
    } finally {
      rsvpSubmit.disabled = false;
    }
  });
}

// ⬆️ BATAS AKHIR KODE RSVP BARU ⬆️

render();
updateCountdown();
setInterval(updateCountdown, 1000);
