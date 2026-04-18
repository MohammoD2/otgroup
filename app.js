/* global window, document, localStorage, MOCK */

(() => {
  const app = document.getElementById("app");
  const STORAGE_KEY = "aot_export_demo_session_v1";
  const STATE_KEY = "aot_export_demo_state_v1";

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const escapeHtml = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  const formatMoney = (n) =>
    new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(Number(n || 0));
  const formatNumber = (n) => new Intl.NumberFormat(undefined).format(Number(n || 0));

  const parseHash = () => {
    const raw = window.location.hash || "#/login";
    const clean = raw.replace(/^#/, "");
    const [pathPart, qs] = clean.split("?");
    const path = pathPart || "/login";
    const params = new URLSearchParams(qs || "");
    return { path, params };
  };

  const navigate = (path) => {
    window.location.hash = `#${path}`;
  };

  const getSession = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };
  const setSession = (session) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  };
  const clearSession = () => {
    localStorage.removeItem(STORAGE_KEY);
  };

  const getAppState = () => {
    const base = {
      invoiceStatusOverrides: {},
      expenses: [...(MOCK?.expensesSeed || [])],
      activity: [...(MOCK?.activity || [])],
    };
    try {
      const raw = localStorage.getItem(STATE_KEY);
      return raw ? { ...base, ...JSON.parse(raw) } : base;
    } catch {
      return base;
    }
  };
  const setAppState = (next) => {
    localStorage.setItem(STATE_KEY, JSON.stringify(next));
  };

  const pushActivity = (state, entry) => {
    const next = {
      ...state,
      activity: [{ id: `ACT-${Date.now()}`, ...entry }, ...(state.activity || [])].slice(0, 12),
    };
    setAppState(next);
    return next;
  };

  const icons = {
    grid: () => `<svg viewBox="0 0 24 24" fill="none"><path d="M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z" fill="currentColor"/></svg>`,
    users: () => `<svg viewBox="0 0 24 24" fill="none"><path d="M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0Zm-14 9a7 7 0 0 1 14 0v1H2v-1Z" fill="currentColor"/><path d="M17 13.2a4.8 4.8 0 0 1 5 4.8v3h-4v-2.6c0-2-1-3.7-2.6-4.7.2-.4.4-1 .6-1.5Z" fill="currentColor" opacity=".55"/></svg>`,
    box: () => `<svg viewBox="0 0 24 24" fill="none"><path d="M12 2 3 6.8v10.4L12 22l9-4.8V6.8L12 2Zm0 2.3 6.5 3.5L12 11.3 5.5 7.8 12 4.3ZM5 9.7l6 3.3v6.9l-6-3.2V9.7Zm14 0v7l-6 3.2V13l6-3.3Z" fill="currentColor"/></svg>`,
    file: () => `<svg viewBox="0 0 24 24" fill="none"><path d="M7 2h7l5 5v15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 1.5V8h4.5L14 3.5Z" fill="currentColor"/></svg>`,
    receipt: () => `<svg viewBox="0 0 24 24" fill="none"><path d="M6 2h12a2 2 0 0 1 2 2v18l-2-1-2 1-2-1-2 1-2-1-2 1-2-1-2 1V4a2 2 0 0 1 2-2Zm3 6h6v2H9V8Zm0 4h6v2H9v-2Z" fill="currentColor"/></svg>`,
    cash: () => `<svg viewBox="0 0 24 24" fill="none"><path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm3 2v6h12V9H6Zm6 1a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" fill="currentColor"/></svg>`,
    search: () => `<svg viewBox="0 0 24 24" fill="none"><path d="M10.5 3a7.5 7.5 0 1 1 4.6 13.4l4.2 4.2-1.4 1.4-4.2-4.2A7.5 7.5 0 0 1 10.5 3Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z" fill="currentColor"/></svg>`,
    logout: () => `<svg viewBox="0 0 24 24" fill="none"><path d="M10 7V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-2h2v2h7V5h-7v2h-2Z" fill="currentColor"/><path d="M11 12H3m0 0 3-3M3 12l3 3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    back: () => `<svg viewBox="0 0 24 24" fill="none"><path d="M10 7 5 12l5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  };

  const badgeForStatus = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "paid") return `<span class="badge success dot">Paid</span>`;
    if (s === "unpaid") return `<span class="badge warn dot">Unpaid</span>`;
    if (s === "active") return `<span class="badge neutral dot">Active</span>`;
    return `<span class="badge dot">${escapeHtml(status || "—")}</span>`;
  };

  const computeInvoiceTotal = (inv) => MOCK.computeInvoiceTotal(inv);
  const invoiceStatus = (state, inv) => state.invoiceStatusOverrides?.[inv.id] || inv.status;

  const getBuyer = (id) => (MOCK.buyers || []).find((b) => b.id === id);
  const getWorker = (id) => (MOCK.workers || []).find((w) => w.id === id);
  const getInvoice = (id) => (MOCK.invoices || []).find((i) => i.id === id);

  const routeTitle = (path) => {
    if (path === "/dashboard") return "Dashboard";
    if (path === "/buyers") return "Buyers";
    if (path.startsWith("/buyers/")) return "Buyer Profile";
    if (path === "/workers") return "Workers";
    if (path.startsWith("/workers/")) return "Worker Profile";
    if (path === "/inventory") return "Inventory";
    if (path === "/invoices") return "Invoices";
    if (path.startsWith("/invoices/")) return "Invoice Detail";
    if (path === "/payments") return "Payments";
    if (path === "/documents") return "Documents";
    return "Dashboard";
  };

  const crumbsFor = (path) => {
    if (path.startsWith("/buyers/")) return "Buyers / Profile";
    if (path.startsWith("/workers/")) return "Workers / Profile";
    if (path.startsWith("/invoices/")) return "Invoices / Detail";
    if (path === "/dashboard") return "Overview / This month";
    return `${routeTitle(path)} / Demo`;
  };

  const renderAuth = () => {
    app.innerHTML = `
      <div class="auth">
        <div class="auth-left">
          <div class="brand">
            <div class="brand-mark"></div>
            <div class="brand-title">
              <strong>AllOfTech Export Shipping</strong>
              <span>Business Management Dashboard</span>
            </div>
          </div>

          <div class="card" style="padding:18px">
            <div class="card-title">
              <strong>Demo experience</strong>
              <span>High-fidelity, fully navigable UI. Mock data only.</span>
            </div>
            <div class="card-body" style="padding:0; margin-top:10px">
              <div class="kvs">
                <div class="kv"><span>Modules</span><strong>Buyers, Workers, Inventory</strong></div>
                <div class="kv"><span>Finance</span><strong>Invoices & Payments</strong></div>
                <div class="kv"><span>UX</span><strong>Skeleton loading, badges</strong></div>
                <div class="kv"><span>Data</span><strong>Local state + static JSON</strong></div>
              </div>
            </div>
          </div>

          <div class="fineprint">
            Sign in is simulated for presentation purposes. No passwords are stored and no network calls are made.
          </div>
        </div>

        <div class="auth-right">
          <div class="auth-panel">
            <h2>Sign in</h2>
            <div class="field">
              <label>Email</label>
              <input id="loginEmail" placeholder="name@company.com" value="owner@alloftech.demo" />
            </div>
            <div class="field">
              <label>Password</label>
              <input id="loginPass" type="password" placeholder="••••••••" value="demo" />
            </div>
            <div class="card" style="border-radius:16px; border:1px solid var(--border); padding:12px; background:#fbfbfb">
              <div class="card-title">
                <strong>Select role</strong>
                <span>UI adapts subtly for the chosen role.</span>
              </div>
              <div class="role-grid" style="margin-top:10px">
                <div class="role selected" data-role="Owner">
                  <strong>Owner</strong>
                  <span>Full visibility across finance, staff, and documents.</span>
                </div>
                <div class="role" data-role="Staff">
                  <strong>Staff</strong>
                  <span>Operational tools with limited finance actions.</span>
                </div>
              </div>
            </div>
            <div class="btn-row">
              <button class="btn primary full" id="btnLogin">Continue to dashboard</button>
            </div>
            <div class="fineprint">
              Tip: This demo includes interactive detail pages (click table rows) and safe mock actions (mark invoice paid, add expenses).
            </div>
          </div>
        </div>
      </div>
    `;

    let selectedRole = "Owner";
    const roleEls = Array.from(document.querySelectorAll(".role"));
    roleEls.forEach((el) => {
      el.addEventListener("click", () => {
        roleEls.forEach((x) => x.classList.remove("selected"));
        el.classList.add("selected");
        selectedRole = el.getAttribute("data-role") || "Owner";
      });
    });

    document.getElementById("btnLogin").addEventListener("click", () => {
      const email = document.getElementById("loginEmail").value || "demo@alloftech.demo";
      const displayName = selectedRole === "Owner" ? "Owner Account" : "Staff Account";
      setSession({ email, role: selectedRole, name: displayName, at: Date.now() });
      navigate("/dashboard");
    });
  };

  const renderShell = ({ title, crumbs, activePath, session, contentHtml }) => {
    const nav = [
      { label: "Overview", path: "/dashboard", icon: icons.grid },
      { label: "Buyers", path: "/buyers", icon: icons.users },
      { label: "Workers", path: "/workers", icon: icons.users },
      { label: "Inventory", path: "/inventory", icon: icons.box },
      { label: "Invoices", path: "/invoices", icon: icons.receipt },
      { label: "Payments", path: "/payments", icon: icons.cash },
      { label: "Documents", path: "/documents", icon: icons.file },
    ];

    const allowed = (item) => {
      if (session?.role === "Staff") {
        // Still navigable, but we’ll “soft-limit” finance actions inside pages.
        return item.path !== "/workers" ? true : true;
      }
      return true;
    };

    const navHtml = nav
      .filter(allowed)
      .map((i) => {
        const active = activePath === i.path || (i.path !== "/dashboard" && activePath.startsWith(i.path + "/"));
        return `
          <a href="#${i.path}" class="${active ? "active" : ""}" data-nav="${i.path}">
            <div class="nav-ico">${i.icon()}</div>
            <span>${escapeHtml(i.label)}</span>
          </a>
        `;
      })
      .join("");

    app.innerHTML = `
      <div class="shell">
        <aside class="sidebar">
          <div class="brand">
            <div class="brand-mark"></div>
            <div class="brand-title">
              <strong>AllOfTech Export Shipping</strong>
              <span>Management Dashboard</span>
            </div>
          </div>

          <div class="nav">
            <div class="nav-section-label">Workspace</div>
            ${navHtml}
          </div>

          <div class="sidebar-footer">
            <div class="account-card">
              <div class="account-top">
                <div class="avatar"></div>
                <div class="account-meta">
                  <strong>${escapeHtml(session?.name || "Demo User")}</strong>
                  <span>${escapeHtml(session?.role || "—")} • ${escapeHtml(session?.email || "—")}</span>
                </div>
              </div>
              <div class="account-actions">
                <button class="btn sm ghost" id="btnLogout" title="Sign out">
                  <span style="display:inline-flex; gap:8px; align-items:center">
                    <span style="display:inline-grid; place-items:center; width:16px; height:16px">${icons.logout()}</span>
                    Sign out
                  </span>
                </button>
                <button class="btn sm" id="btnReset" title="Reset demo state">Reset</button>
              </div>
            </div>
          </div>
        </aside>

        <main class="content">
          <div class="topbar">
            <div class="topbar-inner">
              <div class="topbar-title">
                <h1>${escapeHtml(title)}</h1>
                <div class="crumbs">${escapeHtml(crumbs)}</div>
              </div>
              <div class="topbar-actions">
                <div class="search">
                  ${icons.search()}
                  <input id="globalSearch" placeholder="Search buyers, invoices, documents…" />
                </div>
                <span class="badge neutral dot">${escapeHtml(session?.role || "Demo")}</span>
              </div>
            </div>
          </div>

          <section class="page" id="page">
            ${contentHtml}
          </section>
        </main>
      </div>
    `;

    document.getElementById("btnLogout").addEventListener("click", () => {
      clearSession();
      navigate("/login");
    });
    document.getElementById("btnReset").addEventListener("click", () => {
      localStorage.removeItem(STATE_KEY);
      navigate(activePath);
    });
    const search = document.getElementById("globalSearch");
    if (search) {
      search.addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        const q = (search.value || "").trim();
        if (!q) return;
        navigate(`/dashboard?search=${encodeURIComponent(q)}`);
      });
    }
  };

  const renderSkeletonPage = () => `
    <div class="grid cols-4">
      ${Array.from({ length: 4 })
        .map(
          () => `
          <div class="skeleton">
            <div class="skeleton-row w-55"></div>
            <div class="skeleton-row w-70"></div>
            <div class="skeleton-row w-40"></div>
          </div>
        `
        )
        .join("")}
    </div>
    <div style="height:14px"></div>
    <div class="grid cols-2">
      <div class="skeleton" style="min-height:260px">
        <div class="skeleton-row w-70"></div>
        <div class="skeleton-row w-85"></div>
        <div class="skeleton-row w-55"></div>
        <div class="skeleton-row w-85"></div>
      </div>
      <div class="skeleton" style="min-height:260px">
        <div class="skeleton-row w-55"></div>
        <div class="skeleton-row w-85"></div>
        <div class="skeleton-row w-70"></div>
        <div class="skeleton-row w-85"></div>
      </div>
    </div>
  `;

  const mountRowLinks = () => {
    document.querySelectorAll("[data-go]").forEach((el) => {
      el.addEventListener("click", () => {
        const to = el.getAttribute("data-go");
        if (to) navigate(to);
      });
    });
  };

  const pageDashboard = ({ session, state, params }) => {
    const searchQ = (params?.get("search") || "").trim().toLowerCase();

    const invTotals = (MOCK.invoices || []).map((inv) => ({
      id: inv.id,
      status: invoiceStatus(state, inv),
      total: computeInvoiceTotal(inv),
      date: inv.date,
      buyerId: inv.buyerId,
    }));

    const monthKey = new Date().toISOString().slice(0, 7);
    const isThisMonth = (dateIso) => String(dateIso || "").startsWith(monthKey);

    const moneyIn = invTotals
      .filter((x) => x.status === "Paid" && isThisMonth(x.date))
      .reduce((s, x) => s + x.total, 0);
    const moneyOut = (state.expenses || [])
      .filter((e) => isThisMonth(e.date))
      .reduce((s, e) => s + Number(e.amount || 0), 0);
    const pending = invTotals.filter((x) => x.status !== "Paid").length;

    const searchMatches = (searchQ && searchQ.length >= 2)
      ? {
          buyers: MOCK.buyers.filter((b) => `${b.id} ${b.name} ${b.contact.email}`.toLowerCase().includes(searchQ)).slice(0, 5),
          invoices: MOCK.invoices.filter((i) => `${i.id} ${i.buyerId}`.toLowerCase().includes(searchQ)).slice(0, 5),
          documents: MOCK.documents.filter((d) => `${d.id} ${d.name} ${d.type}`.toLowerCase().includes(searchQ)).slice(0, 5),
        }
      : null;

    const searchPanel = searchMatches
      ? `
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Search results</strong>
              <span>Showing best matches for “${escapeHtml(params.get("search"))}”.</span>
            </div>
            <button class="btn sm ghost" data-go="/dashboard">Clear</button>
          </div>
          <div class="card-body">
            <div class="grid cols-3">
              <div>
                <div class="nav-section-label" style="margin:0 0 10px 0">Buyers</div>
                ${
                  searchMatches.buyers.length
                    ? `<div class="list">
                      ${searchMatches.buyers
                        .map(
                          (b) => `
                          <div class="list-item row-link" data-go="/buyers/${b.id}">
                            <div class="meta">
                              <strong>${escapeHtml(b.name)}</strong>
                              <span>${escapeHtml(b.id)} • ${escapeHtml(b.contact.country)}</span>
                            </div>
                            <span class="badge neutral dot">Open</span>
                          </div>
                        `
                        )
                        .join("")}
                    </div>`
                    : `<div class="empty"><strong>No buyer matches</strong><span>Try searching by buyer name or ID.</span></div>`
                }
              </div>
              <div>
                <div class="nav-section-label" style="margin:0 0 10px 0">Invoices</div>
                ${
                  searchMatches.invoices.length
                    ? `<div class="list">
                      ${searchMatches.invoices
                        .map((i) => {
                          const buyer = getBuyer(i.buyerId);
                          return `
                            <div class="list-item row-link" data-go="/invoices/${i.id}">
                              <div class="meta">
                                <strong>${escapeHtml(i.id)}</strong>
                                <span>${escapeHtml(buyer?.name || i.buyerId)}</span>
                              </div>
                              ${badgeForStatus(invoiceStatus(state, i))}
                            </div>
                          `;
                        })
                        .join("")}
                    </div>`
                    : `<div class="empty"><strong>No invoice matches</strong><span>Try searching by invoice number.</span></div>`
                }
              </div>
              <div>
                <div class="nav-section-label" style="margin:0 0 10px 0">Documents</div>
                ${
                  searchMatches.documents.length
                    ? `<div class="list">
                      ${searchMatches.documents
                        .map(
                          (d) => `
                          <div class="list-item row-link" data-go="/documents">
                            <div class="meta">
                              <strong>${escapeHtml(d.name)}</strong>
                              <span>${escapeHtml(d.type)} • ${escapeHtml(d.id)}</span>
                            </div>
                            <span class="badge neutral dot">View</span>
                          </div>
                        `
                        )
                        .join("")}
                    </div>`
                    : `<div class="empty"><strong>No document matches</strong><span>Try searching by file name.</span></div>`
                }
              </div>
            </div>
          </div>
        </div>
      `
      : "";

    const activityList = (state.activity || []).slice(0, 7);

    return `
      <div class="grid cols-4">
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Total Money In</strong>
              <span>This month (paid invoices)</span>
            </div>
            <span class="badge success dot">Healthy</span>
          </div>
          <div class="card-body">
            <div class="metric">${formatMoney(moneyIn)}</div>
            <div class="delta">Based on marked-paid invoices in ${escapeHtml(monthKey)}.</div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Total Money Out</strong>
              <span>This month (expenses)</span>
            </div>
            <span class="badge neutral dot">Tracked</span>
          </div>
          <div class="card-body">
            <div class="metric">${formatMoney(moneyOut)}</div>
            <div class="delta">Includes port handling, fuel, and ops costs.</div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Pending Invoices</strong>
              <span>Awaiting payment</span>
            </div>
            <span class="badge warn dot">Attention</span>
          </div>
          <div class="card-body">
            <div class="metric">${formatNumber(pending)}</div>
            <div class="delta">Click Invoices to review statuses.</div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Role</strong>
              <span>Simulated access level</span>
            </div>
            <span class="badge neutral dot">${escapeHtml(session.role)}</span>
          </div>
          <div class="card-body">
            <div class="metric">${escapeHtml(session.role)}</div>
            <div class="delta">${session.role === "Staff" ? "Finance actions are limited in Payments." : "Full demo capabilities enabled."}</div>
          </div>
        </div>
      </div>

      <div style="height:14px"></div>

      ${searchPanel}

      <div class="split">
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Recent activity</strong>
              <span>Last actions recorded in the demo workspace</span>
            </div>
            <button class="btn sm" data-go="/documents">View documents</button>
          </div>
          <div class="card-body">
            ${
              activityList.length
                ? `<div class="list">
                    ${activityList
                      .map(
                        (a) => `
                          <div class="list-item">
                            <div class="meta">
                              <strong>${escapeHtml(a.action)}</strong>
                              <span>${escapeHtml(a.meta)} • ${escapeHtml(a.at)}</span>
                            </div>
                            <span class="badge neutral dot">Logged</span>
                          </div>
                        `
                      )
                      .join("")}
                  </div>`
                : `<div class="empty"><strong>No recent activity</strong><span>Demo events will appear here as you click around.</span></div>`
            }
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Quick actions</strong>
              <span>Fast navigation for client walkthrough</span>
            </div>
            <span class="badge neutral dot">Demo</span>
          </div>
          <div class="card-body">
            <div class="list">
              <div class="list-item row-link" data-go="/buyers">
                <div class="meta">
                  <strong>Open buyers list</strong>
                  <span>Click a row to view buyer profile + transactions</span>
                </div>
                <span class="badge neutral dot">Buyers</span>
              </div>
              <div class="list-item row-link" data-go="/invoices">
                <div class="meta">
                  <strong>Review invoices</strong>
                  <span>Paid / Unpaid status badges + detail view</span>
                </div>
                <span class="badge neutral dot">Invoices</span>
              </div>
              <div class="list-item row-link" data-go="/payments">
                <div class="meta">
                  <strong>Payments workspace</strong>
                  <span>Mark invoices paid + add expenses (UI only)</span>
                </div>
                <span class="badge neutral dot">Payments</span>
              </div>
              <div class="list-item row-link" data-go="/inventory">
                <div class="meta">
                  <strong>Inventory snapshot</strong>
                  <span>Items, quantity, price with clean table layout</span>
                </div>
                <span class="badge neutral dot">Inventory</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  };

  const pageBuyers = () => {
    const buyers = MOCK.buyers || [];
    return `
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <strong>Buyers</strong>
            <span>Click a buyer to view profile and transaction history</span>
          </div>
          <span class="badge neutral dot">${formatNumber(buyers.length)} records</span>
        </div>
        <div class="card-body" style="padding:0">
          ${
            buyers.length
              ? `<table class="table">
                  <thead>
                    <tr>
                      <th>Buyer</th>
                      <th>Contact</th>
                      <th>Country</th>
                      <th class="cell-muted">Buyer ID</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${buyers
                      .map(
                        (b) => `
                          <tr class="row-link" data-go="/buyers/${b.id}">
                            <td><strong>${escapeHtml(b.name)}</strong><div class="cell-muted" style="margin-top:4px; font-size:12px">${escapeHtml(b.address)}</div></td>
                            <td>${escapeHtml(b.contact.person)}<div class="cell-muted" style="margin-top:4px; font-size:12px">${escapeHtml(b.contact.email)}</div></td>
                            <td>${escapeHtml(b.contact.country)}</td>
                            <td class="cell-muted">${escapeHtml(b.id)}</td>
                          </tr>
                        `
                      )
                      .join("")}
                  </tbody>
                </table>`
              : `<div class="empty" style="margin:14px"><strong>No buyers yet</strong><span>Add buyers to see them listed here (mock demo).</span></div>`
          }
        </div>
      </div>
    `;
  };

  const pageBuyerDetail = (buyerId) => {
    const b = getBuyer(buyerId);
    if (!b) {
      return `<div class="empty"><strong>Buyer not found</strong><span>The requested buyer ID does not exist in the mock dataset.</span></div>`;
    }
    return `
      <div class="btn-row" style="margin-bottom:12px">
        <button class="btn sm ghost" data-go="/buyers">
          <span style="display:inline-flex; gap:8px; align-items:center">${icons.back()} Back</span>
        </button>
        <span class="badge neutral dot">${escapeHtml(b.id)}</span>
      </div>

      <div class="split">
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>${escapeHtml(b.name)}</strong>
              <span>${escapeHtml(b.address)}</span>
            </div>
            <span class="badge neutral dot">Buyer profile</span>
          </div>
          <div class="card-body">
            <div class="kvs">
              <div class="kv"><span>Primary contact</span><strong>${escapeHtml(b.contact.person)}</strong></div>
              <div class="kv"><span>Email</span><strong>${escapeHtml(b.contact.email)}</strong></div>
              <div class="kv"><span>Phone</span><strong>${escapeHtml(b.contact.phone)}</strong></div>
              <div class="kv"><span>Country</span><strong>${escapeHtml(b.contact.country)}</strong></div>
            </div>
            <div style="height:12px"></div>
            <div class="card" style="border-radius:16px; border:1px solid var(--border); padding:12px; background:#fbfbfb">
              <div class="card-title">
                <strong>Notes</strong>
                <span>${escapeHtml(b.notes)}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Linked documents</strong>
              <span>Files connected to this buyer (mock)</span>
            </div>
            <button class="btn sm" data-go="/documents">Open</button>
          </div>
          <div class="card-body">
            ${
              (MOCK.documents || []).filter((d) => d.linkedTo?.kind === "buyer" && d.linkedTo?.id === b.id).length
                ? `<div class="list">
                    ${(MOCK.documents || [])
                      .filter((d) => d.linkedTo?.kind === "buyer" && d.linkedTo?.id === b.id)
                      .map(
                        (d) => `
                          <div class="list-item">
                            <div class="meta">
                              <strong>${escapeHtml(d.name)}</strong>
                              <span>${escapeHtml(d.type)} • ${escapeHtml(d.uploadedAt)}</span>
                            </div>
                            <span class="badge neutral dot">${escapeHtml(d.id)}</span>
                          </div>
                        `
                      )
                      .join("")}
                  </div>`
                : `<div class="empty"><strong>No documents linked</strong><span>Upload mock files in Documents module for realistic linking.</span></div>`
            }
          </div>
        </div>
      </div>

      <div style="height:14px"></div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <strong>Transaction history</strong>
            <span>Mock history for client walkthrough</span>
          </div>
          <button class="btn sm" data-go="/invoices">View invoices</button>
        </div>
        <div class="card-body" style="padding:0">
          ${
            (b.transactions || []).length
              ? `<table class="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Type</th>
                      <th>Reference</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${(b.transactions || [])
                      .map(
                        (t) => `
                        <tr class="row-link" data-go="${t.ref.startsWith("INV-") ? `/invoices/${t.ref}` : "/documents"}">
                          <td>${escapeHtml(t.date)}</td>
                          <td>${escapeHtml(t.type)}</td>
                          <td><strong>${escapeHtml(t.ref)}</strong><div class="cell-muted" style="margin-top:4px; font-size:12px">${escapeHtml(t.id)}</div></td>
                          <td>${formatMoney(t.amount)}</td>
                          <td>${badgeForStatus(t.status)}</td>
                        </tr>
                      `
                      )
                      .join("")}
                  </tbody>
                </table>`
              : `<div class="empty" style="margin:14px"><strong>No transactions</strong><span>This buyer has no recorded transactions in the demo dataset.</span></div>`
          }
        </div>
      </div>
    `;
  };

  const pageWorkers = () => {
    const workers = MOCK.workers || [];
    return `
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <strong>Workers</strong>
            <span>Roles, salaries, and payment history (mock)</span>
          </div>
          <span class="badge neutral dot">${formatNumber(workers.length)} records</span>
        </div>
        <div class="card-body" style="padding:0">
          ${
            workers.length
              ? `<table class="table">
                  <thead>
                    <tr>
                      <th>Worker</th>
                      <th>Role</th>
                      <th>Monthly salary</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${workers
                      .map(
                        (w) => `
                          <tr class="row-link" data-go="/workers/${w.id}">
                            <td><strong>${escapeHtml(w.name)}</strong><div class="cell-muted" style="margin-top:4px; font-size:12px">${escapeHtml(w.id)}</div></td>
                            <td>${escapeHtml(w.role)}</td>
                            <td>${formatMoney(w.salaryMonthly)}</td>
                            <td>${badgeForStatus(w.status)}</td>
                          </tr>
                        `
                      )
                      .join("")}
                  </tbody>
                </table>`
              : `<div class="empty" style="margin:14px"><strong>No workers listed</strong><span>This demo includes worker records with payment history.</span></div>`
          }
        </div>
      </div>
    `;
  };

  const pageWorkerDetail = (workerId) => {
    const w = getWorker(workerId);
    if (!w) {
      return `<div class="empty"><strong>Worker not found</strong><span>The requested worker ID does not exist in the mock dataset.</span></div>`;
    }
    return `
      <div class="btn-row" style="margin-bottom:12px">
        <button class="btn sm ghost" data-go="/workers">
          <span style="display:inline-flex; gap:8px; align-items:center">${icons.back()} Back</span>
        </button>
        <span class="badge neutral dot">${escapeHtml(w.id)}</span>
      </div>

      <div class="split">
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>${escapeHtml(w.name)}</strong>
              <span>${escapeHtml(w.role)}</span>
            </div>
            ${badgeForStatus(w.status)}
          </div>
          <div class="card-body">
            <div class="kvs">
              <div class="kv"><span>Monthly salary</span><strong>${formatMoney(w.salaryMonthly)}</strong></div>
              <div class="kv"><span>Pay method (common)</span><strong>${escapeHtml(w.paymentHistory?.[0]?.method || "—")}</strong></div>
              <div class="kv"><span>Last payment</span><strong>${escapeHtml(w.paymentHistory?.[0]?.date || "—")}</strong></div>
              <div class="kv"><span>Payment records</span><strong>${formatNumber((w.paymentHistory || []).length)}</strong></div>
            </div>
            <div style="height:12px"></div>
            <div class="card" style="border-radius:16px; border:1px solid var(--border); padding:12px; background:#fbfbfb">
              <div class="card-title">
                <strong>Payroll note</strong>
                <span>All payroll values shown here are mock data for demo presentation.</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Payment history</strong>
              <span>Last payroll entries (mock)</span>
            </div>
            <span class="badge neutral dot">Payroll</span>
          </div>
          <div class="card-body">
            ${
              (w.paymentHistory || []).length
                ? `<div class="list">
                    ${(w.paymentHistory || [])
                      .map(
                        (p) => `
                          <div class="list-item">
                            <div class="meta">
                              <strong>${escapeHtml(p.period)} • ${formatMoney(p.amount)}</strong>
                              <span>${escapeHtml(p.method)} • ${escapeHtml(p.date)} • ${escapeHtml(p.id)}</span>
                            </div>
                            <span class="badge success dot">Recorded</span>
                          </div>
                        `
                      )
                      .join("")}
                  </div>`
                : `<div class="empty"><strong>No payments recorded</strong><span>Add mock payroll entries to show history.</span></div>`
            }
          </div>
        </div>
      </div>
    `;
  };

  const pageInventory = () => {
    const items = MOCK.inventory || [];
    return `
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <strong>Inventory</strong>
            <span>Realistic stock list (mock)</span>
          </div>
          <span class="badge neutral dot">${formatNumber(items.length)} items</span>
        </div>
        <div class="card-body" style="padding:0">
          ${
            items.length
              ? `<table class="table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Quantity</th>
                      <th>Unit</th>
                      <th>Unit price</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${items
                      .map(
                        (it) => `
                          <tr>
                            <td><strong>${escapeHtml(it.name)}</strong><div class="cell-muted" style="margin-top:4px; font-size:12px">${escapeHtml(it.id)}</div></td>
                            <td>${formatNumber(it.quantity)}</td>
                            <td class="cell-muted">${escapeHtml(it.unit)}</td>
                            <td>${formatMoney(it.price)}</td>
                          </tr>
                        `
                      )
                      .join("")}
                  </tbody>
                </table>`
              : `<div class="empty" style="margin:14px"><strong>No inventory</strong><span>Mock inventory items will appear here.</span></div>`
          }
        </div>
      </div>
    `;
  };

  const pageInvoices = ({ state }) => {
    const inv = MOCK.invoices || [];
    return `
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <strong>Invoices</strong>
            <span>Status badges and detail view (click a row)</span>
          </div>
          <span class="badge neutral dot">${formatNumber(inv.length)} invoices</span>
        </div>
        <div class="card-body" style="padding:0">
          ${
            inv.length
              ? `<table class="table">
                  <thead>
                    <tr>
                      <th>Invoice</th>
                      <th>Buyer</th>
                      <th>Date</th>
                      <th>Due</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${inv
                      .map((i) => {
                        const buyer = getBuyer(i.buyerId);
                        const total = computeInvoiceTotal(i);
                        const status = invoiceStatus(state, i);
                        return `
                          <tr class="row-link" data-go="/invoices/${i.id}">
                            <td><strong>${escapeHtml(i.id)}</strong><div class="cell-muted" style="margin-top:4px; font-size:12px">${escapeHtml(i.buyerId)}</div></td>
                            <td>${escapeHtml(buyer?.name || "—")}</td>
                            <td>${escapeHtml(i.date)}</td>
                            <td>${escapeHtml(i.dueDate)}</td>
                            <td>${formatMoney(total)}</td>
                            <td>${badgeForStatus(status)}</td>
                          </tr>
                        `;
                      })
                      .join("")}
                  </tbody>
                </table>`
              : `<div class="empty" style="margin:14px"><strong>No invoices</strong><span>Create mock invoices to show here.</span></div>`
          }
        </div>
      </div>
    `;
  };

  const pageInvoiceDetail = ({ invoiceId, state }) => {
    const inv = getInvoice(invoiceId);
    if (!inv) {
      return `<div class="empty"><strong>Invoice not found</strong><span>The requested invoice number does not exist in the mock dataset.</span></div>`;
    }
    const buyer = getBuyer(inv.buyerId);
    const total = computeInvoiceTotal(inv);
    const status = invoiceStatus(state, inv);

    return `
      <div class="btn-row" style="margin-bottom:12px; justify-content:space-between; align-items:center">
        <div class="btn-row">
          <button class="btn sm ghost" data-go="/invoices">
            <span style="display:inline-flex; gap:8px; align-items:center">${icons.back()} Back</span>
          </button>
          <span class="badge neutral dot">${escapeHtml(inv.id)}</span>
          ${badgeForStatus(status)}
        </div>
        <div class="btn-row">
          <button class="btn sm" data-go="${buyer ? `/buyers/${buyer.id}` : "/buyers"}">Open buyer</button>
          <button class="btn sm ghost" data-go="/documents">View documents</button>
        </div>
      </div>

      <div class="split">
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Invoice summary</strong>
              <span>${escapeHtml(buyer?.name || inv.buyerId)}</span>
            </div>
            <span class="badge neutral dot">Mock data</span>
          </div>
          <div class="card-body">
            <div class="kvs">
              <div class="kv"><span>Invoice date</span><strong>${escapeHtml(inv.date)}</strong></div>
              <div class="kv"><span>Due date</span><strong>${escapeHtml(inv.dueDate)}</strong></div>
              <div class="kv"><span>Total</span><strong>${formatMoney(total)}</strong></div>
              <div class="kv"><span>Status</span><strong>${escapeHtml(status)}</strong></div>
            </div>
            <div style="height:12px"></div>
            <div class="card" style="border-radius:16px; border:1px solid var(--border); padding:12px; background:#fbfbfb">
              <div class="card-title">
                <strong>Presentation note</strong>
                <span>In a full system, this view would support PDF export. In this demo, it’s UI-only by design.</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Linked files</strong>
              <span>Documents attached to this invoice (mock)</span>
            </div>
            <span class="badge neutral dot">Documents</span>
          </div>
          <div class="card-body">
            ${
              (MOCK.documents || []).filter((d) => d.linkedTo?.kind === "invoice" && d.linkedTo?.id === inv.id).length
                ? `<div class="list">
                    ${(MOCK.documents || [])
                      .filter((d) => d.linkedTo?.kind === "invoice" && d.linkedTo?.id === inv.id)
                      .map(
                        (d) => `
                          <div class="list-item">
                            <div class="meta">
                              <strong>${escapeHtml(d.name)}</strong>
                              <span>${escapeHtml(d.type)} • ${escapeHtml(d.uploadedAt)} • ${escapeHtml(d.id)}</span>
                            </div>
                            <span class="badge neutral dot">View</span>
                          </div>
                        `
                      )
                      .join("")}
                  </div>`
                : `<div class="empty"><strong>No files linked</strong><span>See Documents module for invoice linking examples.</span></div>`
            }
          </div>
        </div>
      </div>

      <div style="height:14px"></div>

      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <strong>Items</strong>
            <span>Line items and unit pricing</span>
          </div>
          <span class="badge neutral dot">${formatNumber((inv.items || []).length)} lines</span>
        </div>
        <div class="card-body" style="padding:0">
          ${
            (inv.items || []).length
              ? `<table class="table">
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Description</th>
                      <th>Qty</th>
                      <th>Unit price</th>
                      <th>Line total</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${(inv.items || [])
                      .map((it) => {
                        const line = Number(it.qty || 0) * Number(it.unitPrice || 0);
                        return `
                          <tr>
                            <td class="cell-muted">${escapeHtml(it.sku)}</td>
                            <td><strong>${escapeHtml(it.name)}</strong></td>
                            <td>${formatNumber(it.qty)}</td>
                            <td>${formatMoney(it.unitPrice)}</td>
                            <td>${formatMoney(line)}</td>
                          </tr>
                        `;
                      })
                      .join("")}
                  </tbody>
                </table>`
              : `<div class="empty" style="margin:14px"><strong>No line items</strong><span>This invoice has no items in the demo dataset.</span></div>`
          }
        </div>
      </div>
    `;
  };

  const pagePayments = ({ session, state }) => {
    const invoices = (MOCK.invoices || []).map((i) => ({
      ...i,
      _status: invoiceStatus(state, i),
      _total: computeInvoiceTotal(i),
      _buyerName: getBuyer(i.buyerId)?.name || i.buyerId,
    }));

    const unpaid = invoices.filter((i) => i._status !== "Paid");
    const canMarkPaid = session.role === "Owner";

    return `
      <div class="grid cols-2">
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Mark invoice as paid</strong>
              <span>UI-only action (updates local demo state)</span>
            </div>
            ${canMarkPaid ? `<span class="badge success dot">Owner</span>` : `<span class="badge warn dot">Staff limited</span>`}
          </div>
          <div class="card-body">
            ${
              unpaid.length
                ? `
                  <div class="field">
                    <label>Unpaid invoice</label>
                    <select id="payInvoiceSelect" style="padding:11px 12px; border-radius:12px; border:1px solid var(--border); outline:none">
                      ${unpaid
                        .map((i) => `<option value="${escapeHtml(i.id)}">${escapeHtml(i.id)} — ${escapeHtml(i._buyerName)} (${formatMoney(i._total)})</option>`)
                        .join("")}
                    </select>
                  </div>
                  <div style="height:10px"></div>
                  <button class="btn primary full" id="btnMarkPaid" ${canMarkPaid ? "" : "disabled"} style="${canMarkPaid ? "" : "opacity:.55; cursor:not-allowed"}">
                    Mark as Paid
                  </button>
                  ${canMarkPaid ? "" : `<div class="fineprint" style="margin-top:10px">Staff can view invoices, but marking as paid is restricted in this demo role.</div>`}
                `
                : `<div class="empty"><strong>Nothing pending</strong><span>All invoices are currently marked as paid in this demo state.</span></div>`
            }
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Add expense</strong>
              <span>Track money out (UI-only)</span>
            </div>
            <span class="badge neutral dot">Expenses</span>
          </div>
          <div class="card-body">
            <div class="grid cols-2">
              <div class="field">
                <label>Date</label>
                <input id="expDate" placeholder="YYYY-MM-DD" value="${new Date().toISOString().slice(0, 10)}" />
              </div>
              <div class="field">
                <label>Amount (USD)</label>
                <input id="expAmount" placeholder="e.g. 250" value="120" />
              </div>
            </div>
            <div style="height:10px"></div>
            <div class="field">
              <label>Category</label>
              <input id="expCategory" placeholder="Fuel, Port Handling, Packaging…" value="Operations" />
            </div>
            <div style="height:10px"></div>
            <div class="field">
              <label>Note</label>
              <input id="expNote" placeholder="Short description" value="Local transport & handling" />
            </div>
            <div style="height:12px"></div>
            <button class="btn full" id="btnAddExpense">Add expense</button>
          </div>
        </div>
      </div>

      <div style="height:14px"></div>

      <div class="split">
        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Expenses</strong>
              <span>Recent entries (stored locally in this browser)</span>
            </div>
            <span class="badge neutral dot">${formatNumber((state.expenses || []).length)} entries</span>
          </div>
          <div class="card-body" style="padding:0">
            ${
              (state.expenses || []).length
                ? `<table class="table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Category</th>
                        <th>Note</th>
                        <th>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${(state.expenses || [])
                        .slice(0, 10)
                        .map(
                          (e) => `
                            <tr>
                              <td>${escapeHtml(e.date)}</td>
                              <td><strong>${escapeHtml(e.category)}</strong></td>
                              <td class="cell-muted">${escapeHtml(e.note)}</td>
                              <td>${formatMoney(e.amount)}</td>
                            </tr>
                          `
                        )
                        .join("")}
                    </tbody>
                  </table>`
                : `<div class="empty" style="margin:14px"><strong>No expenses yet</strong><span>Add an expense above to populate this list.</span></div>`
            }
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title">
              <strong>Invoice status</strong>
              <span>Quick overview with clickable details</span>
            </div>
            <button class="btn sm" data-go="/invoices">Open invoices</button>
          </div>
          <div class="card-body">
            <div class="list">
              ${invoices
                .slice(0, 6)
                .map(
                  (i) => `
                    <div class="list-item row-link" data-go="/invoices/${i.id}">
                      <div class="meta">
                        <strong>${escapeHtml(i.id)} • ${formatMoney(i._total)}</strong>
                        <span>${escapeHtml(i._buyerName)} • Due ${escapeHtml(i.dueDate)}</span>
                      </div>
                      ${badgeForStatus(i._status)}
                    </div>
                  `
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  };

  const pageDocuments = () => {
    const docs = MOCK.documents || [];
    const linkLabel = (linkedTo) => {
      if (!linkedTo) return "—";
      if (linkedTo.kind === "invoice") return `Invoice ${linkedTo.id}`;
      if (linkedTo.kind === "buyer") return `Buyer ${linkedTo.id}`;
      if (linkedTo.kind === "transaction") return `Transaction ${linkedTo.id}`;
      return `${linkedTo.kind} ${linkedTo.id}`;
    };
    const linkGo = (linkedTo) => {
      if (!linkedTo) return "/documents";
      if (linkedTo.kind === "invoice") return `/invoices/${linkedTo.id}`;
      if (linkedTo.kind === "buyer") return `/buyers/${linkedTo.id}`;
      return "/documents";
    };

    return `
      <div class="card">
        <div class="card-header">
          <div class="card-title">
            <strong>Documents</strong>
            <span>Mock uploaded files linked to invoices/buyers/transactions</span>
          </div>
          <span class="badge neutral dot">${formatNumber(docs.length)} files</span>
        </div>
        <div class="card-body" style="padding:0">
          ${
            docs.length
              ? `<table class="table">
                  <thead>
                    <tr>
                      <th>File</th>
                      <th>Type</th>
                      <th>Linked to</th>
                      <th>Uploaded</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${docs
                      .map(
                        (d) => `
                          <tr class="row-link" data-go="${linkGo(d.linkedTo)}">
                            <td><strong>${escapeHtml(d.name)}</strong><div class="cell-muted" style="margin-top:4px; font-size:12px">${escapeHtml(d.id)}</div></td>
                            <td>${escapeHtml(d.type)}</td>
                            <td>${escapeHtml(linkLabel(d.linkedTo))}</td>
                            <td class="cell-muted">${escapeHtml(d.uploadedAt)}</td>
                          </tr>
                        `
                      )
                      .join("")}
                  </tbody>
                </table>`
              : `<div class="empty" style="margin:14px"><strong>No documents</strong><span>Add mock documents to demonstrate linking.</span></div>`
          }
        </div>
      </div>
    `;
  };

  const renderRoute = async () => {
    const { path, params } = parseHash();
    const session = getSession();

    if (!session && path !== "/login") {
      navigate("/login");
      return;
    }
    if (session && path === "/login") {
      navigate("/dashboard");
      return;
    }

    if (path === "/login") {
      renderAuth();
      return;
    }

    // Shell + skeleton for smooth transitions
    renderShell({
      title: routeTitle(path),
      crumbs: crumbsFor(path),
      activePath: path,
      session,
      contentHtml: renderSkeletonPage(),
    });

    await sleep(320);

    let state = getAppState();
    let contentHtml = "";

    if (path === "/dashboard") contentHtml = pageDashboard({ session, state, params });
    else if (path === "/buyers") contentHtml = pageBuyers();
    else if (path.startsWith("/buyers/")) contentHtml = pageBuyerDetail(path.split("/")[2]);
    else if (path === "/workers") contentHtml = pageWorkers();
    else if (path.startsWith("/workers/")) contentHtml = pageWorkerDetail(path.split("/")[2]);
    else if (path === "/inventory") contentHtml = pageInventory();
    else if (path === "/invoices") contentHtml = pageInvoices({ state });
    else if (path.startsWith("/invoices/")) contentHtml = pageInvoiceDetail({ invoiceId: path.split("/")[2], state });
    else if (path === "/payments") contentHtml = pagePayments({ session, state });
    else if (path === "/documents") contentHtml = pageDocuments();
    else contentHtml = `<div class="empty"><strong>Page not found</strong><span>This route does not exist in the demo.</span></div>`;

    document.getElementById("page").innerHTML = contentHtml;
    mountRowLinks();

    // Payments interactions
    if (path === "/payments") {
      const btnMarkPaid = document.getElementById("btnMarkPaid");
      const select = document.getElementById("payInvoiceSelect");
      if (btnMarkPaid && select) {
        btnMarkPaid.addEventListener("click", () => {
          if (session.role !== "Owner") return;
          const invoiceId = select.value;
          const next = {
            ...state,
            invoiceStatusOverrides: { ...(state.invoiceStatusOverrides || {}), [invoiceId]: "Paid" },
          };
          state = pushActivity(next, { at: new Date().toISOString().slice(0, 10), action: `Marked invoice ${invoiceId} as paid`, meta: "Payments • Invoices" });
          navigate("/payments");
        });
      }
      const btnAddExpense = document.getElementById("btnAddExpense");
      if (btnAddExpense) {
        btnAddExpense.addEventListener("click", () => {
          const date = (document.getElementById("expDate")?.value || "").trim() || new Date().toISOString().slice(0, 10);
          const amountRaw = (document.getElementById("expAmount")?.value || "").trim();
          const amount = clamp(Number(amountRaw || 0), 0, 99999999);
          const category = (document.getElementById("expCategory")?.value || "").trim() || "Operations";
          const note = (document.getElementById("expNote")?.value || "").trim() || "Expense";
          const exp = { id: `EXP-${Date.now()}`, date, category, note, amount };
          const next = { ...state, expenses: [exp, ...(state.expenses || [])] };
          state = pushActivity(next, { at: date, action: `Logged expense: ${category} (${formatMoney(amount)})`, meta: "Payments • Expenses" });
          navigate("/payments");
        });
      }
    }
  };

  window.addEventListener("hashchange", renderRoute);
  window.addEventListener("load", () => {
    if (!window.location.hash) window.location.hash = "#/login";
    renderRoute();
  });
})();

