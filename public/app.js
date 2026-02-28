/* ── Helpers ───────────────────────────────────────────────────── */
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const api = async (path, opts = {}) => {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
};

function cents(amount) {
  return "$" + (amount / 100).toLocaleString("en-US", { minimumFractionDigits: 2 });
}

function badge(status) {
  return `<span class="badge badge-${status}">${status}</span>`;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

/* ── Modal ─────────────────────────────────────────────────────── */
function openModal(title, fields, onSubmit) {
  $("#modal-title").textContent = title;
  const form = $("#modal-form");
  form.innerHTML = "";

  fields.forEach((f) => {
    const group = document.createElement("div");
    group.className = "form-group";

    const label = document.createElement("label");
    label.textContent = f.label;
    label.setAttribute("for", f.name);
    group.appendChild(label);

    let input;
    if (f.type === "select") {
      input = document.createElement("select");
      f.options.forEach((o) => {
        const opt = document.createElement("option");
        opt.value = o.value;
        opt.textContent = o.label;
        if (o.value == f.value) opt.selected = true;
        input.appendChild(opt);
      });
    } else if (f.type === "textarea") {
      input = document.createElement("textarea");
      input.value = f.value || "";
    } else {
      input = document.createElement("input");
      input.type = f.type || "text";
      input.value = f.value || "";
      if (f.step) input.step = f.step;
      if (f.min !== undefined) input.min = f.min;
    }
    input.name = f.name;
    input.id = f.name;
    if (f.required) input.required = true;
    group.appendChild(input);
    form.appendChild(group);
  });

  const actions = document.createElement("div");
  actions.className = "form-actions";
  actions.innerHTML = `
    <button type="button" class="btn btn-outline" id="modal-cancel">Cancel</button>
    <button type="submit" class="btn btn-primary">Save</button>
  `;
  form.appendChild(actions);

  $("#modal-backdrop").classList.remove("hidden");
  form.onsubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    await onSubmit(data);
    closeModal();
  };
  $("#modal-cancel").onclick = closeModal;
  $("#modal-close").onclick = closeModal;
}

function closeModal() {
  $("#modal-backdrop").classList.add("hidden");
}

/* ── Router ────────────────────────────────────────────────────── */
const pages = {};
let currentPage = "dashboard";

function navigate(page) {
  currentPage = page;
  $$(".nav-link").forEach((el) => el.classList.toggle("active", el.dataset.page === page));
  if (pages[page]) pages[page]();
}

document.addEventListener("click", (e) => {
  const link = e.target.closest(".nav-link");
  if (link) {
    e.preventDefault();
    navigate(link.dataset.page);
  }
});

/* ── Dashboard ─────────────────────────────────────────────────── */
pages.dashboard = async () => {
  const d = await api("/dashboard");
  $("#content").innerHTML = `
    <div class="page-header"><h2>Dashboard</h2></div>
    <div class="stat-grid">
      <div class="stat-card"><div class="label">Clients</div><div class="value">${d.totalClients}</div></div>
      <div class="stat-card"><div class="label">Dogs</div><div class="value">${d.totalDogs}</div></div>
      <div class="stat-card"><div class="label">Active Enrollments</div><div class="value">${d.activeEnrollments}</div></div>
      <div class="stat-card"><div class="label">Today's Sessions</div><div class="value">${d.todaySessions}</div></div>
      <div class="stat-card"><div class="label">Revenue This Month</div><div class="value money">${cents(d.monthRevenue)}</div></div>
    </div>
    <div class="card">
      <div class="card-header">Upcoming Sessions</div>
      <div class="card-body">
        ${d.upcomingSessions.length === 0
          ? '<div class="empty-state"><p>No upcoming sessions</p></div>'
          : `<table>
              <thead><tr><th>Date</th><th>Dog</th><th>Client</th><th>Program</th><th>Duration</th><th>Status</th></tr></thead>
              <tbody>${d.upcomingSessions.map((s) => `
                <tr>
                  <td>${s.date}</td><td>${esc(s.dog_name)}</td><td>${esc(s.client_name)}</td>
                  <td>${esc(s.program_name)}</td><td>${s.duration_minutes} min</td><td>${badge(s.status)}</td>
                </tr>`).join("")}
              </tbody>
            </table>`}
      </div>
    </div>
    <div class="card">
      <div class="card-header">Recent Enrollments</div>
      <div class="card-body">
        ${d.recentEnrollments.length === 0
          ? '<div class="empty-state"><p>No enrollments yet</p></div>'
          : `<table>
              <thead><tr><th>Dog</th><th>Client</th><th>Program</th><th>Started</th><th>Status</th></tr></thead>
              <tbody>${d.recentEnrollments.map((e) => `
                <tr>
                  <td>${esc(e.dog_name)}</td><td>${esc(e.client_name)}</td>
                  <td>${esc(e.program_name)}</td><td>${e.start_date}</td><td>${badge(e.status)}</td>
                </tr>`).join("")}
              </tbody>
            </table>`}
      </div>
    </div>
  `;
};

