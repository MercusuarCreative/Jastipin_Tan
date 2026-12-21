(function () {
  const ROLE_LABELS = {
    '0': 'super admin',
    '1': 'owner',
    '2': 'admin',
    '3': 'reseller',
    '4': 'member',
    'super_admin': 'super admin',
    'super admin': 'super admin',
    'owner': 'owner',
    'admin': 'admin',
    'reseller': 'reseller',
    'member': 'member'
  };

  const ADMIN_ROLES = new Set(['0', '1', '2', 'super_admin', 'super admin', 'owner', 'admin']);

  function normalizeRole(role) {
    if (role === null || role === undefined) return 'member';
    return String(role).trim().toLowerCase();
  }

  function isAdminRole(role) {
    return ADMIN_ROLES.has(normalizeRole(role));
  }

  function getRoleLabel(role) {
    const key = normalizeRole(role);
    return ROLE_LABELS[key] || (String(role || 'member').trim() || 'member');
  }

  function canManageRoles(role) {
    const r = normalizeRole(role);
    return r === '0' || r === '1' || r === 'super_admin' || r === 'super admin' || r === 'owner';
  }

  function applyRbacVisibility(role, root) {
    const scope = root || document;
    const isAdmin = isAdminRole(role);
    scope.querySelectorAll('[data-rbac="admin"]').forEach((el) => {
      el.classList.toggle('hidden', !isAdmin);
    });
    scope.querySelectorAll('[data-rbac="owner"]').forEach((el) => {
      el.classList.toggle('hidden', !canManageRoles(role));
    });
  }

  window.RBAC = {
    normalizeRole,
    isAdminRole,
    getRoleLabel,
    canManageRoles,
    applyRbacVisibility
  };
})();
