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

  function esc(v) {
    return String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  window.renderAdminSidebar = function renderAdminSidebar(opts = {}) {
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