/* ── Clients ───────────────────────────────────────────────────── */
pages.clients = async () => {
  const clients = await api("/clients");
  $("#content").innerHTML = `
    <div class="page-header">
      <h2>Clients</h2>
      <button class="btn btn-primary" id="add-client">+ Add Client</button>
    </div>
    <div class="card"><div class="card-body">
      ${clients.length === 0
        ? '<div class="empty-state"><p>No clients yet. Add your first client!</p></div>'
        : `<table>
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Dogs</th><th>Actions</th></tr></thead>
            <tbody>${clients.map((c) => `
              <tr>
                <td>${esc(c.name)}</td><td>${esc(c.email || "—")}</td><td>${esc(c.phone || "—")}</td>
                <td>${c.dog_count}</td>
                <td>
                  <button class="btn btn-sm btn-outline edit-client" data-id="${c.id}">Edit</button>
                  <button class="btn btn-sm btn-danger delete-client" data-id="${c.id}">Delete</button>
                </td>
              </tr>`).join("")}
            </tbody>
          </table>`}
    </div></div>
  `;

  $("#add-client").onclick = () => openClientModal();
  $$(".edit-client").forEach((btn) => {
    btn.onclick = async () => {
      const c = await api(`/clients/${btn.dataset.id}`);
      openClientModal(c);
    };
  });
  $$(".delete-client").forEach((btn) => {
    btn.onclick = async () => {
      if (confirm("Delete this client and all their dogs?")) {
        await api(`/clients/${btn.dataset.id}`, { method: "DELETE" });
        pages.clients();
      }
    };
  });
};

function openClientModal(client) {
  openModal(client ? "Edit Client" : "New Client", [
    { name: "name", label: "Name", required: true, value: client?.name },
    { name: "email", label: "Email", type: "email", value: client?.email },
    { name: "phone", label: "Phone", value: client?.phone },
    { name: "notes", label: "Notes", type: "textarea", value: client?.notes },
  ], async (data) => {
    if (client) {
      await api(`/clients/${client.id}`, { method: "PUT", body: data });
    } else {
      await api("/clients", { method: "POST", body: data });
    }
    pages.clients();
  });
}

