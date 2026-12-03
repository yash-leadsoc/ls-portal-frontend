import { useState } from "react";
import { api } from "../../api/client";
import { useAuth } from "../../auth/AuthContext";
import { Button, Badge, Modal, Spinner, initials } from "../../components/ui";
import { useToast } from "../../components/Toast";
import HelpVideoSettings from "../../components/HelpVideoSettings";

export default function AccountPage() {
  const { user, logout, setUser } = useAuth();
  const [show, setShow] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  const [email, setEmail] = useState(user.email || "");
  const [savingEmail, setSavingEmail] = useState(false);

  const { toast, toastError } = useToast();

  const saveEmail = async () => {
    if (!email.trim()) {
      toastError("Email is required");
      return;
    }

    setSavingEmail(true);

    try {
      const res = await api.updateMyProfile({
        email: email.trim().toLowerCase(),
      });

      setUser({ ...user, ...res.user });
      setEditingEmail(false);
      toast("Email updated successfully");
    } catch (e) {
      toastError(e);
    } finally {
      setSavingEmail(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <h1>Settings</h1>
        <p>Manage your profile, security and portal menu.</p>
      </div>

      <div className="card pad-lg" style={{ maxWidth: 640 }}>
        <div className="row gap-16">
          <div
            className="avatar"
            style={{ width: 58, height: 58, fontSize: 20 }}
          >
            {initials(user.name)}
          </div>
          <div style={{ flex: 1 }}>
            <div
              style={{ fontSize: 18, fontWeight: 700, color: "var(--navy)" }}
            >
              {user.name}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                flexWrap: "wrap",
                marginTop: 4,
              }}
            >
              <span className="muted" style={{ fontSize: 13 }}>
                {user.email}
              </span>

              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEmail(user.email || "");
                  setEditingEmail(true);
                }}
              >
                ✏️ Edit email
              </Button>
            </div>
            <div style={{ marginTop: 8 }}>
              <Badge kind="info">{user.role.toUpperCase()}</Badge>{" "}
              <Badge kind="neutral">{user.employeeCode || "—"}</Badge>
            </div>
          </div>
        </div>
      </div>

      {user.role === "bu" && <ConfigurePortal user={user} setUser={setUser} />}
      {user.role === "admin" && <HelpVideoSettings />}
      <div
        className="card"
        style={{ maxWidth: 640, marginTop: 16, padding: "6px 20px" }}
      >
        <div className="list-row">
          <div style={{ flex: 1 }}>
            <div className="li-title">🔒 Password</div>
            <div className="li-sub">Change your account password</div>
          </div>
          <Button variant="ghost" onClick={() => setShow(true)}>
            Change
          </Button>
        </div>
        <div className="list-row">
          <div style={{ flex: 1 }}>
            <div className="li-title" style={{ color: "var(--danger)" }}>
              Log out
            </div>
            <div className="li-sub">End your session on this device</div>
          </div>
          <Button variant="danger" onClick={logout}>
            Log out
          </Button>
        </div>
      </div>

      {show && <PasswordModal onClose={() => setShow(false)} />}

      {editingEmail && (
        <Modal
          title="Update email address"
          onClose={() => setEditingEmail(false)}
          footer={
            <>
              <Button variant="ghost" onClick={() => setEditingEmail(false)}>
                Cancel
              </Button>

              <Button variant="cyan" onClick={saveEmail} disabled={savingEmail}>
                {savingEmail ? <Spinner sm /> : "Save email"}
              </Button>
            </>
          }
        >
          <div className="field">
            <label>New email address</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
          </div>

          <p className="muted" style={{ fontSize: 12 }}>
            This email address will be used for future account communications
            and login.
          </p>
        </Modal>
      )}
    </>
  );
}

function PasswordModal({ onClose }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const { toast, toastError } = useToast();

  const submit = async () => {
    if (next.length < 6) {
      toastError("New password must be at least 6 characters");
      return;
    }
    setBusy(true);
    try {
      await api.changePassword(current, next);
      toast("Password updated");
      onClose();
    } catch (e) {
      toastError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Change password"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="cyan" onClick={submit} disabled={busy}>
            {busy ? <Spinner sm /> : "Update"}
          </Button>
        </>
      }
    >
      <div className="field">
        <label>Current password</label>
        <input
          className="input"
          type="password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
        />
      </div>
      <div className="field">
        <label>New password (6+)</label>
        <input
          className="input"
          type="password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
        />
      </div>
    </Modal>
  );
}

const MENU_OPTIONS = [
  ["dashboard", "Dashboard"],
  ["people", "People"],
  ["cohort", "Cohort Overview"],
  ["materials", "Materials"],
  ["domains", "Domains"],
  ["community", "Community"],
  ["interviews", "Interviews"],
];

function ConfigurePortal({ user, setUser }) {
  const { toast, toastError } = useToast();
  const allKeys = MENU_OPTIONS.map(([k]) => k);
  const initial =
    user.menuConfig && user.menuConfig.length ? user.menuConfig : allKeys;
  const [selected, setSelected] = useState(initial);
  const [busy, setBusy] = useState(false);

  const toggle = (k) =>
    setSelected((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]));

  const save = async () => {
    setBusy(true);
    try {
      const res = await api.updateMyMenu(selected);
      setUser({ ...user, menuConfig: res.user.menuConfig });
      toast("Menu updated");
    } catch (e) {
      toastError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 640, marginTop: 16, padding: 20 }}>
      <div
        style={{
          fontSize: 15,
          fontWeight: 750,
          color: "var(--navy)",
          marginBottom: 4,
        }}
      >
        Configure portal
      </div>
      <div className="muted" style={{ fontSize: 12.5, marginBottom: 12 }}>
        Choose which menu items appear in your sidebar.
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
          gap: 8,
        }}
      >
        {MENU_OPTIONS.map(([k, label]) => (
          <label
            key={k}
            className="row gap-8"
            style={{
              alignItems: "center",
              padding: "8px 10px",
              border: "1px solid var(--border)",
              borderRadius: 8,
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={selected.includes(k)}
              onChange={() => toggle(k)}
            />
            <span style={{ fontSize: 13 }}>{label}</span>
          </label>
        ))}
      </div>
      <div
        className="row"
        style={{ justifyContent: "flex-end", marginTop: 12 }}
      >
        <Button variant="cyan" onClick={save} disabled={busy}>
          {busy ? <Spinner sm /> : "Save menu"}
        </Button>
      </div>
    </div>
  );
}
