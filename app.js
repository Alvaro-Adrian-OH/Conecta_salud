// ==================== ESTADO Y DATOS INICIALES ====================
const DEFAULT_STATE = {
  session: null, // { role: 'paciente' | 'doctor', email: string, name: string }
  activeTab: "inicio",
  accessibility: {
    darkMode: false,
    largeFont: false,
    reducedUi: false
  },
  notifications: [
    { id: 1, text: "Recordatorio: control preventivo general programado esta semana.", unread: true },
    { id: 2, text: "Tu perfil y configuraciones de accesibilidad están sincronizados.", unread: true }
  ],
  // Datos para el rol PACIENTE (inspirado en boceto de Raúl y adultos/tercera edad)
  patient: {
    name: "Raúl Mendoza",
    age: 66,
    bloodType: "O+",
    reservas: [
      { id: "r1", especialidad: "Medicina General", doctor: "Dra. Elena Paredes", fecha: "Miércoles 9 Dic", hora: "09:30 AM", estado: "Confirmada" },
      { id: "r2", especialidad: "Cardiología Preventiva", doctor: "Dr. Carlos Huamán", fecha: "Viernes 11 Dic", hora: "11:00 AM", estado: "Pendiente" }
    ],
    preventivas: [
      { id: "p1", titulo: "Caminata suave de 25 minutos", frecuencia: "Diaria", descripcion: "Mejora la circulación y el ánimo sin impacto articular.", completada: false },
      { id: "p2", titulo: "Hidratación y control de presión arterial", frecuencia: "Mañana y tarde", descripcion: "Registra tu lectura en reposo antes del almuerzo.", completada: true },
      { id: "p3", titulo: "Vacunación estacional y chequeo visual", frecuencia: "Anual", descripcion: "Mantén al día tus controles preventivos recomendados.", completada: false }
    ],
    historial: [
      { id: "h1", fecha: "18 Nov 2026", titulo: "Hemograma completo y perfil lipídico", profesional: "Laboratorio Conecta Salud", resumen: "Valores dentro de rangos esperados para control de rutina." },
      { id: "h2", fecha: "02 Oct 2026", titulo: "Consulta de Medicina General", profesional: "Dra. Elena Paredes", resumen: "Buena tolerancia al ejercicio leve; continuar control semestral." }
    ],
    recomendaciones: [
      "Mantén una rutina de sueño constante de 7 a 8 horas.",
      "Lleva contigo tus últimos resultados de laboratorio a cada consulta.",
      "Si notas letras pequeñas, activa 'Aumentar tamaño de letra' en Perfil."
    ]
  },
  // Datos para el rol DOCTOR (inspirado en boceto de Agenda semanal y organización)
  doctor: {
    name: "Dra. Elena Paredes",
    specialty: "Medicina Interna y Preventiva",
    cmp: "CMP 048291",
    agenda: [
      { id: "a1", dia: "Lunes", hora: "9:00 AM", paciente: "Raúl Mendoza", motivo: "Control preventivo y revisión de presión", estado: "Programada" },
      { id: "a2", dia: "Martes", hora: "10:00 AM", paciente: "Lucía Quispe", motivo: "Seguimiento de resultados de laboratorio", estado: "Programada" },
      { id: "a3", dia: "Miércoles", hora: "11:30 AM", paciente: "Jorge Salas", motivo: "Chequeo geriátrico integral", estado: "Confirmada" },
      { id: "a4", dia: "Jueves", hora: "4:00 PM", paciente: "Marta Vega", motivo: "Orientación preventiva metabólica", estado: "Pendiente" }
    ],
    examenesSubidos: [
      { id: "e1", paciente: "Raúl Mendoza", tipo: "Perfil Lipídico", fecha: "07 Dic 2026", observaciones: "Colesterol total estable; mantener dieta equilibrada." }
    ],
    recomendacionesOrganizacion: [
      "Reserva bloques de 10 minutos entre consultas para registrar hallazgos y exámenes.",
      "Prioriza a pacientes adultos mayores o con movilidad reducida en los primeros turnos.",
      "Verifica que cada examen cargado incluya fecha y resumen clínico claro para el paciente."
    ]
  }
};