/* ── Dogs ──────────────────────────────────────────────────────── */
pages.dogs = async () => {
  const [dogs, clients] = await Promise.all([api("/dogs"), api("/clients")]);
  $("#content").innerHTML = `
    <div class="page-header">
      <h2>Dogs</h2>
      <button class="btn btn-primary" id="add-dog">+ Add Dog</button>
    </div>
    <div class="card"><div class="card-body">
      ${dogs.length === 0
        ? '<div class="empty-state"><p>No dogs yet. Add a client first, then add their dog!</p></div>'
        : `<table>
            <thead><tr><th>Name</th><th>Breed</th><th>Age</th><th>Weight</th><th>Owner</th><th>Actions</th></tr></thead>
            <tbody>${dogs.map((d) => `
              <tr>
                <td>${esc(d.name)}</td><td>${esc(d.breed || "—")}</td>
                <td>${d.age_years ? d.age_years + " yr" : "—"}</td>
                <td>${d.weight_lbs ? d.weight_lbs + " lbs" : "—"}</td>
                <td>${esc(d.client_name)}</td>
                <td>
                  <button class="btn btn-sm btn-outline edit-dog" data-id="${d.id}" data-client="${d.client_id}">Edit</button>
                  <button class="btn btn-sm btn-danger delete-dog" data-id="${d.id}">Delete</button>
                </td>
              </tr>`).join("")}
            </tbody>
          </table>`}
    </div></div>
  `;

  const clientOpts = clients.map((c) => ({ value: c.id, label: c.name }));

  $("#add-dog").onclick = () => openDogModal(null, clientOpts);
  $$(".edit-dog").forEach((btn) => {
    btn.onclick = async () => {
      const allDogs = dogs;
      const dog = allDogs.find((d) => d.id == btn.dataset.id);
      openDogModal(dog, clientOpts);
    };
  });
  $$(".delete-dog").forEach((btn) => {
    btn.onclick = async () => {
      if (confirm("Delete this dog and all their enrollments?")) {
        await api(`/dogs/${btn.dataset.id}`, { method: "DELETE" });
        pages.dogs();
      }
    };
  });
};

function openDogModal(dog, clientOpts) {
  openModal(dog ? "Edit Dog" : "New Dog", [
    { name: "name", label: "Name", required: true, value: dog?.name },
    { name: "breed", label: "Breed", value: dog?.breed },
    { name: "age_years", label: "Age (years)", type: "number", step: "0.5", min: 0, value: dog?.age_years },
    { name: "weight_lbs", label: "Weight (lbs)", type: "number", step: "0.1", min: 0, value: dog?.weight_lbs },
    { name: "client_id", label: "Owner", type: "select", required: true, options: clientOpts, value: dog?.client_id },
    { name: "notes", label: "Notes", type: "textarea", value: dog?.notes },
  ], async (data) => {
    if (data.age_years) data.age_years = parseFloat(data.age_years);
    if (data.weight_lbs) data.weight_lbs = parseFloat(data.weight_lbs);
    data.client_id = parseInt(data.client_id);
    if (dog) {
      await api(`/dogs/${dog.id}`, { method: "PUT", body: data });
    } else {
      await api("/dogs", { method: "POST", body: data });
    }
    pages.dogs();
  });
}

/* ── Enrollments ───────────────────────────────────────────────── */
pages.enrollments = async () => {
  const [enrollments, dogs, programs] = await Promise.all([
    api("/enrollments"), api("/dogs"), api("/programs"),
  ]);
  $("#content").innerHTML = `
    <div class="page-header">
      <h2>Enrollments</h2>
      <button class="btn btn-primary" id="add-enrollment">+ New Enrollment</button>
    </div>
    <div class="card"><div class="card-body">
      ${enrollments.length === 0
        ? '<div class="empty-state"><p>No enrollments yet. Enroll a dog in a program!</p></div>'
        : `<table>
            <thead><tr><th>Dog</th><th>Client</th><th>Program</th><th>Price</th><th>Started</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${enrollments.map((e) => `
              <tr>
                <td>${esc(e.dog_name)}</td><td>${esc(e.client_name)}</td>
                <td>${esc(e.program_name)}</td><td>${cents(e.price_cents)}</td>
                <td>${e.start_date}</td><td>${badge(e.status)}</td>
                <td>
                  ${e.status === "active" ? `
                    <button class="btn btn-sm btn-success complete-enrollment" data-id="${e.id}">Complete</button>
                    <button class="btn btn-sm btn-outline pause-enrollment" data-id="${e.id}">Pause</button>
                  ` : ""}
                  ${e.status === "paused" ? `
                    <button class="btn btn-sm btn-success resume-enrollment" data-id="${e.id}">Resume</button>
                  ` : ""}
                </td>
              </tr>`).join("")}
            </tbody>
          </table>`}
    </div></div>
  `;

  $("#add-enrollment").onclick = () => {
    const dogOpts = dogs.map((d) => ({ value: d.id, label: `${d.name} (${d.client_name})` }));
    const progOpts = programs.map((p) => ({ value: p.id, label: `${p.name} — ${cents(p.price_cents)}` }));
    openModal("New Enrollment", [
      { name: "dog_id", label: "Dog", type: "select", required: true, options: dogOpts },
      { name: "program_id", label: "Program", type: "select", required: true, options: progOpts },
      { name: "start_date", label: "Start Date", type: "date", required: true, value: today() },
      { name: "notes", label: "Notes", type: "textarea" },
    ], async (data) => {
      data.dog_id = parseInt(data.dog_id);
      data.program_id = parseInt(data.program_id);
      await api("/enrollments", { method: "POST", body: data });
      pages.enrollments();
    });
  };

  $$(".complete-enrollment").forEach((btn) => {
    btn.onclick = async () => {
      await api(`/enrollments/${btn.dataset.id}/status`, { method: "PUT", body: { status: "completed" } });
      pages.enrollments();
    };
  });
  $$(".pause-enrollment").forEach((btn) => {
    btn.onclick = async () => {
      await api(`/enrollments/${btn.dataset.id}/status`, { method: "PUT", body: { status: "paused" } });
      pages.enrollments();
    };
  });
  $$(".resume-enrollment").forEach((btn) => {
    btn.onclick = async () => {
      await api(`/enrollments/${btn.dataset.id}/status`, { method: "PUT", body: { status: "active" } });
      pages.enrollments();
    };
  });
};

