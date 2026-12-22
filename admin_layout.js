(function () {
  const ADMIN_NAV_ITEMS = [
    { key: 'dashboard', label: 'Dashboard', href: '/admin_dashboard.html', icon: 'layout-dashboard' },
    { key: 'event', label: 'Event', href: '/admin_event.html', icon: 'calendar' },
    { key: 'produk', label: 'Produk', href: '/admin_produk.html', icon: 'boxes' },
    { key: 'katalog', label: 'Katalog', href: '/admin_katalog.html', icon: 'package' },
    { key: 'keuangan', label: 'Keuangan', href: '/admin_keuangan.html', icon: 'receipt' },
    { key: 'anggota', label: 'Anggota', href: '/admin_anggota.html', icon: 'users' },
    { key: 'role', label: 'Role', href: '/admin_role.html', icon: 'key-round', rbac: 'owner' },
    { key: 'profil_toko', label: 'Profil Toko', href: '/admin_profil_toko.html', icon: 'store' },
    { key: 'pengaturan', label: 'Pengaturan', href: '/admin_pengaturan.html', icon: 'settings' }
  ];

  function detectActiveKey() {
    const path = (location.pathname || '').toLowerCase();
    if (path.includes('admin_event')) return 'event';
    if (path.includes('admin_produk')) return 'produk';
    if (path.includes('admin_katalog')) return 'katalog';
    if (path.includes('admin_keuangan')) return 'keuangan';
    if (path.includes('admin_anggota')) return 'anggota';
    if (path.includes('admin_role')) return 'role';
    if (path.includes('admin_profil_toko')) return 'profil_toko';
    if (path.includes('admin_pengaturan')) return 'pengaturan';
    return 'dashboard';
  }

  function ensureShellStyle() {
    if (document.getElementById('adminLayoutStyle')) return;
    const style = document.createElement('style');
    style.id = 'adminLayoutStyle';
    style.textContent = `
      .admin-shell { width: 100%; margin: 18px 0 0; padding: 0 16px 48px; display: block; box-sizing: border-box; }
      @media (min-width: 1024px) {
        .admin-shell { display: grid; grid-template-columns: 255px minmax(0, 1fr); gap: 22px; align-items: start; padding: 0 28px 56px; }
      }
      .admin-sidebar { display: none; }
      @media (min-width: 1024px) {
        .admin-sidebar { display: flex; flex-direction: column; gap: 4px; background: var(--surface); border: 1px solid var(--border); border-radius: 20px; padding: 16px 12px; box-shadow: 0 10px 30px rgba(74, 50, 43, 0.06); position: sticky; top: 92px; }
      }
      .side-group { font-size: 0.68rem; font-weight: 800; letter-spacing: 0.08em; color: var(--muted); text-transform: uppercase; padding: 10px 12px 4px; }
      .side-btn { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border-radius: 12px; border: none; background: none; color: var(--muted); text-align: left; cursor: pointer; font-size: 0.88rem; font-weight: 600; text-decoration: none; }
      .side-btn-left { display: flex; align-items: center; gap: 10px; }
      .side-btn.active, .side-btn:hover { background: var(--text); color: var(--bg); }
      .admin-main { width: 100%; min-width: 0; }
      .admin-mobile-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 12px; }
      @media (min-width: 1024px) { .admin-mobile-grid { display: none; } }
      .admin-tile { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; padding: 7px 4px; border-radius: 11px; background: var(--surface); border: 1px solid var(--border); font-size: 0.66rem; font-weight: 700; color: var(--muted); text-align: center; line-height: 1.15; text-decoration: none; }
      .admin-tile.active, .admin-tile:hover { background: var(--text); color: var(--bg); border-color: var(--text); }
    `;
    document.head.appendChild(style);
  }

  function renderAdminSidebar(options = {}) {
    ensureShellStyle();
    const activeKey = options.activeKey || detectActiveKey();
    const mountId = options.mountId || 'adminSidebarMount';
    const mobileMountId = options.mobileMountId || 'adminMobileMount';

    const desktopHtml = `
      <aside class="admin-sidebar">
        <div style="display:flex;align-items:center;gap:10px;padding:6px 8px 12px;border-bottom:1px solid var(--border)">
          <span class="avatar-circle" id="admAvatar">JT</span>
          <div style="font-weight:800;font-size:0.92rem" data-store-name>Jastipin_Tan</div>
        </div>
        <div class="side-group">Kelola Admin</div>
        ${ADMIN_NAV_ITEMS.map((item) => {
          const active = item.key === activeKey ? ' active' : '';
          const rbac = item.rbac ? ` data-rbac="${item.rbac}"` : '';
          return `<a href="${item.href}" class="side-btn${active}"${rbac}><span class="side-btn-left"><i data-lucide="${item.icon}" size="16"></i>${item.label}</span></a>`;
        }).join('')}
        <button type="button" class="side-btn" onclick="logoutMember()" style="color:var(--danger);margin-top:8px">
          <span class="side-btn-left"><i data-lucide="log-out" size="16"></i>Keluar</span>
        </button>
      </aside>
    `;

    const mobileHtml = `
      <div class="admin-mobile-grid">
        ${ADMIN_NAV_ITEMS.map((item) => {
          const active = item.key === activeKey ? ' active' : '';
          const rbac = item.rbac ? ` data-rbac="${item.rbac}"` : '';
          return `<a href="${item.href}" class="admin-tile${active}"${rbac}><i data-lucide="${item.icon}" size="15"></i><span>${item.label}</span></a>`;
        }).join('')}
        <a href="/" class="admin-tile"><i data-lucide="home" size="15"></i><span>Beranda</span></a>
      </div>
    `;

    const desktopEl = document.getElementById(mountId);
    const mobileEl = document.getElementById(mobileMountId);
    if (desktopEl) desktopEl.outerHTML = desktopHtml;
    if (mobileEl) mobileEl.outerHTML = mobileHtml;

    if (window.lucide) window.lucide.createIcons();
    try {
      const member = typeof getMemberSession === 'function' ? getMemberSession() : null;
      if (member) {
        const av = document.getElementById('admAvatar');
        if (av && typeof getInitials === 'function') av.textContent = getInitials(member);
        if (window.RBAC && window.RBAC.applyRbacVisibility) {
          window.RBAC.applyRbacVisibility(member.role);
        }
      }
    } catch (_) {}
  }

  window.ADMIN_NAV_ITEMS = ADMIN_NAV_ITEMS;
  window.renderAdminSidebar = renderAdminSidebar;
})();