function loadState() {
  try {
    const saved = localStorage.getItem("conecta_salud_state_v1");
    if (!saved) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(saved);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      accessibility: { ...DEFAULT_STATE.accessibility, ...(parsed.accessibility || {}) },
      patient: { ...DEFAULT_STATE.patient, ...(parsed.patient || {}) },
      doctor: { ...DEFAULT_STATE.doctor, ...(parsed.doctor || {}) }
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

let state = loadState();
let showAllAgenda = false;

function saveState() {
  localStorage.setItem("conecta_salud_state_v1", JSON.stringify(state));
}

// ==================== ÍCONOS SVG ====================
const ICONS = {
  inicio: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/></svg>`,
  reservas: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
  agenda: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h4M8 18h8"/></svg>`,
  preventivas: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.35-9.33-8.28A5.5 5.5 0 0 1 12 6.36a5.5 5.5 0 0 1 9.33 6.36C19 16.65 12 21 12 21z"/></svg>`,
  historial: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>`,
  carga: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  perfil: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`
};

function getNavItemsByRole(role) {
  if (role === "doctor") {
    return [
      { id: "inicio", label: "Inicio", icon: ICONS.inicio },
      { id: "agenda", label: "Agenda", icon: ICONS.agenda },
      { id: "carga-examenes", label: "Carga de exámenes", icon: ICONS.carga },
      { id: "perfil", label: "Perfil", icon: ICONS.perfil }
    ];
  }
  return [
    { id: "inicio", label: "Inicio", icon: ICONS.inicio },
    { id: "reservas", label: "Reservas", icon: ICONS.reservas },
    { id: "preventivas", label: "Actividades preventivas", icon: ICONS.preventivas },
    { id: "historial", label: "Historial", icon: ICONS.historial },
    { id: "perfil", label: "Perfil", icon: ICONS.perfil }
  ];
}

// ==================== UTILIDADES UI ====================
function showToast(message) {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function applyAccessibility() {
  const root = document.documentElement;
  root.setAttribute("data-theme", state.accessibility.darkMode ? "dark" : "light");
  root.setAttribute("data-font-scale", state.accessibility.largeFont ? "large" : "normal");
  root.setAttribute("data-reduced-ui", state.accessibility.reducedUi ? "true" : "false");
}

// ==================== LOGIN ====================
function setupLogin() {
  const form = document.getElementById("login-form");
  const emailInput = document.getElementById("login-email");
  const passInput = document.getElementById("login-password");
  const emailError = document.getElementById("email-error");
  const passError = document.getElementById("password-error");
  const togglePassBtn = document.getElementById("toggle-password");
  const roleRadios = document.querySelectorAll('input[name="role"]');

  roleRadios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      if (e.target.value === "doctor") {
        emailInput.value = "elena.paredes@conectasalud.pe";
      } else {
        emailInput.value = "raul.mendoza@conectasalud.pe";
      }
      emailError.textContent = "";
      passError.textContent = "";
    });
  });

  togglePassBtn.addEventListener("click", () => {
    const isPassword = passInput.type === "password";
    passInput.type = isPassword ? "text" : "password";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    emailError.textContent = "";
    passError.textContent = "";

    const email = emailInput.value.trim();
    const password = passInput.value;
    const selectedRole = document.querySelector('input[name="role"]:checked')?.value || "paciente";

    let valid = true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      emailError.textContent = "Ingresa un correo electrónico válido.";
      valid = false;
    }
    if (!password || password.length < 4) {
      passError.textContent = "Ingresa tu contraseña (mínimo 4 caracteres).";
      valid = false;
    }
    if (!valid) return;

    const displayName =
      selectedRole === "doctor" ? state.doctor.name : state.patient.name;

    state.session = {
      role: selectedRole,
      email,
      name: displayName
    };
    state.activeTab = "inicio";
    showAllAgenda = false;
    saveState();
    renderApp();
    showToast(`Bienvenido/a a Conecta Salud (${selectedRole === "doctor" ? "Doctor" : "Paciente"})`);
  });
}