/* ── Sessions ──────────────────────────────────────────────────── */
pages.sessions = async () => {
  const [sessions, enrollments] = await Promise.all([
    api(`/sessions?from=${today()}`), api("/enrollments"),
  ]);
  const activeEnrollments = enrollments.filter((e) => e.status === "active");

  $("#content").innerHTML = `
    <div class="page-header">
      <h2>Sessions</h2>
      <button class="btn btn-primary" id="add-session">+ Schedule Session</button>
    </div>
    <div class="card"><div class="card-body">
      ${sessions.length === 0
        ? '<div class="empty-state"><p>No upcoming sessions. Schedule one!</p></div>'
        : `<table>
            <thead><tr><th>Date</th><th>Dog</th><th>Client</th><th>Program</th><th>Duration</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${sessions.map((s) => `
              <tr>
                <td>${s.date}</td><td>${esc(s.dog_name)}</td><td>${esc(s.client_name)}</td>
                <td>${esc(s.program_name)}</td><td>${s.duration_minutes} min</td><td>${badge(s.status)}</td>
                <td>
                  ${s.status === "scheduled" ? `
                    <button class="btn btn-sm btn-success complete-session" data-id="${s.id}">Done</button>
                    <button class="btn btn-sm btn-outline noshow-session" data-id="${s.id}">No-show</button>
                    <button class="btn btn-sm btn-danger cancel-session" data-id="${s.id}">Cancel</button>
                  ` : ""}
                </td>
              </tr>`).join("")}
            </tbody>
          </table>`}
    </div></div>
  `;

  $("#add-session").onclick = () => {
    const opts = activeEnrollments.map((e) => ({
      value: e.id,
      label: `${e.dog_name} — ${e.program_name} (${e.client_name})`,
    }));
    openModal("Schedule Session", [
      { name: "enrollment_id", label: "Enrollment", type: "select", required: true, options: opts },
      { name: "date", label: "Date", type: "date", required: true, value: today() },
      { name: "duration_minutes", label: "Duration (min)", type: "number", value: "60", min: 15 },
      { name: "notes", label: "Notes", type: "textarea" },
    ], async (data) => {
      data.enrollment_id = parseInt(data.enrollment_id);
      data.duration_minutes = parseInt(data.duration_minutes);
      await api("/sessions", { method: "POST", body: data });
      pages.sessions();
    });
  };

  const setStatus = async (id, status) => {
    await api(`/sessions/${id}/status`, { method: "PUT", body: { status } });
    pages.sessions();
  };
  $$(".complete-session").forEach((b) => (b.onclick = () => setStatus(b.dataset.id, "completed")));
  $$(".noshow-session").forEach((b) => (b.onclick = () => setStatus(b.dataset.id, "no-show")));
  $$(".cancel-session").forEach((b) => (b.onclick = () => setStatus(b.dataset.id, "cancelled")));
};

