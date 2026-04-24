import { useMemo, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { getRoleName } from "../services/authSession";

const LOCAL_PROFILE_AVATAR_KEY = "profile.avatarUrl";
const LOCAL_PROFILE_PHONE_KEY = "profile.phone";
const LOCAL_DONATIONS_KEY = "donor.localDonations";

const readLocalDonations = () => {
  try {
    const raw = localStorage.getItem(LOCAL_DONATIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const toReadableDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
};

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function Profile() {
  const fullName = useAuthStore((s) => s.fullName);
  const email = useAuthStore((s) => s.email);
  const roleId = useAuthStore((s) => s.roleId);
  const roleName = useAuthStore((s) => s.roleName) ?? getRoleName(roleId);
  const token = useAuthStore((s) => s.token);
  const [profile, setProfile] = useState({
    fullName: fullName || "",
    email: email || "",
    phone: localStorage.getItem(LOCAL_PROFILE_PHONE_KEY) || ""
  });
  const [avatarUrl, setAvatarUrl] = useState(localStorage.getItem(LOCAL_PROFILE_AVATAR_KEY) || "");
  const [history] = useState(() =>
    readLocalDonations().map((d) => ({
      id: d.id,
      title: `Donation: ${d.foodType || "Item"}`,
      status: d.status || "Pending",
      occurredAt: d.createdAt || d.expiryDate || new Date().toISOString()
    }))
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [notice, setNotice] = useState("");

  const sortedHistory = useMemo(() => {
    return [...history]
      .sort((a, b) => new Date(b.occurredAt || b.createdAt || 0) - new Date(a.occurredAt || a.createdAt || 0))
      .slice(0, 10);
  }, [history]);

  if (!token) return <p style={{ padding: 20 }}>No active session.</p>;

  const handleSave = async (event) => {
    event.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    setNotice("");

    const nextFullName = profile.fullName.trim();
    const nextEmail = profile.email.trim();
    const nextPhone = profile.phone.trim();

    localStorage.setItem("fullName", nextFullName);
    localStorage.setItem("email", nextEmail);
    localStorage.setItem(LOCAL_PROFILE_PHONE_KEY, nextPhone);

    useAuthStore.setState({
      fullName: nextFullName,
      email: nextEmail
    });

    setNotice("Profile saved locally in this browser.");
    setIsSaving(false);
  };

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file || isUploadingAvatar) return;

    setIsUploadingAvatar(true);
    setNotice("");

    try {
      const imageDataUrl = await fileToDataUrl(file);
      setAvatarUrl(imageDataUrl);
      localStorage.setItem(LOCAL_PROFILE_AVATAR_KEY, imageDataUrl);
      setNotice("Avatar saved locally in this browser.");
    } catch {
      setNotice("Could not process avatar file.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <p style={styles.kicker}>Account</p>
        <h1 style={styles.title}>{profile.fullName || "Profile"}</h1>
        <p style={styles.text}>{profile.email || "No email available in the current session."}</p>

        <div style={styles.avatarBlock}>
          {avatarUrl ? (
            <img src={avatarUrl} alt="Profile avatar" style={styles.avatarImage} />
          ) : (
            <div style={styles.avatarPlaceholder}>No avatar</div>
          )}
          <label style={styles.uploadButton}>
            {isUploadingAvatar ? "Uploading..." : "Upload avatar"}
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              style={{ display: "none" }}
              disabled={isUploadingAvatar}
            />
          </label>
        </div>

        <form onSubmit={handleSave} style={styles.form}>
          <label style={styles.label} htmlFor="profile-fullName">Full name</label>
          <input
            id="profile-fullName"
            style={styles.input}
            value={profile.fullName}
            onChange={(e) => setProfile((prev) => ({ ...prev, fullName: e.target.value }))}
          />

          <label style={styles.label} htmlFor="profile-email">Email</label>
          <input
            id="profile-email"
            style={styles.input}
            value={profile.email}
            onChange={(e) => setProfile((prev) => ({ ...prev, email: e.target.value }))}
          />

          <label style={styles.label} htmlFor="profile-phone">Phone</label>
          <input
            id="profile-phone"
            style={styles.input}
            value={profile.phone}
            onChange={(e) => setProfile((prev) => ({ ...prev, phone: e.target.value }))}
            placeholder="Optional"
          />

          <div style={styles.inlineMeta}>
            <span><strong>Role:</strong> {roleName || roleId || "Unknown"}</span>
          </div>

          <button type="submit" style={styles.saveButton} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save profile"}
          </button>
        </form>

        {notice && <p style={styles.notice}>{notice}</p>}

        <section style={styles.historySection}>
          <h2 style={styles.historyTitle}>Action history</h2>
          {sortedHistory.length === 0 ? (
            <p style={styles.historyEmpty}>No recent activity.</p>
          ) : (
            <ul style={styles.historyList}>
              {sortedHistory.map((item, index) => (
                <li key={`${item.id ?? "history"}-${index}`} style={styles.historyItem}>
                  <div>
                    <p style={styles.historyItemTitle}>{item.title ?? item.action ?? "Activity"}</p>
                    <p style={styles.historyItemMeta}>Status: {item.status ?? "-"}</p>
                  </div>
                  <span style={styles.historyItemDate}>{toReadableDate(item.occurredAt ?? item.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "calc(100vh - 72px)",
    display: "grid",
    placeItems: "center",
    padding: "24px",
    background: "linear-gradient(135deg, #D8F3DC 0%, #F8FAFC 55%, #B7E4C7 100%)"
  },
  card: {
    width: "100%",
    maxWidth: "760px",
    background: "white",
    borderRadius: "20px",
    padding: "32px",
    boxShadow: "0 20px 60px rgba(27, 67, 50, 0.14)",
    border: "1px solid rgba(45, 106, 79, 0.12)"
  },
  kicker: {
    margin: 0,
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: "#2D6A4F"
  },
  title: {
    margin: "10px 0 12px",
    fontSize: "32px",
    lineHeight: 1.1,
    color: "#1B4332"
  },
  text: {
    margin: 0,
    color: "#374151",
    fontSize: "16px",
    lineHeight: 1.6
  },
  list: {
    display: "grid",
    gap: "16px",
    margin: "24px 0 0"
  },
  avatarBlock: {
    marginTop: "18px",
    display: "flex",
    alignItems: "center",
    gap: "14px",
    flexWrap: "wrap"
  },
  avatarImage: {
    width: "84px",
    height: "84px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "2px solid rgba(45, 106, 79, 0.25)"
  },
  avatarPlaceholder: {
    width: "84px",
    height: "84px",
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    background: "#D8F3DC",
    color: "#1B4332",
    fontSize: "12px",
    fontWeight: 700,
    textTransform: "uppercase"
  },
  uploadButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "40px",
    padding: "0 14px",
    borderRadius: "999px",
    background: "#D8F3DC",
    color: "#1B4332",
    fontWeight: 700,
    cursor: "pointer"
  },
  form: {
    marginTop: "20px",
    display: "grid",
    gap: "10px"
  },
  label: {
    margin: 0,
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "#2D6A4F"
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    borderRadius: "12px",
    border: "1px solid rgba(55, 65, 81, 0.2)",
    padding: "12px 14px",
    fontSize: "15px",
    color: "#111827"
  },
  inlineMeta: {
    marginTop: "6px",
    color: "#374151",
    fontSize: "14px"
  },
  saveButton: {
    marginTop: "6px",
    minHeight: "44px",
    border: "none",
    borderRadius: "12px",
    background: "#1B4332",
    color: "#fff",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer"
  },
  notice: {
    marginTop: "14px",
    color: "#1B4332",
    background: "#D8F3DC",
    border: "1px solid rgba(45, 106, 79, 0.2)",
    borderRadius: "10px",
    padding: "10px 12px",
    fontSize: "14px"
  },
  historySection: {
    marginTop: "22px",
    border: "1px solid rgba(45, 106, 79, 0.14)",
    borderRadius: "14px",
    padding: "14px"
  },
  historyTitle: {
    margin: 0,
    color: "#1B4332",
    fontSize: "20px"
  },
  historyEmpty: {
    margin: "10px 0 0",
    color: "#374151"
  },
  historyList: {
    listStyle: "none",
    margin: "10px 0 0",
    padding: 0,
    display: "grid",
    gap: "8px"
  },
  historyItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
    padding: "10px 12px",
    borderRadius: "10px",
    background: "#F9FAFB",
    border: "1px solid rgba(45, 106, 79, 0.08)"
  },
  historyItemTitle: {
    margin: 0,
    color: "#1B4332",
    fontSize: "14px",
    fontWeight: 700
  },
  historyItemMeta: {
    margin: "4px 0 0",
    color: "#374151",
    fontSize: "13px"
  },
  historyItemDate: {
    color: "#6B7280",
    fontSize: "12px",
    whiteSpace: "nowrap"
  },
  value: {
    margin: "6px 0 0",
    color: "#111827",
    fontSize: "16px"
  }
};