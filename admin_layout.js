(function () {
  const NAV_ITEMS = [
    { key: 'dashboard', label: 'Dashboard', href: '/admin_dashboard.html', icon: 'layout-dashboard' },
    { key: 'event', label: 'Event', href: '/admin_event.html', icon: 'calendar' },
    { key: 'produk', label: 'Produk', href: '/admin_produk.html', icon: 'boxes' },
    { key: 'katalog', label: 'Katalog', href: '/admin_katalog.html', icon: 'package' },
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
      padding: var(--admin-topbar-offset) 16px 56px;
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
    .admin-mobile-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      margin-bottom: 12px;
    }
    @media (min-width: 1024px) {
      .admin-mobile-grid {
        display: none !important;
      }
    }
    .admin-tile {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      padding: 7px 4px;
      border-radius: 11px;
      background: var(--surface, #fff);
      border: 1px solid var(--border, #e5e7eb);
      font-size: 0.66rem;
      font-weight: 700;
      color: var(--muted, #6b7280);
      text-align: center;
      line-height: 1.15;
      text-decoration: none;
    }
    .admin-tile.active,
    .admin-tile:hover {
      background: var(--text, #111827);
      color: var(--bg, #fff);
      border-color: var(--text, #111827);
    }
    .admin-main {
      width: 100%;
      min-width: 0;
    }
  `;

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

  window.renderAdminSidebar = function renderAdminSidebar(opts = {}) {
    ensureLayoutStyle();

    const activeKey = opts.activeKey || '';
    const member = typeof getMemberSession === 'function' ? getMemberSession() : null;
    const initials = member && typeof getInitials === 'function' ? getInitials(member) : 'JT';

    const sidebarMount = document.getElementById('adminSidebarMount');
    if (sidebarMount) {
      const linksHtml = NAV_ITEMS.map((item) => {
        const activeClass = item.key === activeKey ? ' active' : '';
        const rbacAttr = item.ownerOnly ? ' data-rbac="owner"' : '';
        return `<a href="${item.href}" class="side-btn${activeClass}"${rbacAttr}><span class="side-btn-left"><i data-lucide="${item.icon}" size="16"></i><span>${esc(item.label)}</span></span></a>`;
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
      const tilesHtml = NAV_ITEMS.map((item) => {
        const activeClass = item.key === activeKey ? ' active' : '';
        const rbacAttr = item.ownerOnly ? ' data-rbac="owner"' : '';
        return `<a href="${item.href}" class="admin-tile${activeClass}"${rbacAttr}><i data-lucide="${item.icon}" size="15"></i><span>${esc(item.label)}</span></a>`;
      }).join('');

      mobileMount.innerHTML = `
        <div class="admin-mobile-grid">
          ${tilesHtml}
          <a href="/" class="admin-tile"><i data-lucide="home" size="15"></i><span>Beranda</span></a>
        </div>
      `;
    }

    if (member && window.RBAC && typeof window.RBAC.applyRbacVisibility === 'function') {
      window.RBAC.applyRbacVisibility(member.role);
    }
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  };
})();