/* ── Revenue ───────────────────────────────────────────────────── */
pages.revenue = async () => {
  const [records, enrollments, report] = await Promise.all([
    api("/revenue"), api("/enrollments"), api("/reports/revenue"),
  ]);

  const totalAll = records.reduce((sum, r) => sum + r.amount_cents, 0);

  $("#content").innerHTML = `
    <div class="page-header">
      <h2>Revenue</h2>
      <button class="btn btn-primary" id="add-revenue">+ Record Payment</button>
    </div>
    <div class="stat-grid">
      <div class="stat-card"><div class="label">Total Revenue</div><div class="value money">${cents(totalAll)}</div></div>
      ${report.length > 0 ? `<div class="stat-card"><div class="label">${report[0].month}</div><div class="value money">${cents(report[0].total)}</div></div>` : ""}
      <div class="stat-card"><div class="label">Payments Recorded</div><div class="value">${records.length}</div></div>
    </div>
    ${report.length > 1 ? `
    <div class="card">
      <div class="card-header">Monthly Revenue</div>
      <div class="card-body">
        <div class="chart-bars">
          ${report.slice().reverse().map((r) => {
            const max = Math.max(...report.map((x) => x.total));
            const pct = max > 0 ? (r.total / max) * 100 : 0;
            return `<div class="chart-bar-row">
              <span class="chart-label">${r.month}</span>
              <div class="chart-track"><div class="chart-fill" style="width:${pct}%"></div></div>
              <span class="chart-value">${cents(r.total)}</span>
            </div>`;
          }).join("")}
        </div>
      </div>
    </div>` : ""}
    <div class="card">
      <div class="card-header">Payment History</div>
      <div class="card-body">
        ${records.length === 0
          ? '<div class="empty-state"><p>No payments recorded yet</p></div>'
          : `<table>
              <thead><tr><th>Date</th><th>Amount</th><th>Description</th><th>Dog</th><th>Client</th></tr></thead>
              <tbody>${records.map((r) => `
                <tr>
                  <td>${r.date}</td><td class="money-cell">${cents(r.amount_cents)}</td>
                  <td>${esc(r.description || "—")}</td><td>${esc(r.dog_name || "—")}</td>
                  <td>${esc(r.client_name || "—")}</td>
                </tr>`).join("")}
              </tbody>
            </table>`}
      </div>
    </div>
  `;

  $("#add-revenue").onclick = () => {
    const opts = [{ value: "", label: "— None —" }, ...enrollments.map((e) => ({
      value: e.id,
      label: `${e.dog_name} — ${e.program_name} (${e.client_name})`,
    }))];
    openModal("Record Payment", [
      { name: "amount", label: "Amount ($)", type: "number", step: "0.01", min: 0, required: true },
      { name: "description", label: "Description", value: "" },
      { name: "enrollment_id", label: "Enrollment (optional)", type: "select", options: opts },
      { name: "date", label: "Date", type: "date", required: true, value: today() },
    ], async (data) => {
      const body = {
        amount_cents: Math.round(parseFloat(data.amount) * 100),
        description: data.description || null,
        enrollment_id: data.enrollment_id ? parseInt(data.enrollment_id) : null,
        date: data.date,
      };
      await api("/revenue", { method: "POST", body });
      pages.revenue();
    });
  };
};

/* ── XSS prevention ────────────────────────────────────────────── */
function esc(str) {
  if (str == null) return "";
  const div = document.createElement("div");
  div.textContent = String(str);
  return div.innerHTML;
}

/* ── Boot ──────────────────────────────────────────────────────── */
navigate("dashboard");
