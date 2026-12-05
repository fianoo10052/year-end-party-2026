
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
  const eventPass = document.getElementById("eventPass");
  const passName = document.getElementById("passName");
  const passNumber = document.getElementById("passNumber");

  const adminLoginForm = document.getElementById("adminLoginForm");
  const adminEmail = document.getElementById("adminEmail");
  const adminLoginButton = document.getElementById("adminLoginButton");
  const adminSession = document.getElementById("adminSession");
  const adminIdentity = document.getElementById("adminIdentity");
  const adminLogoutButton = document.getElementById("adminLogoutButton");
  const adminStatus = document.getElementById("adminStatus");

  const ADMIN_EMAIL = "tarsisiusfiano@gmail.com";

  let supabase = null;
  let currentUser = null;
  let isAdmin = false;

  const configured =
    cfg.SUPABASE_URL &&
    cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.includes("PASTE_") &&
    !cfg.SUPABASE_ANON_KEY.includes("PASTE_");

  if (window.supabase && configured) {
    supabase = window.supabase.createClient(
      cfg.SUPABASE_URL,
      cfg.SUPABASE_ANON_KEY
    );
  }

  // COUNTDOWN: 18 Desember 2026 pukul 21.00 WIB (UTC+7)
  function startCountdown() {
    const target = new Date("2026-12-18T21:00:00+07:00").getTime();
    const fields = {
      days: document.getElementById("countDays"),
      hours: document.getElementById("countHours"),
      minutes: document.getElementById("countMinutes"),
      seconds: document.getElementById("countSeconds")
    };
    const note = document.getElementById("countdownNote");

    function tick() {
      const remaining = target - Date.now();

      if (remaining <= 0) {
        Object.values(fields).forEach(field => {
          if (field) field.textContent = "00";
        });
        if (note) note.textContent = "THE CELEBRATION HAS BEGUN";
        return;
      }

      const values = {
        days: Math.floor(remaining / 86400000),
        hours: Math.floor((remaining % 86400000) / 3600000),
        minutes: Math.floor((remaining % 3600000) / 60000),
        seconds: Math.floor((remaining % 60000) / 1000)
      };

      Object.entries(values).forEach(([key, value]) => {
        if (fields[key]) {
          fields[key].textContent = String(value).padStart(2, "0");
        }
      });

      window.setTimeout(tick, 1000);
    }

    tick();
  }

  function showEventPass(guest) {
    if (!guest || !guest.id || !guest.registration_no || !eventPass) return;
    const number = String(guest.registration_no).padStart(3, "0");
    passName.textContent = guest.display_name || "Guest";
    passNumber.textContent = `#${number}/024`;
    eventPass.hidden = false;
    eventPass.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  startCountdown();

  function showMessage(text, type) {
    message.textContent = text;
    message.className = `message show ${type}`;
  }

  function updateCapacity(count) {
    const cap = Number(cfg.EVENT_CAPACITY || 24);
    const used = Math.min(count, cap);

    capacityText.textContent = `${used} / ${cap} TERISI`;
    guestCount.textContent = used;
    capacityBar.style.width =
      `${Math.min(100, (used / cap) * 100)}%`;

    capacityNote.textContent =
      count >= cap
        ? "Kuota penuh. Pendaftaran ditutup."
        : `${cap - count} slot masih tersedia.`;

    submitButton.disabled = count >= cap;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[char]));
  }

  
