import { useMemo, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { getRoleName } from "../services/authSession";
import { api } from "../services/api";
import { getUserKey } from "../services/donationStorage";
import "./Profile.css";

const LOCAL_PROFILE_AVATAR_KEY = "profile.avatarUrl";
const LOCAL_PROFILE_PHONE_KEY = "profile.phone";
const LOCAL_DONATIONS_KEY = "donor.localDonations";

const getUserSpecificKey = (baseKey) => {
  try {
    const token = localStorage.getItem("token");
    if (!token) return baseKey;
    const payload = JSON.parse(atob(token.split('.')[1]));
    const userId = payload.sub || payload.nameid || payload.userId || payload.UserId;
    return userId ? `${baseKey}.${userId}` : baseKey;
  } catch {
    return baseKey;
  }
};

const readLocalDonations = () => {
  try {
    const userKey = getUserSpecificKey(LOCAL_DONATIONS_KEY);
    const raw = localStorage.getItem(userKey);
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
    phone: localStorage.getItem(getUserSpecificKey(LOCAL_PROFILE_PHONE_KEY)) || ""
  });
  const [avatarUrl, setAvatarUrl] = useState(localStorage.getItem(getUserSpecificKey(LOCAL_PROFILE_AVATAR_KEY)) || "");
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

    try {
      // Try to update profile via API
      await api.put("/api/auth/me", {
        FullName: nextFullName,
        Email: nextEmail,
        Phone: nextPhone
      });

      // Update auth store
      useAuthStore.setState({
        fullName: nextFullName,
        email: nextEmail
      });

      setNotice("Profile updated successfully.");
    } catch (err) {
      // Fallback to local storage if API fails
      localStorage.setItem("fullName", nextFullName);
      localStorage.setItem("email", nextEmail);
      localStorage.setItem(getUserSpecificKey(LOCAL_PROFILE_PHONE_KEY), nextPhone);

      useAuthStore.setState({
        fullName: nextFullName,
        email: nextEmail
      });

      setNotice("Profile saved locally (backend unavailable).");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file || isUploadingAvatar) return;

    setIsUploadingAvatar(true);
    setNotice("");

    try {
      const imageDataUrl = await fileToDataUrl(file);
      setAvatarUrl(imageDataUrl);
      localStorage.setItem(getUserSpecificKey(LOCAL_PROFILE_AVATAR_KEY), imageDataUrl);
      setNotice("Avatar saved locally in this browser.");
    } catch {
      setNotice("Could not process avatar file.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  return (
    <main className="profile-page">
      <section className="profile-shell">
        <p className="profile-kicker">Account</p>
        <h1 className="profile-title">{profile.fullName || "Profile"}</h1>
        <p className="profile-text">{profile.email || "No email available in the current session."}</p>

        <div className="profile-avatar-block">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Profile avatar" className="profile-avatar-image" />
          ) : (
            <div className="profile-avatar-placeholder">No avatar</div>
          )}
          <label className="profile-upload-button">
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

        <form onSubmit={handleSave} className="profile-form">
          <label className="profile-label" htmlFor="profile-fullName">Full name</label>
          <input
            id="profile-fullName"
            className="profile-input"
            value={profile.fullName}
            onChange={(e) => setProfile((prev) => ({ ...prev, fullName: e.target.value }))}
          />

          <label className="profile-label" htmlFor="profile-email">Email</label>
          <input
            id="profile-email"
            className="profile-input"
            value={profile.email}
            onChange={(e) => setProfile((prev) => ({ ...prev, email: e.target.value }))}
          />

          <label className="profile-label" htmlFor="profile-phone">Phone</label>
          <input
            id="profile-phone"
            className="profile-input"
            value={profile.phone}
            onChange={(e) => setProfile((prev) => ({ ...prev, phone: e.target.value }))}
            placeholder="Optional"
          />

          <div className="profile-inline-meta">
            <span><strong>Role:</strong> {roleName || roleId || "Unknown"}</span>
          </div>

          <button type="submit" className="profile-save-button" disabled={isSaving}>
            {isSaving ? "Saving..." : "Save profile"}
          </button>
        </form>

        {notice && <p className="profile-notice">{notice}</p>}

        <section className="profile-history-section">
          <h2 className="profile-history-title">Action history</h2>
          {sortedHistory.length === 0 ? (
            <p className="profile-history-empty">No recent activity.</p>
          ) : (
            <ul className="profile-history-list">
              {sortedHistory.map((item, index) => (
                <li key={`${item.id ?? "history"}-${index}`} className="profile-history-item">
                  <div>
                    <p className="profile-history-item-title">{item.title ?? item.action ?? "Activity"}</p>
                    <p className="profile-history-item-meta">Status: {item.status ?? "-"}</p>
                  </div>
                  <span className="profile-history-item-date">{toReadableDate(item.occurredAt ?? item.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>
    </main>
  );
}