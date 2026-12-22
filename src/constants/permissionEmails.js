const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

export const ACTION_PAN_PERMISSION_EMAILS = [
  "anuragg@blinkrloan.com",
  "harshit.g@creditbridgetechnologies.com", 
  "gunjan.k@creditbridgetechnologies.com",
  "kuldeep@theloanjunction.com",
  "pradeep@theloanjunction.com",
  "harish@theloanjunction.com",
  "finance@theloanjunction.com",
  "harshit.g@theloanjunction.com",
  "lokesh@theloanjunction.com",
  "monu.t@creditbridgetechnologies.com",
  "aman.kaushik@theloanjunction.com",
  "yajat.j@creditbridgetechnologies.com",
  "uvesh.a@creditbridgetechnologies.com"
];

export const GET_OTP_PERMISSION_EMAILS = [
  "gunjan.k@creditbridgetechnologies.com",
  "monu.t@creditbridgetechnologies.com",
  "yajat.j@creditbridgetechnologies.com",
  "uvesh.a@creditbridgetechnologies.com"
];

export const EDIT_SANCTION_PERMISSION_EMAILS = [
  "anuragg@blinkrloan.com",
  "harshit.g@creditbridgetechnologies.com",
  "gunjan.k@creditbridgetechnologies.com", 
  "preapproved@theloanjunction.com",
  "kuldeep@theloanjunction.com",
  "pradeep@theloanjunction.com",
  "harish@theloanjunction.com",
  "finance@theloanjunction.com",
  "harshit.g@theloanjunction.com",
  "lokesh@theloanjunction.com",
  "monu.t@creditbridgetechnologies.com",
  "aman.kaushik@theloanjunction.com",
  "yajat.j@creditbridgetechnologies.com",
  "uvesh.a@creditbridgetechnologies.com"
];

/** Frontend-only allowlist for Geofence Whitelist admin page */
export const GEOFENCE_WHITELIST_PERMISSION_EMAILS = [
  "admin@theloanjunction.com",
  "anuragg@blinkrloan.com",
  "harshit.g@creditbridgetechnologies.com",
  "gunjan.k@creditbridgetechnologies.com",
  "preapproved@theloanjunction.com",
  "kuldeep@theloanjunction.com",
  "pradeep@theloanjunction.com",
  "harish@theloanjunction.com",
  "finance@theloanjunction.com",
  "harshit.g@theloanjunction.com",
  "anuragg@blinkrloan.com",
  "lokesh@theloanjunction.com",
  "monu.t@creditbridgetechnologies.com",
  "aman.kaushik@theloanjunction.com",
  "yajat.j@creditbridgetechnologies.com",
  "uvesh.a@creditbridgetechnologies.com"
];

export const isActionPanPermissionEmail = (email) =>
  ACTION_PAN_PERMISSION_EMAILS.includes(normalizeEmail(email));

export const isGetOtpPermissionEmail = (email) =>
  GET_OTP_PERMISSION_EMAILS.includes(normalizeEmail(email));

export const isEditSanctionPermissionEmail = (email) =>
  EDIT_SANCTION_PERMISSION_EMAILS.includes(normalizeEmail(email));

export const isGeofenceWhitelistPermissionEmail = (email) =>
  GEOFENCE_WHITELIST_PERMISSION_EMAILS.includes(normalizeEmail(email));

export const EMPLOYEE_MANAGE_PERMISSION_EMAILS = [
  "yajat.j@creditbridgetechnologies.com",
  "uvesh.a@creditbridgetechnologies.com",
];

export const isEmployeeManagePermissionEmail = (email) =>
  EMPLOYEE_MANAGE_PERMISSION_EMAILS.includes(normalizeEmail(email));

export const ADD_EMPLOYEE_MANAGE_PERMISSION_EMAILS = [
  "yajat.j@creditbridgetechnologies.com",
  "uvesh.a@creditbridgetechnologies.com",
];

export const isAddEmployeeManagePermissionEmail = (email) =>
  ADD_EMPLOYEE_MANAGE_PERMISSION_EMAILS.includes(normalizeEmail(email));

const hasRole = (roles, roleName) =>
  (Array.isArray(roles) ? roles : []).some(
    (role) => String(role || "").toUpperCase() === roleName
  );

export const isHrTeamRole = (roles) => hasRole(roles, "HR-TEAM");

export const canAddEmployee = (roles, email) =>
  isHrTeamRole(roles) ||
  (hasRole(roles, "ADMIN") && isAddEmployeeManagePermissionEmail(email));

export const canManageEmployees = (roles, email) =>
  isHrTeamRole(roles) ||
  (hasRole(roles, "ADMIN") && isEmployeeManagePermissionEmail(email));

export const AUTHENTICATOR_RESET_PERMISSION_EMAILS = EMPLOYEE_MANAGE_PERMISSION_EMAILS;
export const isAuthenticatorResetPermissionEmail = isEmployeeManagePermissionEmail;