// ==================== NAVEGACIÓN Y CABECERA ====================
function renderNavigation() {
  const role = state.session.role;
  const items = getNavItemsByRole(role);
  const desktopNav = document.getElementById("desktop-nav");
  const mobileNav = document.getElementById("mobile-nav");

  if (!items.some((i) => i.id === state.activeTab)) {
    state.activeTab = "inicio";
  }

  desktopNav.innerHTML = items
    .map(
      (item) => `
      <button
        type="button"
        class="nav-item ${state.activeTab === item.id ? "active" : ""}"
        data-nav="${item.id}"
        aria-current="${state.activeTab === item.id ? "page" : "false"}"
      >
        ${item.icon}
        <span>${item.label}</span>
      </button>`
    )
    .join("");

  mobileNav.innerHTML = items
    .map(
      (item) => `
      <button
        type="button"
        class="bottom-nav-btn ${state.activeTab === item.id ? "active" : ""}"
        data-nav="${item.id}"
        aria-label="${item.label}"
      >
        ${item.icon}
        <span>${item.label.split(" ")[0]}</span>
      </button>`
    )
    .join("");

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeTab = btn.getAttribute("data-nav");
      saveState();
      renderNavigation();
      renderCurrentView();
      document.getElementById("notif-popover").classList.add("hidden");
    });
  });

  const currentItem = items.find((i) => i.id === state.activeTab) || items[0];
  document.getElementById("page-title").textContent = currentItem.label;
  document.getElementById("role-badge").textContent = role === "doctor" ? "Doctor" : "Paciente";

  const initials = state.session.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

  document.getElementById("user-initials").textContent = initials || "CS";
  document.getElementById("header-user-name").textContent = state.session.name.split(" ")[0];
}

function renderNotifications() {
  const list = document.getElementById("notif-list");
  const dot = document.getElementById("notif-dot");
  const hasUnread = state.notifications.some((n) => n.unread);
  dot.classList.toggle("hidden", !hasUnread);

  list.innerHTML = state.notifications
    .map((n) => `<li class="notif-item">${escapeHtml(n.text)}</li>`)
    .join("");
}

// ==================== VISTAS DE PACIENTE ====================
function renderPatientInicio() {
  const p = state.patient;
  const firstName = p.name.split(" ")[0];
  const ultimasReservas = p.reservas.slice(0, 2);

  return `
    <div class="hero-banner">
      <div>
        <h3>Hola, ${escapeHtml(firstName)}: Bienvenido a Conecta Salud</h3>
        <p>Revisa tus próximas citas, actividades preventivas y recomendaciones pensadas para tu bienestar.</p>
      </div>
      <div class="decorative-illustration" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.4">
          <path d="M24 41s-13-8-17.3-15.2A10.2 10.2 0 0 1 24 13.8a10.2 10.2 0 0 1 17.3 12C37 33 24 41 24 41z"/>
          <path d="M16 26h5l2-4 4 8 2-4h3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>

    <div class="grid-2">
      <section class="card" aria-label="Últimas reservas">
        <div class="card-header">
          <h4 class="card-title">Últimas reservas</h4>
          <button type="button" class="link-btn" data-go-tab="reservas">Ver todas</button>
        </div>
        <div class="stack-list">
          ${ultimasReservas
            .map(
              (r) => `
              <div class="list-row">
                <div>
                  <p class="list-row-title">${escapeHtml(r.especialidad)} — ${escapeHtml(r.doctor)}</p>
                  <p class="list-row-meta">${escapeHtml(r.fecha)} · ${escapeHtml(r.hora)}</p>
                </div>
                <span class="pill pill-accent">${escapeHtml(r.estado)}</span>
              </div>`
            )
            .join("")}
        </div>
      </section>

      <section class="card" aria-label="Recomendaciones">
        <div class="card-header">
          <h4 class="card-title">Recomendaciones</h4>
          <span class="pill pill-secondary">Bienestar</span>
        </div>
        <div class="stack-list">
          ${p.recomendaciones
            .map(
              (rec) => `
              <div class="list-row">
                <p class="list-row-meta" style="color: var(--text-primary);">${escapeHtml(rec)}</p>
              </div>`
            )
            .join("")}
        </div>
      </section>
    </div>
  `;
}