function updateAdminUI() {
  isAdmin =
    !!currentUser &&
    currentUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  adminLoginForm.hidden = isAdmin;
  adminSession.hidden = !isAdmin;

  if (isAdmin) {
    adminIdentity.textContent = currentUser.email;
    adminStatus.textContent =
      "Login admin aktif. Kamu sekarang bisa menghapus peserta.";
  } else if (currentUser) {
    adminStatus.textContent =
      "Akun ini bukan akun admin yang diizinkan.";
  } else {
    adminStatus.textContent = "";
  }

  loadGuests();
}

  async function loadGuests() {
    if (!supabase) {
      guestList.innerHTML =
        '<p class="empty">Database belum dikonfigurasi.</p>';
      capacityText.textContent = "BELUM AKTIF";
      capacityNote.textContent = "Menunggu konfigurasi database.";
      guestCount.textContent = "—";
      submitButton.disabled = true;
      return;
    }

    const { data, error } = await supabase
      .from("public_guest_list")
      .select("id, display_name, registration_no, created_at")
      .order("registration_no", { ascending: true })
      .limit(Number(cfg.EVENT_CAPACITY || 24));

    if (error) {
      console.error(error);
      guestList.innerHTML =
        '<p class="empty">Guest list belum dapat dimuat. Coba refresh halaman.</p>';
      return;
    }

    const people = data || [];
    updateCapacity(people.length);

    guestList.innerHTML = people.length
      ? people.map(person => `
          <div class="guest-item">
            <span>${String(person.registration_no).padStart(3, "0")}</span>
            <strong>${escapeHtml(person.display_name)}</strong>
            ${
              isAdmin
                ? `<button
                    type="button"
                    class="delete-guest"
                    data-delete-id="${escapeHtml(person.id)}"
                  >HAPUS</button>`
                : ""
            }
          </div>
        `).join("")
      : '<p class="empty">Belum ada peserta terdaftar. Jadilah yang pertama mengisi slot.</p>';
  }

  // LOGIN ADMIN
  adminLoginForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!supabase) return;

    const email = adminEmail.value.trim().toLowerCase();

    if (email !== ADMIN_EMAIL.toLowerCase()) {
      adminStatus.textContent =
        "Email tidak memiliki akses sebagai admin.";
      return;
    }

    adminLoginButton.disabled = true;
    adminLoginButton.textContent = "MENGIRIM LINK...";

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: window.location.origin
        }
      });

      if (error) throw error;

      adminStatus.textContent =
        "Link login sudah dikirim ke email admin. Buka email tersebut dan klik link untuk masuk.";
    } catch (error) {
      console.error(error);
      adminStatus.textContent =
        error.message || "Login gagal. Coba lagi.";
    } finally {
      adminLoginButton.disabled = false;
      adminLoginButton.textContent = "LOGIN ADMIN";
    }
  });

  // LOGOUT ADMIN
  adminLogoutButton.addEventListener("click", async () => {
    if (!supabase) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      adminStatus.textContent = error.message;
    }
  });

  // HAPUS PESERTA
  guestList.addEventListener("click", async event => {
    const button = event.target.closest(".delete-guest");

    if (!button || !isAdmin || !supabase) return;

    const guestId = button.dataset.deleteId;

    if (!confirm("Yakin ingin menghapus peserta ini dari guest list?")) {
      return;
    }

    button.disabled = true;
    button.textContent = "…";

    try {
      const { data, error } = await supabase
        .from("public_guest_list")
        .delete()
        .eq("id", guestId)
        .select("id");

      if (error) throw error;

      if (!data || data.length === 0) {
        throw new Error(
          "Peserta tidak terhapus. Periksa izin admin di Supabase."
        );
      }

      adminStatus.textContent =
        "Peserta berhasil dihapus dari guest list.";

      await loadGuests();
    } catch (error) {
      console.error(error);
      adminStatus.textContent =
        error.message || "Gagal menghapus peserta.";
      button.disabled = false;
      button.textContent = "HAPUS";
    }
  });

  // RSVP PESERTA
  form.addEventListener("submit", async event => {
    event.preventDefault();

    if (!supabase) {
      showMessage("RSVP belum aktif. Hubungkan database Supabase.", "error");
      return;
    }

    const name = document.getElementById("fullName").value.trim();
    if (eventPass) eventPass.hidden = true;

    if (!name || name.length > 80) {
      showMessage("Masukkan nama lengkap (maksimal 80 karakter).", "error");
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "MENGIRIM…";
    showMessage("Menyimpan pendaftaran…", "success");

    try {
      const { data, error } = await supabase.rpc(
        "register_event_guest",
        { p_name: name }
      );

      if (error) throw error;

      if (data && data.status === "full") {
        showMessage("Maaf, kuota 24 orang sudah terpenuhi.", "error");
      } else if (data && data.status === "registered") {
        showMessage(
          "RSVP berhasil! Digital Event Pass kamu sudah dibuat di bawah ini.",
          "success"
        );
        showEventPass({
          id: data.id,
          registration_no: data.registration_no,
          display_name: data.display_name || name
        });
        form.reset();
      } else {
        throw new Error("Respons pendaftaran tidak dikenali. Silakan hubungi panitia.");
      }
    } catch (error) {
      console.error(error);
      showMessage(
        error.message || "Pendaftaran gagal. Silakan coba lagi.",
        "error"
      );
    } finally {
      await loadGuests();
      submitButton.innerHTML = 'DAFTAR SEKARANG <b>↗</b>';
    }
  });

  // CEK STATUS LOGIN SAAT HALAMAN DIBUKA
  if (supabase) {
    supabase.auth.onAuthStateChange((_event, session) => {
      currentUser = session?.user || null;
      updateAdminUI();
    });

    supabase.channel("guest-list-updates")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "public_guest_list"
        },
        loadGuests
      )
      .subscribe();

    supabase.auth.getSession().then(({ data }) => {
      currentUser = data.session?.user || null;
      updateAdminUI();
    });
  } else {
    loadGuests();
  }
})();
