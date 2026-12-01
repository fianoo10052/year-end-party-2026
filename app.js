(() => {
  const cfg = window.EVENT_CONFIG || {};
  const form = document.getElementById("rsvpForm");
  const submitButton = document.getElementById("submitButton");
  const message = document.getElementById("formMessage");
  const guestList = document.getElementById("guestList");
  const guestCount = document.getElementById("guestCount");
  const capacityText = document.getElementById("capacityText");
  const capacityBar = document.getElementById("capacityBar");
  const capacityNote = document.getElementById("capacityNote");
  let supabase = null;

  const configured = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.includes("PASTE_") && !cfg.SUPABASE_ANON_KEY.includes("PASTE_");

  if (window.supabase && configured) {
    supabase = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  }

  function showMessage(text, type) {
    message.textContent = text;
    message.className = `message show ${type}`;
  }

  function updateCapacity(count) {
    const cap = Number(cfg.EVENT_CAPACITY || 24);
    const used = Math.min(count, cap);
    capacityText.textContent = `${used} / ${cap} TERISI`;
    guestCount.textContent = used;
    capacityBar.style.width = `${Math.min(100, (used / cap) * 100)}%`;
    capacityNote.textContent = count >= cap ? "Kuota penuh. Pendaftaran ditutup." : `${cap - count} slot masih tersedia.`;
    submitButton.disabled = count >= cap;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    }[char]));
  }

  async function loadGuests() {
    if (!supabase) {
      guestList.innerHTML = '<p class="empty">Database belum dikonfigurasi. Hubungkan Supabase untuk mengaktifkan RSVP dan guest list bersama.</p>';
      capacityText.textContent = "BELUM AKTIF";
      capacityNote.textContent = "Menunggu konfigurasi database.";
      guestCount.textContent = "—";
      submitButton.disabled = true;
      return;
    }

    const { data, error } = await supabase
      .from("public_guest_list")
      .select("display_name, created_at")
      .order("created_at", { ascending: true })
      .limit(Number(cfg.EVENT_CAPACITY || 24));

    if (error) {
      guestList.innerHTML = '<p class="empty">Guest list belum dapat dimuat. Coba refresh halaman.</p>';
      return;
    }

    const people = data || [];
    updateCapacity(people.length);
    guestList.innerHTML = people.length
      ? people.map((person, index) =>
          `<div class="guest-item"><span>${String(index + 1).padStart(2, "0")}</span><strong>${escapeHtml(person.display_name)}</strong></div>`
        ).join("")
      : '<p class="empty">Belum ada peserta terdaftar. Jadilah yang pertama mengisi slot.</p>';
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!supabase) {
      showMessage("RSVP belum aktif. Admin perlu menghubungkan database Supabase terlebih dahulu.", "error");
      return;
    }

    const name = document.getElementById("fullName").value.trim();
    if (!name || name.length > 80) {
      showMessage("Masukkan nama lengkap (maksimal 80 karakter).", "error");
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "MENGIRIM…";
    showMessage("Menyimpan pendaftaran…", "success");

    try {
      const { data, error } = await supabase.rpc("register_event_guest", { p_name: name });
      if (error) throw error;

      if (data && data.status === "full") {
        showMessage("Maaf, kuota 24 orang sudah terpenuhi.", "error");
      } else {
        showMessage("RSVP berhasil! Nama kamu sudah masuk ke guest list.", "success");
        form.reset();
      }
    } catch (error) {
      console.error(error);
      showMessage(error.message || "Pendaftaran gagal. Silakan coba lagi.", "error");
    } finally {
      await loadGuests();
      submitButton.innerHTML = 'DAFTAR SEKARANG <b>↗</b>';
    }
  });

  loadGuests();
  if (supabase) {
    supabase.channel("guest-list-updates")
      .on("postgres_changes", { event: "*", schema: "public", table: "public_guest_list" }, loadGuests)
      .subscribe();
  }
})();
