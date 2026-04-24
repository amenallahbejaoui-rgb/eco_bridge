import { useState } from "react";
import { api } from "../services/api";
import { Link, useNavigate } from "react-router-dom";

const LOCAL_DONATIONS_KEY = "donor.localDonations";

function getLocalDonations() {
  try {
    const raw = localStorage.getItem(LOCAL_DONATIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalDonation(donation) {
  const current = getLocalDonations();
  const next = [donation, ...current].slice(0, 100);
  localStorage.setItem(LOCAL_DONATIONS_KEY, JSON.stringify(next));
}

export default function CreateDonation() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    foodType: "",
    quantity: "",
    expiryDate: "",
    pickupLocation: "",
    image: null,
    notes: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const payload = new FormData();
      payload.append("FoodType", form.foodType.trim());
      payload.append("Quantity", form.quantity.trim());
      payload.append("ExpiryDate", form.expiryDate);
      payload.append("PickupLocation", form.pickupLocation.trim());

      if (form.image) {
        payload.append("Image", form.image);
      }

      // Backend CreateDonationDTO does not currently include Notes.
      const response = await api.post("/Donation", payload, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      // Keep a frontend fallback list for donor history when backend /Donation/my is unavailable.
      const createdId = response?.data?.value ?? response?.data?.id ?? Date.now();
      saveLocalDonation({
        id: createdId,
        foodType: form.foodType.trim(),
        quantity: form.quantity.trim(),
        expiryDate: form.expiryDate,
        pickupLocation: form.pickupLocation.trim(),
        status: "Pending",
        createdAt: new Date().toISOString(),
        source: "local"
      });

      alert("Donation created successfully.");
      navigate("/donor");

    } catch (err) {
      console.log(err);
      alert(err.response?.data?.message || err.response?.data || "Error creating donation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main style={styles.page}>
      <section style={styles.card} aria-labelledby="create-donation-title">
        <p style={styles.kicker}>Donor space</p>
        <h1 id="create-donation-title" style={styles.title}>Create donation</h1>
        <p style={styles.subtitle}>
          Fill in food details, pickup location, and optional photo to publish a new donation request.
        </p>

        <p style={styles.helperText}>
          Need a location? <Link to="/#map" style={styles.helperLink}>Open map</Link>
        </p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label} htmlFor="donation-foodType">Food type</label>
          <input
            id="donation-foodType"
            placeholder="Rice meals, bread, fruits..."
            value={form.foodType}
            onChange={(e) => setForm({ ...form, foodType: e.target.value })}
            required
            style={styles.input}
          />

          <label style={styles.label} htmlFor="donation-quantity">Quantity</label>
          <input
            id="donation-quantity"
            placeholder="Example: 8 boxes"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            required
            style={styles.input}
          />

          <label style={styles.label} htmlFor="donation-expiryDate">Expiry date</label>
          <input
            id="donation-expiryDate"
            type="date"
            value={form.expiryDate}
            onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
            required
            style={styles.input}
          />

          <label style={styles.label} htmlFor="donation-pickupLocation">Pickup location</label>
          <input
            id="donation-pickupLocation"
            placeholder="Address or maps link"
            value={form.pickupLocation}
            onChange={(e) => setForm({ ...form, pickupLocation: e.target.value })}
            required
            style={styles.input}
          />

          <label style={styles.label} htmlFor="donation-image">Photo upload</label>
          <input
            id="donation-image"
            type="file"
            accept="image/*"
            onChange={(e) => setForm({ ...form, image: e.target.files?.[0] ?? null })}
            style={styles.fileInput}
          />
          {form.image && <p style={styles.fileName}>Selected: {form.image.name}</p>}

          <label style={styles.label} htmlFor="donation-notes">Notes</label>
          <textarea
            id="donation-notes"
            placeholder="Handling notes, timing, or packaging instructions"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            style={styles.textarea}
          />

          <button type="submit" disabled={isSubmitting} style={styles.button}>
            {isSubmitting ? "Creating..." : "Create donation"}
          </button>
        </form>
      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "calc(100vh - 88px)",
    display: "grid",
    placeItems: "center",
    padding: "24px",
    background:
      "radial-gradient(circle at top left, rgba(82, 184, 136, 0.22), transparent 36%), linear-gradient(135deg, #D8F3DC 0%, #F8FAFC 58%, #CDEFD8 100%)"
  },
  card: {
    width: "100%",
    maxWidth: "680px",
    background: "rgba(255, 255, 255, 0.96)",
    borderRadius: "24px",
    padding: "32px",
    border: "1px solid rgba(45, 106, 79, 0.14)",
    boxShadow: "0 24px 70px rgba(27, 67, 50, 0.14)"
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
    color: "#1B4332",
    fontWeight: 700
  },
  subtitle: {
    margin: 0,
    color: "#374151",
    fontSize: "15px",
    lineHeight: 1.65
  },
  helperText: {
    margin: "12px 0 0",
    fontSize: "14px",
    color: "#374151"
  },
  helperLink: {
    color: "#1B4332",
    fontWeight: 700,
    textDecoration: "none"
  },
  form: {
    display: "grid",
    gap: "12px",
    marginTop: "22px"
  },
  label: {
    fontSize: "12px",
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "#2D6A4F",
    marginTop: "6px"
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    borderRadius: "14px",
    border: "1px solid rgba(55, 65, 81, 0.2)",
    padding: "14px 16px",
    fontSize: "15px",
    color: "#111827",
    outline: "none",
    background: "#fff"
  },
  fileInput: {
    width: "100%",
    boxSizing: "border-box",
    borderRadius: "14px",
    border: "1px solid rgba(55, 65, 81, 0.2)",
    padding: "10px 12px",
    fontSize: "14px",
    color: "#111827",
    background: "#fff"
  },
  fileName: {
    margin: "2px 0 0",
    fontSize: "13px",
    color: "#2D6A4F"
  },
  textarea: {
    width: "100%",
    boxSizing: "border-box",
    minHeight: "96px",
    borderRadius: "14px",
    border: "1px solid rgba(55, 65, 81, 0.2)",
    padding: "14px 16px",
    fontSize: "15px",
    color: "#111827",
    outline: "none",
    resize: "vertical",
    fontFamily: "inherit",
    background: "#fff"
  },
  button: {
    marginTop: "8px",
    width: "100%",
    minHeight: "48px",
    border: "none",
    borderRadius: "14px",
    background: "#1B4332",
    color: "#fff",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer"
  }
};