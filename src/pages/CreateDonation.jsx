import { useState } from "react";
import { api } from "../services/api";
import { Link, useNavigate } from "react-router-dom";
import "./CreateDonation.css";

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

      const response = await api.post("/Donation", payload, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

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
    <main className="cd-page">
      <div className="cd-inner">
        <header className="cd-page-header">
          <h1>Create <em>Donation</em></h1>
          <p>Fill in food details, pickup location, and optional photo to publish a new donation request.</p>
        </header>

        <section className="cd-form-card" aria-labelledby="create-donation-title">
          <form onSubmit={handleSubmit}>
            <div className="cd-form-section-title">
              <span className="cd-section-icon">🍱</span> Food Details
            </div>

            <div className="cd-form-group">
              <label className="cd-label" htmlFor="donation-foodType">
                Food Type <span className="cd-req">*</span>
              </label>
              <input
                id="donation-foodType"
                placeholder="Rice meals, bread, fruits..."
                value={form.foodType}
                onChange={(e) => setForm({ ...form, foodType: e.target.value })}
                required
                className="cd-input"
              />
            </div>

            <div className="cd-form-row">
              <div className="cd-form-group">
                <label className="cd-label" htmlFor="donation-quantity">
                  Quantity <span className="cd-req">*</span>
                </label>
                <input
                  id="donation-quantity"
                  placeholder="Example: 8 boxes"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  required
                  className="cd-input"
                />
              </div>

              <div className="cd-form-group">
                <label className="cd-label" htmlFor="donation-expiryDate">
                  Expiry Date <span className="cd-req">*</span>
                </label>
                <input
                  id="donation-expiryDate"
                  type="date"
                  value={form.expiryDate}
                  onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                  required
                  className="cd-input"
                />
              </div>
            </div>

            <div className="cd-form-section-title">
              <span className="cd-section-icon">📍</span> Logistics
            </div>

            <div className="cd-form-group">
              <label className="cd-label" htmlFor="donation-pickupLocation">
                Pickup Location <span className="cd-req">*</span>
              </label>
              <input
                id="donation-pickupLocation"
                placeholder="Address or maps link"
                value={form.pickupLocation}
                onChange={(e) => setForm({ ...form, pickupLocation: e.target.value })}
                required
                className="cd-input"
              />
              <p className="cd-helper-text">
                Need a location? <Link to="/#map" target="_blank">Open map</Link>
              </p>
            </div>

            <div className="cd-form-group">
              <label className="cd-label" htmlFor="donation-image">Photo upload</label>
              <div className="cd-photo-upload">
                <div className="cd-photo-icon">📷</div>
                <p className="cd-photo-hint">Drag & drop or <strong>browse</strong></p>
                <input
                  id="donation-image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setForm({ ...form, image: e.target.files?.[0] ?? null })}
                />
              </div>
              {form.image && <p className="cd-file-name">Selected: {form.image.name}</p>}
            </div>

            <div className="cd-form-group">
              <label className="cd-label" htmlFor="donation-notes">Notes</label>
              <textarea
                id="donation-notes"
                placeholder="Handling notes, timing, or packaging instructions"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="cd-textarea"
              />
            </div>

            <div className="cd-form-actions">
              <Link to="/donor" className="btn-cd-cancel">Cancel</Link>
              <button type="submit" disabled={isSubmitting} className="btn-cd-submit">
                {isSubmitting ? "Creating..." : "Create donation"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
