window.RBAC = {
  INTERNAL_ROLES: ['super_admin', 'owner', 'admin'],
  ROLE_LEVEL: {
    super_admin: 100,
    owner: 80,
    admin: 60,
    reseller: 30,
    member: 10
  },
  PERMISSIONS: {
    view_admin: ['super_admin', 'owner', 'admin'],
    manage_event: ['super_admin', 'owner', 'admin'],
    view_member: ['super_admin', 'owner', 'admin'],
    edit_member_role: ['super_admin', 'owner'],
    view_role: ['super_admin', 'owner'],
    manage_store: ['super_admin', 'owner']
  },
  can(role, perm) {
    if (!role) return false;
    const allowed = this.PERMISSIONS[perm] || [];
    return allowed.includes(role);
  },
  isInternal(role) {
    return this.INTERNAL_ROLES.includes(role);
  },
  applyDomPermissions(role, root = document) {
    root.querySelectorAll('[data-perm]').forEach((el) => {
      const perm = el.getAttribute('data-perm');
      el.classList.toggle('hidden', !this.can(role, perm));
    });
  }
};