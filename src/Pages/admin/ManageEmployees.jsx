import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { UserCog, Search, X, AlertTriangle, Pencil, ArrowUp, ArrowDown, KeyRound } from "lucide-react";
import {
  changeManagedEmployeePassword,
  getAllEmployees,
  resetEmployeeAuthenticator,
  setManagedEmployeeActive,
  updateManagedEmployee,
} from "../../services/functions/admin";
import { canManageEmployees } from "../../constants/permissionEmails";

const initials = (name) => {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .map((part) => part.replace(/[^A-Za-z]/g, ""))
    .filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

const emptyForm = { f_name: "", l_name: "", email: "", mobile: "" };
const emptyPasswordForm = { newPassword: "", confirmPassword: "" };

const fieldClass =
  "w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";

const ManageEmployees = () => {
  const queryClient = useQueryClient();
  const signedInEmail = useSelector((state) => state.user.email);
  const signedInRoles = useSelector((state) => state.user.allRoles);
  const isAllowed = canManageEmployees(signedInRoles, signedInEmail);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("active");
  const [idSort, setIdSort] = useState("asc");
  const [dialog, setDialog] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [passwordForm, setPasswordForm] = useState(emptyPasswordForm);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");

  const { data: employees = [], isLoading, isError } = useQuery({
    queryKey: ["manage-employees"],
    queryFn: getAllEmployees,
    enabled: isAllowed,
  });

  const searched = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return employees;
    return employees.filter((employee) => {
      const name = String(employee.full_name || "").toLowerCase();
      const id = String(employee.id ?? "");
      const email = String(employee.email || "").toLowerCase();
      const mobile = String(employee.mobile || "").toLowerCase();
      return (
        name.includes(needle) ||
        id.includes(needle) ||
        email.includes(needle) ||
        mobile.includes(needle)
      );
    });
  }, [employees, query]);

  const statusCounts = useMemo(() => {
    let active = 0;
    let inactive = 0;
    searched.forEach((employee) => {
      if (employee.is_active === false) inactive += 1;
      else active += 1;
    });
    return { all: searched.length, active, inactive };
  }, [searched]);

  const filtered = useMemo(() => {
    const byStatus =
      status === "active"
        ? searched.filter((employee) => employee.is_active !== false)
        : status === "inactive"
          ? searched.filter((employee) => employee.is_active === false)
          : searched;
    return [...byStatus].sort((left, right) => {
      const diff = (Number(left.id) || 0) - (Number(right.id) || 0);
      return idSort === "desc" ? -diff : diff;
    });
  }, [searched, status, idSort]);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["manage-employees"] });

  const editMutation = useMutation({
    mutationFn: updateManagedEmployee,
    onSuccess: (data) => {
      setDialog(null);
      refresh();
      toast.success(data?.message || "Employee updated.");
    },
    onError: (error) => {
      setFormError(error.message || "Could not update the employee.");
    },
  });

  const statusMutation = useMutation({
    mutationFn: setManagedEmployeeActive,
    onSuccess: (data) => {
      setDialog(null);
      refresh();
      toast.success(data?.message || "Employee status updated.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not change the employee status.");
    },
  });

  const resetMutation = useMutation({
    mutationFn: resetEmployeeAuthenticator,
    onSuccess: (data) => {
      setDialog(null);
      toast.success(data?.message || "Authenticator reset.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not reset the authenticator.");
    },
  });

  const passwordMutation = useMutation({
    mutationFn: changeManagedEmployeePassword,
    onSuccess: (data) => {
      setDialog(null);
      setPasswordForm(emptyPasswordForm);
      setShowPassword(false);
      toast.success(data?.message || "Password changed.");
    },
    onError: (error) => {
      const message = error.message || "Could not change the password.";
      setFormError(message);
      toast.error(message);
    },
  });

  const isPending =
    editMutation.isPending ||
    statusMutation.isPending ||
    resetMutation.isPending ||
    passwordMutation.isPending;

  const closeDialog = () => {
    if (isPending) return;
    setDialog(null);
    setFormError("");
    setPasswordForm(emptyPasswordForm);
    setShowPassword(false);
  };

  useEffect(() => {
    if (!dialog) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") closeDialog();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dialog, isPending]);

  const openEdit = (employee) => {
    setForm({
      f_name: employee.f_name || "",
      l_name: employee.l_name || "",
      email: employee.email || "",
      mobile: employee.mobile || "",
    });
    setFormError("");
    setDialog({ type: "edit", employee });
  };

  const openPassword = (employee) => {
    setPasswordForm(emptyPasswordForm);
    setShowPassword(false);
    setFormError("");
    setDialog({ type: "password", employee });
  };

  const savePassword = (event) => {
    event.preventDefault();
    const email = String(dialog?.employee?.email || "").trim().toLowerCase();
    const newPassword = passwordForm.newPassword;
    const confirmPassword = passwordForm.confirmPassword;
    if (!email) {
      setFormError("This employee has no email, so the password cannot be changed.");
      return;
    }
    if (!newPassword || !confirmPassword) {
      setFormError("Enter the new password twice.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }
    setFormError("");
    passwordMutation.mutate({ email, newpassword: newPassword });
  };

  const saveEdit = (event) => {
    event.preventDefault();
    const f_name = form.f_name.trim();
    const l_name = form.l_name.trim();
    const email = form.email.trim().toLowerCase();
    const mobile = form.mobile.trim();
    if (!f_name) {
      setFormError("First name is required.");
      return;
    }
    if (!/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
      setFormError("Enter a valid email address.");
      return;
    }
    if (!/^[0-9]{10}$/.test(mobile)) {
      setFormError("Enter a 10-digit mobile number.");
      return;
    }
    setFormError("");
    editMutation.mutate({ id: dialog.employee.id, f_name, l_name, email, mobile });
  };

  if (!isAllowed) {
    return (
      <div className="p-6">
        <p className="text-sm text-red-600">You are not allowed to manage employees.</p>
      </div>
    );
  }

  const selected = dialog?.employee;
  const selectedName = selected?.full_name || "this employee";
  const selectedActive = selected?.is_active !== false;
  const isSelf =
    selected &&
    String(selected.email || "").trim().toLowerCase() ===
      String(signedInEmail || "").trim().toLowerCase();

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-start gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <UserCog size={18} />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-semibold text-slate-900">Manage employees</h1>
            <p className="mt-0.5 text-sm text-slate-500">
              Edit a name, email, or mobile number, change a password, turn access on or off, or reset an authenticator.
            </p>
          </div>
        </div>

        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name, id, email, or mobile"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-800 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              ) : null}
            </div>
            <div className="flex shrink-0 rounded-xl border border-slate-200 bg-white p-1">
              {[
                ["all", "All"],
                ["active", "Active"],
                ["inactive", "Inactive"],
              ].map(([value, label]) => {
                const selectedFilter = status === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setStatus(value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      selectedFilter
                        ? "bg-brand text-white"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {label}
                    <span className={selectedFilter ? "text-white/80" : "text-slate-400"}>
                      {" "}
                      {statusCounts[value]}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setIdSort((current) => (current === "asc" ? "desc" : "asc"))}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              aria-label={idSort === "asc" ? "Sort by id, lowest first" : "Sort by id, highest first"}
            >
              ID
              {idSort === "asc" ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {isLoading
              ? "Loading employees"
              : `${filtered.length} employee${filtered.length === 1 ? "" : "s"}`}
          </p>
        </div>

        {isError && (
          <p className="px-5 py-8 text-center text-sm text-red-600">Could not load employees.</p>
        )}

        {isLoading && (
          <ul className="divide-y divide-slate-100">
            {Array.from({ length: 5 }).map((_, index) => (
              <li key={index} className="flex items-center gap-3 px-5 py-4">
                <div className="h-10 w-10 animate-pulse rounded-full bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-40 animate-pulse rounded bg-slate-100" />
                  <div className="h-2.5 w-56 animate-pulse rounded bg-slate-100" />
                </div>
              </li>
            ))}
          </ul>
        )}

        {!isLoading && !isError && (
          <ul className="max-h-[min(36rem,calc(100vh-16rem))] divide-y divide-slate-100 overflow-y-auto">
            {filtered.map((employee) => {
              const name = employee.full_name || "Unnamed employee";
              const active = employee.is_active !== false;
              const ownAccount =
                String(employee.email || "").trim().toLowerCase() ===
                String(signedInEmail || "").trim().toLowerCase();
              return (
                <li
                  key={employee.id}
                  className="flex flex-col gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-semibold text-brand">
                      {initials(name)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-medium text-slate-900">{name}</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {active ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">ID {employee.id}</p>
                      <p className="truncate text-xs text-slate-500">{employee.email || "No email"}</p>
                      <p className="text-xs text-slate-500">{employee.mobile || "No mobile"}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">
                    <button
                      type="button"
                      onClick={() => openEdit(employee)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => openPassword(employee)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Change password
                    </button>
                    <button
                      type="button"
                      onClick={() => setDialog({ type: "status", employee })}
                      disabled={ownAccount && active}
                      title={ownAccount && active ? "You cannot deactivate your own account" : undefined}
                      className={`rounded-lg border bg-white px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        active
                          ? "border-amber-200 text-amber-800 hover:bg-amber-50"
                          : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      }`}
                    >
                      {active ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDialog({ type: "reset", employee })}
                      className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                    >
                      Reset authenticator
                    </button>
                  </div>
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="px-5 py-12 text-center">
                <p className="text-sm font-medium text-slate-700">No employees found</p>
                <p className="mt-1 text-sm text-slate-500">
                  {status === "active"
                    ? "No active employees match that search."
                    : status === "inactive"
                      ? "No inactive employees match that search."
                      : "Try a different name, id, email, or mobile."}
                </p>
              </li>
            )}
          </ul>
        )}
      </div>

      {dialog &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
            onClick={(event) => {
              if (event.target === event.currentTarget) closeDialog();
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="manage-employee-title"
              className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 px-5 pt-5">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    dialog.type === "edit" || dialog.type === "password"
                      ? "bg-brand/10 text-brand"
                      : dialog.type === "status" && !selectedActive
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-rose-50 text-rose-600"
                  }`}
                >
                  {dialog.type === "edit" ? (
                    <Pencil size={18} />
                  ) : dialog.type === "password" ? (
                    <KeyRound size={18} />
                  ) : (
                    <AlertTriangle size={20} />
                  )}
                </div>
                <button
                  type="button"
                  onClick={closeDialog}
                  disabled={isPending}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>

              {dialog.type === "edit" ? (
                <form onSubmit={saveEdit}>
                  <div className="px-5 pb-5 pt-3">
                    <h2 id="manage-employee-title" className="text-base font-semibold text-slate-900">
                      Edit {selectedName}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">ID {selected.id}</p>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block text-sm">
                        <span className="mb-1 block font-medium text-slate-700">First name</span>
                        <input
                          value={form.f_name}
                          onChange={(event) => setForm((current) => ({ ...current, f_name: event.target.value }))}
                          className={fieldClass}
                          autoComplete="off"
                        />
                      </label>
                      <label className="block text-sm">
                        <span className="mb-1 block font-medium text-slate-700">Last name</span>
                        <input
                          value={form.l_name}
                          onChange={(event) => setForm((current) => ({ ...current, l_name: event.target.value }))}
                          className={fieldClass}
                          autoComplete="off"
                        />
                      </label>
                    </div>
                    <label className="mt-3 block text-sm">
                      <span className="mb-1 block font-medium text-slate-700">Email</span>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                        className={fieldClass}
                        autoComplete="off"
                      />
                    </label>
                    <label className="mt-3 block text-sm">
                      <span className="mb-1 block font-medium text-slate-700">Mobile</span>
                      <input
                        inputMode="numeric"
                        value={form.mobile}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            mobile: event.target.value.replace(/\D/g, "").slice(0, 10),
                          }))
                        }
                        className={fieldClass}
                        autoComplete="off"
                      />
                    </label>
                    {formError && <p className="mt-3 text-sm text-red-600">{formError}</p>}
                  </div>
                  <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
                    <button
                      type="button"
                      onClick={closeDialog}
                      disabled={isPending}
                      className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isPending}
                      className="inline-flex min-w-[7rem] items-center justify-center rounded-lg bg-brand px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-70"
                    >
                      {editMutation.isPending ? "Saving..." : "Save"}
                    </button>
                  </div>
                </form>
              ) : dialog.type === "password" ? (
                <form onSubmit={savePassword}>
                  <div className="px-5 pb-5 pt-3">
                    <h2 id="manage-employee-title" className="text-base font-semibold text-slate-900">
                      Change password for {selectedName}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">{selected.email || "No email"}</p>
                    <label className="mt-4 block text-sm">
                      <span className="mb-1 block font-medium text-slate-700">New password</span>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={passwordForm.newPassword}
                        onChange={(event) =>
                          setPasswordForm((current) => ({ ...current, newPassword: event.target.value }))
                        }
                        className={fieldClass}
                        autoComplete="new-password"
                      />
                    </label>
                    <label className="mt-3 block text-sm">
                      <span className="mb-1 block font-medium text-slate-700">Confirm password</span>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={passwordForm.confirmPassword}
                        onChange={(event) =>
                          setPasswordForm((current) => ({ ...current, confirmPassword: event.target.value }))
                        }
                        className={fieldClass}
                        autoComplete="new-password"
                      />
                    </label>
                    <label className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                      <input
                        type="checkbox"
                        checked={showPassword}
                        onChange={(event) => setShowPassword(event.target.checked)}
                        className="size-4 accent-brand"
                      />
                      Show password
                    </label>
                    {formError && <p className="mt-3 text-sm text-red-600">{formError}</p>}
                  </div>
                  <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
                    <button
                      type="button"
                      onClick={closeDialog}
                      disabled={isPending}
                      className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isPending}
                      className="inline-flex min-w-[7rem] items-center justify-center rounded-lg bg-brand px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-70"
                    >
                      {passwordMutation.isPending ? "Saving..." : "Change password"}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="px-5 pb-5 pt-3">
                    <h2 id="manage-employee-title" className="text-base font-semibold text-slate-900">
                      {dialog.type === "reset"
                        ? `Reset authenticator for ${selectedName}?`
                        : selectedActive
                          ? `Deactivate ${selectedName}?`
                          : `Activate ${selectedName}?`}
                    </h2>
                    <p className="mt-1.5 text-sm leading-6 text-slate-500">
                      {dialog.type === "reset"
                        ? "Their Google Authenticator or Microsoft Authenticator will be removed. On the next sign-in they use their password and set it up again."
                        : selectedActive
                          ? "They will be signed out and will not be able to sign in until the account is activated again."
                          : "They will be able to sign in again."}
                    </p>
                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
                      <p className="text-sm font-medium text-slate-900">{selectedName}</p>
                      <p className="text-xs text-slate-500">ID {selected.id}</p>
                      <p className="truncate text-xs text-slate-500">{selected.email || "No email"}</p>
                      <p className="text-xs text-slate-500">{selected.mobile || "No mobile"}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
                    <button
                      type="button"
                      onClick={closeDialog}
                      disabled={isPending}
                      className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isPending || (dialog.type === "status" && selectedActive && isSelf)}
                      onClick={() => {
                        if (dialog.type === "reset") resetMutation.mutate(selected.id);
                        else statusMutation.mutate({ id: selected.id, is_active: !selectedActive });
                      }}
                      className={`inline-flex min-w-[9rem] items-center justify-center rounded-lg px-3.5 py-2 text-sm font-semibold text-white transition disabled:opacity-70 ${
                        dialog.type === "status" && !selectedActive
                          ? "bg-emerald-600 hover:bg-emerald-700"
                          : "bg-rose-600 hover:bg-rose-700"
                      }`}
                    >
                      {isPending
                        ? "Saving..."
                        : dialog.type === "reset"
                          ? "Reset authenticator"
                          : selectedActive
                            ? "Deactivate"
                            : "Activate"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default ManageEmployees;