function renderPatientReservas() {
  const p = state.patient;
  return `
    <div class="grid-2">
      <section class="card">
        <div class="card-header">
          <h4 class="card-title">Nueva reserva médica</h4>
        </div>
        <form id="reserva-form">
          <div class="form-group">
            <label for="res-especialidad" class="form-label">Especialidad</label>
            <select id="res-especialidad" class="form-select" required>
              <option value="Medicina General">Medicina General</option>
              <option value="Cardiología Preventiva">Cardiología Preventiva</option>
              <option value="Geriatría">Geriatría</option>
              <option value="Nutrición Clínica">Nutrición Clínica</option>
            </select>
          </div>
          <div class="form-group">
            <label for="res-fecha" class="form-label">Fecha preferida</label>
            <input type="date" id="res-fecha" class="form-input" value="2026-12-14" required />
          </div>
          <div class="form-group">
            <label for="res-hora" class="form-label">Horario</label>
            <select id="res-hora" class="form-select">
              <option value="09:00 AM">09:00 AM</option>
              <option value="10:30 AM">10:30 AM</option>
              <option value="03:00 PM">03:00 PM</option>
              <option value="04:30 PM">04:30 PM</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary btn-full">Confirmar reserva</button>
        </form>
      </section>

      <section class="card">
        <div class="card-header">
          <h4 class="card-title">Mis citas programadas</h4>
          <span class="pill pill-accent">${p.reservas.length} activas</span>
        </div>
        <div class="stack-list">
          ${p.reservas
            .map(
              (r) => `
              <div class="list-row">
                <div>
                  <p class="list-row-title">${escapeHtml(r.especialidad)}</p>
                  <p class="list-row-meta">${escapeHtml(r.doctor)} · ${escapeHtml(r.fecha)} (${escapeHtml(r.hora)})</p>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" data-cancel-reserva="${r.id}">Cancelar</button>
              </div>`
            )
            .join("")}
        </div>
      </section>
    </div>
  `;
}

