import { useState } from "react";
import { api } from "../services/api";
import { saveLocalDonation } from "../services/donationStorage";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import "./CreateDonation.css";

export default function CreateDonation() {
  const navigate = useNavigate();
  const userId = useAuthStore((state) => state.userId);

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
      
      // Debug: Check what we have for user identification
      console.log("Auth state:", {
        userId,
        token: useAuthStore.getState().token,
        email: useAuthStore.getState().email
      });
      
      // Try multiple possible field names for donor/user ID
      if (userId) {
        payload.append("DonorId", userId);
        payload.append("UserId", userId);
        payload.append("donorId", userId);
        payload.append("userId", userId);
      } else {
        console.warn("No userId available in auth store");
      }

      if (form.image) {
        payload.append("Image", form.image);
      }

      const response = await api.post("/api/donation", payload, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });
      
      console.log("API Response:", response.data);

      const createdId = response?.data?.value ?? response?.data?.id ?? Date.now();
      saveLocalDonation({
        id: createdId,
        foodType: form.foodType.trim(),
        quantity: form.quantity.trim(),
        expiryDate: form.expiryDate,
        pickupLocation: form.pickupLocation.trim(),
        status: "Pending",
        createdAt: new Date().toISOString(),
        source: "api"
      });

      alert("Donation created successfully.");
      navigate("/donor");

    } catch (err) {
      console.error("Error creating donation:", err);
      console.error("Error response:", err.response);
      console.error("Error status:", err.response?.status);
      console.error("Error data:", err.response?.data);
      
      // If backend is unavailable (404/405), save locally as fallback
      if (err.response?.status === 404 || err.response?.status === 405) {
        const localId = Date.now();
        saveLocalDonation({
          id: localId,
          foodType: form.foodType.trim(),
          quantity: form.quantity.trim(),
          expiryDate: form.expiryDate,
          pickupLocation: form.pickupLocation.trim(),
          status: "Pending",
          createdAt: new Date().toISOString(),
          source: "local"
        });
        
        alert("Backend unavailable. Donation saved locally and will sync when backend is available.");
        navigate("/donor");
        return;
      }
      
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.Message || 
                          err.response?.data ||
                          err.message ||
                          "Error creating donation.";
      alert(errorMessage);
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
