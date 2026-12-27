(function () {
  const NAV_ITEMS = [
    { key: 'dashboard', label: 'Dashboard', href: '/admin_dashboard.html', icon: 'layout-dashboard' },
    { key: 'event', label: 'Event', href: '/admin_event.html', icon: 'calendar' },
    { key: 'produk', label: 'Produk', href: '/admin_produk.html', icon: 'boxes' },
    { key: 'katalog', label: 'Katalog', href: '/admin_katalog.html', icon: 'package' },
    { key: 'master_data', label: 'Master Data', href: '/admin_master_data.html', icon: 'database' },
    { key: 'keuangan', label: 'Keuangan', href: '/admin_keuangan.html', icon: 'receipt' },
    { key: 'anggota', label: 'Anggota', href: '/admin_anggota.html', icon: 'users' },
    { key: 'role', label: 'Role', href: '/admin_role.html', icon: 'key-round', ownerOnly: true },
    { key: 'profil_toko', label: 'Profil Toko', href: '/admin_profil_toko.html', icon: 'store' },
    { key: 'pengaturan', label: 'Pengaturan', href: '/admin_pengaturan.html', icon: 'settings' }
  ];

  const ADMIN_LAYOUT_CSS = `
    :root {
      --admin-topbar-offset: 88px;
    }
    .admin-shell {
      width: 100%;
      max-width: none;
      margin: 0;
      padding: var(--admin-topbar-offset) 14px 88px;
      display: block;
      box-sizing: border-box;
    }
    @media (min-width: 1024px) {
      .admin-shell {
        display: grid;
        grid-template-columns: 255px minmax(0, 1fr);
        gap: 22px;
        align-items: start;
        padding: var(--admin-topbar-offset) 28px 64px;
      }
    }
    .admin-sidebar {
      display: none;
    }
    @media (min-width: 1024px) {
      .admin-sidebar {
        display: flex !important;
        flex-direction: column;
        gap: 4px;
        background: var(--surface, #fff);
        border: 1px solid var(--border, #e5e7eb);
        border-radius: 20px;
        padding: 16px 12px;
        box-shadow: 0 10px 30px rgba(74, 50, 43, 0.06);
        position: sticky;
        top: calc(var(--admin-topbar-offset) + 4px);
      }
    }
    .side-group {
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--muted, #6b7280);
      text-transform: uppercase;
      padding: 10px 12px 4px;
    }
    .side-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 12px;
      border: none;
      background: none;
      color: var(--muted, #6b7280);
      text-align: left;
      cursor: pointer;
      font-size: 0.88rem;
      font-weight: 600;
      text-decoration: none;
      width: 100%;
      box-sizing: border-box;
      transition: background 0.14s ease, color 0.14s ease;
    }
    .side-btn-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .side-btn.active,
    .side-btn:hover {
      background: var(--text, #111827);
      color: var(--bg, #fff);
    }

    /* Mobile compact bar + bottom sheet drawer */
    .admin-mobile-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 12px;
      padding: 8px 10px;
      border-radius: 14px;
      background: var(--surface, #fff);
      border: 1px solid var(--border, #e5e7eb);
      box-shadow: 0 4px 14px rgba(74, 50, 43, 0.05);
    }
    @media (min-width: 1024px) {
      .admin-mobile-bar,
      .admin-drawer-backdrop,
      .admin-drawer,
      .admin-bottom-nav {
        display: none !important;
      }
    }
    .admin-mobile-pills {
      display: flex;
      gap: 6px;
      overflow-x: auto;
      scrollbar-width: none;
      padding: 2px 0;
      flex: 1;
      min-width: 0;
    }
    .admin-mobile-pills::-webkit-scrollbar { display: none; }
    .admin-mobile-pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 7px 11px;
      border-radius: 999px;
      border: 1px solid var(--border, #e5e7eb);
      background: var(--bg, #fafafa);
      color: var(--muted, #6b7280);
      font-size: 0.76rem;
      font-weight: 700;
      white-space: nowrap;
      text-decoration: none;
      flex-shrink: 0;
    }
    .admin-mobile-pill.active {
      background: var(--text, #111827);
      color: var(--bg, #fff);
      border-color: var(--text, #111827);
    }
    .admin-menu-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 11px;
      border-radius: 10px;
      border: 1px solid var(--border, #e5e7eb);
      background: var(--text, #111827);
      color: var(--bg, #fff);
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
      flex-shrink: 0;
    }

    .admin-drawer-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(17, 24, 39, 0.45);
      z-index: 990;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.18s ease;
    }
    .admin-drawer-backdrop.open {
      opacity: 1;
      pointer-events: auto;
    }
    .admin-drawer {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      max-height: 78vh;
      background: var(--surface, #fff);
      border-top-left-radius: 22px;
      border-top-right-radius: 22px;
      padding: 14px 16px 28px;
      z-index: 995;
      overflow-y: auto;
      transform: translateY(100%);
      transition: transform 0.22s ease;
      box-shadow: 0 -12px 36px rgba(0, 0, 0, 0.18);
    }
    .admin-drawer.open {
      transform: translateY(0);
    }
    .admin-drawer-handle {
      width: 40px;
      height: 4px;
      border-radius: 999px;
      background: var(--border, #d1d5db);
      margin: 0 auto 12px;
    }
    .admin-drawer-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .admin-drawer-item {
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 12px;
      border-radius: 13px;
      border: 1px solid var(--border, #e5e7eb);
      background: var(--bg, #fafafa);
      color: var(--text, #111827);
      text-decoration: none;
      font-size: 0.84rem;
      font-weight: 700;
    }
    .admin-drawer-item.active {
      background: var(--text, #111827);
      color: var(--bg, #fff);
      border-color: var(--text, #111827);
    }

    .admin-bottom-nav {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      background: var(--surface, #fff);
      border-top: 1px solid var(--border, #e5e7eb);
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      padding: 6px 6px calc(6px + env(safe-area-inset-bottom));
      z-index: 950;
      box-shadow: 0 -6px 20px rgba(74, 50, 43, 0.08);
    }
    .admin-bottom-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      padding: 5px 2px;
      border: none;
      background: none;
      color: var(--muted, #6b7280);
      font-size: 0.65rem;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
    }
    .admin-bottom-btn.active {
      color: var(--text, #111827);
    }

    .admin-main {
      width: 100%;
      min-width: 0;
    }

    /* Loading Skeleton */
    @keyframes adminShimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
    .skel {
      background: linear-gradient(90deg, rgba(74,50,43,0.07) 25%, rgba(74,50,43,0.15) 50%, rgba(74,50,43,0.07) 75%);
      background-size: 200% 100%;
      animation: adminShimmer 1.25s infinite linear;
      border-radius: 10px;
    }
    .skel-wrap {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .skel-head {
      height: 36px;
      width: 240px;
      border-radius: 12px;
    }
    .skel-kpis {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }
    @media (min-width: 900px) {
      .skel-kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); }
    }
    .skel-kpi {
      height: 86px;
      border-radius: 18px;
    }
    .skel-cards {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
    }
    @media (min-width: 768px) {
      .skel-cards { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    }
    .skel-card {
      height: 132px;
      border-radius: 18px;
    }
  `;

  const STORE_CACHE_KEY = 'jt_store_profile_cache_v1';
  const STORE_CACHE_TTL_MS = 5 * 60 * 1000;
  const pageCache = new Map();
  let isNavigating = false;

  function ensureLayoutStyle() {
    if (document.getElementById('adminLayoutStyle')) return;
    const style = document.createElement('style');
    style.id = 'adminLayoutStyle';
    style.textContent = ADMIN_LAYOUT_CSS;
    document.head.appendChild(style);
  }

  function esc(v) {
    return String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildSkeletonHtml() {
    return `
      <div class="skel-wrap" aria-label="Memuat halaman">
        <div class="skel skel-head"></div>
        <div class="skel-kpis">
          <div class="skel skel-kpi"></div>
          <div class="skel skel-kpi"></div>
          <div class="skel skel-kpi"></div>
          <div class="skel skel-kpi"></div>
        </div>
        <div class="skel-cards">
          <div class="skel skel-card"></div>
          <div class="skel skel-card"></div>
          <div class="skel skel-card"></div>
        </div>
      </div>
    `;
  }

  function patchStoreProfileCache() {
    if (typeof window.loadStoreProfile !== 'function' || window.loadStoreProfile._jtCached) return;
    const orig = window.loadStoreProfile;
    const wrapped = async function () {
      try {
        const raw = sessionStorage.getItem(STORE_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && (Date.now() - parsed.ts) < STORE_CACHE_TTL_MS && parsed.data) {
            applyStoreProfileToDom(parsed.data);
            return parsed.data;
          }
        }
      } catch (_) {}
      const res = await orig.apply(this, arguments);
      try {
        if (res && typeof res === 'object') {
          sessionStorage.setItem(STORE_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: res }));
        }
      } catch (_) {}
      return res;
    };
    wrapped._jtCached = true;
    window.loadStoreProfile = wrapped;
  }

  function applyStoreProfileToDom(data) {
    if (!data || typeof data !== 'object') return;
    const name = data.nama_toko || data.store_name;
    if (name) {
      document.querySelectorAll('[data-store-name]').forEach((el) => {
        el.textContent = name;
      });
    }
  }

  function setActiveNavKey(activeKey) {
    document.querySelectorAll('[data-nav-key]').forEach((el) => {
      el.classList.toggle('active', el.getAttribute('data-nav-key') === activeKey);
    });
  }

  function closeMobileDrawer() {
    const backdrop = document.getElementById('adminDrawerBackdrop');
    const drawer = document.getElementById('adminDrawer');
    if (backdrop) backdrop.classList.remove('open');
    if (drawer) drawer.classList.remove('open');
  }

  function openMobileDrawer() {
    const backdrop = document.getElementById('adminDrawerBackdrop');
    const drawer = document.getElementById('adminDrawer');
    if (backdrop) backdrop.classList.add('open');
    if (drawer) drawer.classList.add('open');
  }

  window.toggleAdminDrawer = function toggleAdminDrawer(forceOpen) {
    const drawer = document.getElementById('adminDrawer');
    if (!drawer) return;
    const willOpen = typeof forceOpen === 'boolean' ? forceOpen : !drawer.classList.contains('open');
    if (willOpen) openMobileDrawer();
    else closeMobileDrawer();
  };

  async function fetchAdminDocument(url) {
    const cached = pageCache.get(url);
    if (cached && (Date.now() - cached.ts) < 60000) {
      return cached.html;
    }
    const resp = await fetch(url, { credentials: 'same-origin' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const html = await resp.text();
    pageCache.set(url, { ts: Date.now(), html });
    return html;
  }

  async function softNavigate(href, pushState = true) {
    if (isNavigating) return;
    const targetUrl = new URL(href, location.origin);
    if (targetUrl.origin !== location.origin) {
      location.href = href;
      return;
    }
    const mainEl = document.querySelector('.admin-main');
    if (!mainEl) {
      location.href = href;
      return;
    }

    isNavigating = true;
    closeMobileDrawer();
    const prevHtml = mainEl.innerHTML;
    mainEl.innerHTML = buildSkeletonHtml();

    try {
      const html = await fetchAdminDocument(targetUrl.pathname + targetUrl.search);
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const nextMain = doc.querySelector('.admin-main');
      if (!nextMain) {
        location.href = href;
        return;
      }

      if (pushState) {
        history.pushState({ adminSoftNav: true, href: targetUrl.pathname + targetUrl.search }, '', targetUrl.pathname + targetUrl.search);
      }

      if (doc.title) document.title = doc.title;

      // Sync inline page styles if not already added
      const pageKey = targetUrl.pathname;
      const oldStyle = document.getElementById('adminPageStyleSwap');
      if (oldStyle) oldStyle.remove();
      const stylesText = Array.from(doc.querySelectorAll('style'))
        .filter((s) => !s.id || s.id !== 'adminLayoutStyle')
        .map((s) => s.textContent)
        .join('\n');
      if (stylesText.trim()) {
        const stEl = document.createElement('style');
        stEl.id = 'adminPageStyleSwap';
        stEl.textContent = stylesText;
        document.head.appendChild(stEl);
      }

      mainEl.innerHTML = nextMain.innerHTML;

      // Update active nav key based on path
      const matched = NAV_ITEMS.find((n) => targetUrl.pathname.endsWith(n.href) || targetUrl.pathname.includes(n.key));
      if (matched) setActiveNavKey(matched.key);

      // Execute non-global inline scripts from target page
      const scripts = Array.from(doc.querySelectorAll('script')).filter((s) => !s.src);
      for (const sc of scripts) {
        const code = sc.textContent || '';
        if (!code.trim()) continue;
        const runner = document.createElement('script');
        runner.textContent = code;
        document.body.appendChild(runner);
        runner.remove();
      }

      if (typeof window.initAdminPage === 'function') {
        await window.initAdminPage();
      }

      const member = typeof getMemberSession === 'function' ? getMemberSession() : null;
      if (member && window.RBAC && typeof window.RBAC.applyRbacVisibility === 'function') {
        window.RBAC.applyRbacVisibility(member.role);
      }
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch (err) {
      mainEl.innerHTML = prevHtml;
      location.href = href;
    } finally {
      isNavigating = false;
    }
  }

  function bindSoftNav() {
    if (window._jtAdminSoftNavBound) return;
    window._jtAdminSoftNavBound = true;

    document.addEventListener('click', function (e) {
      const link = e.target.closest('a[href^="/admin_"]');
      if (!link) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === '_blank') return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#')) return;
      if (!document.querySelector('.admin-main')) return;
      e.preventDefault();
      softNavigate(href, true);
    });

    window.addEventListener('popstate', function () {
      if (location.pathname.startsWith('/admin_') && document.querySelector('.admin-main')) {
        softNavigate(location.pathname + location.search, false);
      }
    });
  }

  window.renderAdminSidebar = function renderAdminSidebar(opts = {}) {
    ensureLayoutStyle();
    patchStoreProfileCache();
    bindSoftNav();

    const activeKey = opts.activeKey || '';
    const member = typeof getMemberSession === 'function' ? getMemberSession() : null;
    const initials = member && typeof getInitials === 'function' ? getInitials(member) : 'JT';

    const sidebarMount = document.getElementById('adminSidebarMount');
    if (sidebarMount) {
      const linksHtml = NAV_ITEMS.map((item) => {
        const activeClass = item.key === activeKey ? ' active' : '';
        const rbacAttr = item.ownerOnly ? ' data-rbac="owner"' : '';
        return `<a href="${item.href}" data-nav-key="${item.key}" class="side-btn${activeClass}"${rbacAttr}><span class="side-btn-left"><i data-lucide="${item.icon}" size="16"></i><span>${esc(item.label)}</span></span></a>`;
      }).join('');

      sidebarMount.innerHTML = `
        <aside class="admin-sidebar">
          <div style="display:flex;align-items:center;gap:10px;padding:6px 8px 12px;border-bottom:1px solid var(--border)">
            <span class="avatar-circle" id="admAvatar">${esc(initials)}</span>
            <div style="font-weight:800;font-size:0.92rem" data-store-name>Jastipin_Tan</div>
          </div>
          <div class="side-group">Kelola Admin</div>
          ${linksHtml}
          <button type="button" class="side-btn" onclick="logoutMember()" style="color:var(--danger);margin-top:8px">
            <span class="side-btn-left"><i data-lucide="log-out" size="16"></i><span>Keluar</span></span>
          </button>
        </aside>
      `;
    }

    const mobileMount = document.getElementById('adminMobileMount');
    if (mobileMount) {
      const quickKeys = ['dashboard', 'event', 'produk', 'master_data', 'keuangan'];
      const pillsHtml = NAV_ITEMS.filter((n) => quickKeys.includes(n.key)).map((item) => {
        const activeClass = item.key === activeKey ? ' active' : '';
        return `<a href="${item.href}" data-nav-key="${item.key}" class="admin-mobile-pill${activeClass}"><i data-lucide="${item.icon}" size="13"></i><span>${esc(item.label)}</span></a>`;
      }).join('');

      mobileMount.innerHTML = `
        <div class="admin-mobile-bar">
          <div class="admin-mobile-pills">${pillsHtml}</div>
          <button type="button" class="admin-menu-btn" onclick="toggleAdminDrawer()">
            <i data-lucide="menu" size="14"></i><span>Semua</span>
          </button>
        </div>
      `;

      if (!document.getElementById('adminDrawerBackdrop')) {
        const backdrop = document.createElement('div');
        backdrop.id = 'adminDrawerBackdrop';
        backdrop.className = 'admin-drawer-backdrop';
        backdrop.onclick = closeMobileDrawer;
        document.body.appendChild(backdrop);
      }

      let drawer = document.getElementById('adminDrawer');
      if (!drawer) {
        drawer = document.createElement('div');
        drawer.id = 'adminDrawer';
        drawer.className = 'admin-drawer';
        document.body.appendChild(drawer);
      }

      const drawerItemsHtml = NAV_ITEMS.map((item) => {
        const activeClass = item.key === activeKey ? ' active' : '';
        const rbacAttr = item.ownerOnly ? ' data-rbac="owner"' : '';
        return `<a href="${item.href}" data-nav-key="${item.key}" class="admin-drawer-item${activeClass}"${rbacAttr}><i data-lucide="${item.icon}" size="16"></i><span>${esc(item.label)}</span></a>`;
      }).join('');

      drawer.innerHTML = `
        <div class="admin-drawer-handle"></div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
          <div style="font-weight:800;font-size:0.95rem">Menu Admin</div>
          <button type="button" onclick="toggleAdminDrawer(false)" style="border:none;background:none;font-weight:700;color:var(--muted);cursor:pointer">Tutup</button>
        </div>
        <div class="admin-drawer-grid">
          ${drawerItemsHtml}
          <a href="/" class="admin-drawer-item"><i data-lucide="home" size="16"></i><span>Beranda</span></a>
        </div>
      `;

      let bottomNav = document.getElementById('adminBottomNav');
      if (!bottomNav) {
        bottomNav = document.createElement('nav');
        bottomNav.id = 'adminBottomNav';
        bottomNav.className = 'admin-bottom-nav';
        document.body.appendChild(bottomNav);
      }
      const bItems = [
        { key: 'dashboard', label: 'Dash', href: '/admin_dashboard.html', icon: 'layout-dashboard' },
        { key: 'event', label: 'Event', href: '/admin_event.html', icon: 'calendar' },
        { key: 'master_data', label: 'Master', href: '/admin_master_data.html', icon: 'database' },
        { key: 'keuangan', label: 'Kas', href: '/admin_keuangan.html', icon: 'receipt' }
      ];
      bottomNav.innerHTML = bItems.map((it) => {
        const activeClass = it.key === activeKey ? ' active' : '';
        return `<a href="${it.href}" data-nav-key="${it.key}" class="admin-bottom-btn${activeClass}"><i data-lucide="${it.icon}" size="17"></i><span>${esc(it.label)}</span></a>`;
      }).join('') + `<button type="button" class="admin-bottom-btn" onclick="toggleAdminDrawer()"><i data-lucide="grid" size="17"></i><span>Lainnya</span></button>`;
    }

    if (member && window.RBAC && typeof window.RBAC.applyRbacVisibility === 'function') {
      window.RBAC.applyRbacVisibility(member.role);
    }
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  };
})();