function renderPatientPreventivas() {
  const items = state.patient.preventivas;
  return `
    <section class="card">
      <div class="card-header">
        <h4 class="card-title">Actividades preventivas diarias y periódicas</h4>
        <span class="pill pill-accent">${items.filter((i) => i.completada).length}/${items.length} completadas</span>
      </div>
      <div class="stack-list">
        ${items
          .map(
            (item) => `
            <div class="list-row">
              <div>
                <p class="list-row-title">${escapeHtml(item.titulo)} <span class="pill pill-secondary">${escapeHtml(item.frecuencia)}</span></p>
                <p class="list-row-meta">${escapeHtml(item.descripcion)}</p>
              </div>
              <button
                type="button"
                class="btn ${item.completada ? "btn-secondary" : "btn-primary"} btn-sm"
                data-toggle-preventiva="${item.id}"
              >
                ${item.completada ? "Completada ✓" : "Marcar hecha"}
              </button>
            </div>`
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderPatientHistorial() {
  const historial = state.patient.historial;
  const examenesDoctor = state.doctor.examenesSubidos.filter(
    (ex) => ex.paciente.toLowerCase().includes("raúl") || ex.paciente.toLowerCase().includes("raul")
  );

  return `
    <div class="grid-2">
      <section class="card">
        <div class="card-header">
          <h4 class="card-title">Historial clínico y atenciones</h4>
        </div>
        <div class="stack-list">
          ${historial
            .map(
              (h) => `
              <div class="list-row">
                <div>
                  <p class="list-row-title">${escapeHtml(h.titulo)}</p>
                  <p class="list-row-meta">${escapeHtml(h.fecha)} · ${escapeHtml(h.profesional)}</p>
                  <p class="list-row-meta extra-detail">${escapeHtml(h.resumen)}</p>
                </div>
              </div>`
            )
            .join("")}
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <h4 class="card-title">Exámenes cargados por el médico</h4>
        </div>
        <div class="stack-list">
          ${
            examenesDoctor.length
              ? examenesDoctor
                  .map(
                    (ex) => `
                    <div class="list-row">
                      <div>
                        <p class="list-row-title">${escapeHtml(ex.tipo)} — ${escapeHtml(ex.fecha)}</p>
                        <p class="list-row-meta">${escapeHtml(ex.observaciones)}</p>
                      </div>
                      <span class="pill pill-accent">Disponible</span>
                    </div>`
                  )
                  .join("")
              : `<p class="list-row-meta">Aún no hay exámenes cargados recientemente.</p>`
          }
        </div>
      </section>
    </div>
  `;
}

// ==================== VISTAS DE DOCTOR ====================
function renderDoctorInicio() {
  const d = state.doctor;
  const previewAgenda = d.agenda.slice(0, 2);

  return `
    <div class="hero-banner">
      <div>
        <h3>Agenda semanal — ${escapeHtml(d.name)}</h3>
        <p>${escapeHtml(d.specialty)} (${escapeHtml(d.cmp)}) · Organización clara de consultas y exámenes.</p>
      </div>
      <div class="decorative-illustration" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.4">
          <rect x="8" y="10" width="32" height="30" rx="5"/>
          <path d="M16 6v8M32 6v8M8 20h32M16 28h16"/>
        </svg>
      </div>
    </div>

    <div class="grid-2">
      <section class="card" aria-label="Horario semanal">
        <div class="card-header">
          <h4 class="card-title">Horario</h4>
          <button type="button" class="btn btn-secondary btn-sm" data-go-tab="agenda">Ver todo</button>
        </div>
        <div class="stack-list">
          ${previewAgenda
            .map(
              (item) => `
              <div class="list-row">
                <div>
                  <p class="list-row-title">${escapeHtml(item.dia)}</p>
                  <p class="list-row-meta">${escapeHtml(item.paciente)} · ${escapeHtml(item.motivo)}</p>
                </div>
                <span class="schedule-time">${escapeHtml(item.hora)}</span>
              </div>`
            )
            .join("")}
        </div>
      </section>

      <section class="card" aria-label="Recomendaciones de organización">
        <div class="card-header">
          <h4 class="card-title">Recomendaciones de organización</h4>
          <span class="pill pill-accent">Flujo clínico</span>
        </div>
        <div class="stack-list">
          ${d.recomendacionesOrganizacion
            .map(
              (rec) => `
              <div class="list-row">
                <p class="list-row-meta" style="color: var(--text-primary);">${escapeHtml(rec)}</p>
              </div>`
            )
            .join("")}
        </div>
      </section>
    </div>
  `;
}

function renderDoctorAgenda() {
  const agenda = state.doctor.agenda;
  const visibleItems = showAllAgenda ? agenda : agenda.slice(0, 2);

  return `
    <section class="card">
      <div class="card-header">
        <div>
          <h4 class="card-title">Agenda semanal completa</h4>
          <p class="list-row-meta">Mostrando ${visibleItems.length} de ${agenda.length} turnos registrados</p>
        </div>
        <button type="button" id="toggle-all-agenda-btn" class="btn btn-secondary btn-sm">
          ${showAllAgenda ? "Mostrar menos" : "Ver todo"}
        </button>
      </div>

      <div class="stack-list">
        ${visibleItems
          .map(
            (slot) => `
            <div class="list-row">
              <div>
                <p class="list-row-title">${escapeHtml(slot.dia)} — ${escapeHtml(slot.paciente)}</p>
                <p class="list-row-meta">${escapeHtml(slot.motivo)} · <span class="pill pill-secondary">${escapeHtml(slot.estado)}</span></p>
              </div>
              <span class="schedule-time">${escapeHtml(slot.hora)}</span>
            </div>`
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderDoctorCargaExamenes() {
  const examenes = state.doctor.examenesSubidos;

  return `
    <div class="grid-2">
      <section class="card">
        <div class="card-header">
          <h4 class="card-title">Carga de exámenes de pacientes</h4>
        </div>
        <form id="examen-form">
          <div class="form-group">
            <label for="ex-paciente" class="form-label">Nombre del paciente</label>
            <input type="text" id="ex-paciente" class="form-input" value="Raúl Mendoza" required />
          </div>
          <div class="form-group">
            <label for="ex-tipo" class="form-label">Tipo de examen</label>
            <select id="ex-tipo" class="form-select">
              <option value="Hemograma completo">Hemograma completo</option>
              <option value="Perfil Lipídico">Perfil Lipídico</option>
              <option value="Glucosa en ayunas">Glucosa en ayunas</option>
              <option value="Electrocardiograma">Electrocardiograma</option>
            </select>
          </div>
          <div class="form-group">
            <label for="ex-archivo" class="form-label">Archivo de resultado (PDF / Imagen)</label>
            <input type="file" id="ex-archivo" class="form-input" accept=".pdf,.png,.jpg,.jpeg" />
          </div>
          <div class="form-group">
            <label for="ex-obs" class="form-label">Observaciones clínicas</label>
            <textarea id="ex-obs" class="form-textarea" placeholder="Escribe indicaciones o hallazgos clave para el paciente..." required></textarea>
          </div>
          <button type="submit" class="btn btn-primary btn-full">Registrar y cargar examen</button>
        </form>
      </section>

      <section class="card">
        <div class="card-header">
          <h4 class="card-title">Exámenes cargados recientemente</h4>
          <span class="pill pill-accent">${examenes.length} registros</span>
        </div>
        <div class="stack-list">
          ${examenes
            .map(
              (ex) => `
              <div class="list-row">
                <div>
                  <p class="list-row-title">${escapeHtml(ex.paciente)} — ${escapeHtml(ex.tipo)}</p>
                  <p class="list-row-meta">${escapeHtml(ex.fecha)} · ${escapeHtml(ex.observaciones)}</p>
                </div>
              </div>`
            )
            .join("")}
        </div>
      </section>
    </div>
  `;
}

// ==================== VISTA COMPARTIDA: PERFIL Y ACCESIBILIDAD ====================
function renderPerfil() {
  const isDoctor = state.session.role === "doctor";
  const acc = state.accessibility;

  return `
    <div class="grid-2">
      <section class="card">
        <div class="card-header">
          <h4 class="card-title">Datos del perfil</h4>
          <span class="pill pill-accent">${isDoctor ? "Doctor" : "Paciente"}</span>
        </div>
        <div class="stack-list">
          <div class="list-row">
            <div>
              <p class="list-row-meta">Nombre completo</p>
              <p class="list-row-title">${escapeHtml(state.session.name)}</p>
            </div>
          </div>
          <div class="list-row">
            <div>
              <p class="list-row-meta">Correo electrónico</p>
              <p class="list-row-title">${escapeHtml(state.session.email)}</p>
            </div>
          </div>
          <div class="list-row">
            <div>
              <p class="list-row-meta">${isDoctor ? "Especialidad y registro" : "Grupo sanguíneo y edad"}</p>
              <p class="list-row-title">
                ${
                  isDoctor
                    ? `${escapeHtml(state.doctor.specialty)} · ${escapeHtml(state.doctor.cmp)}`
                    : `Tipo ${escapeHtml(state.patient.bloodType)} · ${state.patient.age} años`
                }
              </p>
            </div>
          </div>
        </div>
      </section>

      <section class="card" aria-label="Configuraciones de accesibilidad">
        <div class="card-header">
          <h4 class="card-title">Configuraciones de accesibilidad</h4>
          <span class="pill pill-secondary">Confort visual</span>
        </div>

        <div class="accessibility-row">
          <div>
            <p class="list-row-title">Modo Oscuro</p>
            <p class="list-row-meta">Reduce el brillo en entornos con poca luz.</p>
          </div>
          <label class="switch">
            <input type="checkbox" id="acc-dark" ${acc.darkMode ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </div>

        <div class="accessibility-row">
          <div>
            <p class="list-row-title">Aumentar tamaño de letra</p>
            <p class="list-row-meta">Amplía textos y controles para facilitar la lectura.</p>
          </div>
          <label class="switch">
            <input type="checkbox" id="acc-font" ${acc.largeFont ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </div>

        <div class="accessibility-row">
          <div>
            <p class="list-row-title">Reducir elementos</p>
            <p class="list-row-meta">Simplifica detalles secundarios para mayor enfoque.</p>
          </div>
          <label class="switch">
            <input type="checkbox" id="acc-reduced" ${acc.reducedUi ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </div>
      </section>
    </div>
  `;
}

// ==================== RENDERIZADO DE VISTA ACTIVA Y EVENTOS ====================
function renderCurrentView() {
  const container = document.getElementById("view-container");
  const role = state.session.role;
  const tab = state.activeTab;

  if (tab === "perfil") {
    container.innerHTML = renderPerfil();
  } else if (role === "doctor") {
    if (tab === "agenda") container.innerHTML = renderDoctorAgenda();
    else if (tab === "carga-examenes") container.innerHTML = renderDoctorCargaExamenes();
    else container.innerHTML = renderDoctorInicio();
  } else {
    if (tab === "reservas") container.innerHTML = renderPatientReservas();
    else if (tab === "preventivas") container.innerHTML = renderPatientPreventivas();
    else if (tab === "historial") container.innerHTML = renderPatientHistorial();
    else container.innerHTML = renderPatientInicio();
  }

  bindViewEvents();
}

function bindViewEvents() {
  // Enlaces rápidos a otras pestañas
  document.querySelectorAll("[data-go-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeTab = btn.getAttribute("data-go-tab");
      saveState();
      renderNavigation();
      renderCurrentView();
    });
  });

  // Formulario de reserva (Paciente)
  const reservaForm = document.getElementById("reserva-form");
  if (reservaForm) {
    reservaForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const esp = document.getElementById("res-especialidad").value;
      const fechaRaw = document.getElementById("res-fecha").value;
      const hora = document.getElementById("res-hora").value;

      state.patient.reservas.unshift({
        id: "r_" + Date.now(),
        especialidad: esp,
        doctor: "Dra. Elena Paredes",
        fecha: fechaRaw || "Próxima fecha",
        hora,
        estado: "Confirmada"
      });
      saveState();
      showToast("Reserva registrada correctamente.");
      renderCurrentView();
    });
  }

  // Cancelar reserva (Paciente)
  document.querySelectorAll("[data-cancel-reserva]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-cancel-reserva");
      state.patient.reservas = state.patient.reservas.filter((r) => r.id !== id);
      saveState();
      showToast("Reserva cancelada.");
      renderCurrentView();
    });
  });

  // Marcar actividad preventiva (Paciente)
  document.querySelectorAll("[data-toggle-preventiva]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-toggle-preventiva");
      const item = state.patient.preventivas.find((p) => p.id === id);
      if (item) {
        item.completada = !item.completada;
        saveState();
        showToast(item.completada ? "Actividad marcada como completada." : "Estado actualizado.");
        renderCurrentView();
      }
    });
  });

  // Ver todo en Agenda (Doctor)
  const toggleAgendaBtn = document.getElementById("toggle-all-agenda-btn");
  if (toggleAgendaBtn) {
    toggleAgendaBtn.addEventListener("click", () => {
      showAllAgenda = !showAllAgenda;
      renderCurrentView();
    });
  }

  // Cargar examen (Doctor)
  const examenForm = document.getElementById("examen-form");
  if (examenForm) {
    examenForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const paciente = document.getElementById("ex-paciente").value.trim() || "Paciente";
      const tipo = document.getElementById("ex-tipo").value;
      const obs = document.getElementById("ex-obs").value.trim();
      const fileInput = document.getElementById("ex-archivo");
      const fileName = fileInput.files?.[0]?.name;

      const detalleFinal = fileName ? `${obs} (Archivo: ${fileName})` : obs;

      state.doctor.examenesSubidos.unshift({
        id: "e_" + Date.now(),
        paciente,
        tipo,
        fecha: "07 Dic 2026",
        observaciones: detalleFinal
      });
      state.notifications.unshift({
        id: Date.now(),
        text: `Examen '${tipo}' cargado para ${paciente}.`,
        unread: true
      });
      saveState();
      renderNotifications();
      showToast(`Examen cargado para ${paciente}.`);
      renderCurrentView();
    });
  }

  // Switches de accesibilidad en Perfil
  const darkSwitch = document.getElementById("acc-dark");
  const fontSwitch = document.getElementById("acc-font");
  const reducedSwitch = document.getElementById("acc-reduced");

  if (darkSwitch) {
    darkSwitch.addEventListener("change", (e) => {
      state.accessibility.darkMode = e.target.checked;
      applyAccessibility();
      saveState();
    });
  }
  if (fontSwitch) {
    fontSwitch.addEventListener("change", (e) => {
      state.accessibility.largeFont = e.target.checked;
      applyAccessibility();
      saveState();
    });
  }
  if (reducedSwitch) {
    reducedSwitch.addEventListener("change", (e) => {
      state.accessibility.reducedUi = e.target.checked;
      applyAccessibility();
      saveState();
    });
  }
}

function renderApp() {
  const loginView = document.getElementById("login-view");
  const appShell = document.getElementById("app-shell");

  applyAccessibility();

  if (!state.session) {
    loginView.classList.remove("hidden");
    appShell.classList.add("hidden");
    return;
  }

  loginView.classList.add("hidden");
  appShell.classList.remove("hidden");
  renderNavigation();
  renderNotifications();
  renderCurrentView();
}

// ==================== INICIALIZACIÓN GLOBAL ====================
document.addEventListener("DOMContentLoaded", () => {
  setupLogin();

  document.getElementById("logout-btn").addEventListener("click", () => {
    state.session = null;
    state.activeTab = "inicio";
    saveState();
    renderApp();
    showToast("Sesión cerrada.");
  });

  document.getElementById("header-profile-btn").addEventListener("click", () => {
    state.activeTab = "perfil";
    saveState();
    renderNavigation();
    renderCurrentView();
  });

  const notifBtn = document.getElementById("notif-btn");
  const notifPopover = document.getElementById("notif-popover");
  notifBtn.addEventListener("click", () => {
    notifPopover.classList.toggle("hidden");
  });

  document.getElementById("mark-read-btn").addEventListener("click", () => {
    state.notifications.forEach((n) => (n.unread = false));
    saveState();
    renderNotifications();
  });

  renderApp();
});