import { useEffect, useState, useRef, useMemo } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import { getLocalBrowseDonations, setLocalBrowseDonations } from "../../services/donationStorage";
import "../../pages/admin/Dashboard.css";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString();
}

export default function BrowseDonations() {
  const [donations, setDonations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterQuantity, setFilterQuantity] = useState("");
  const [filterDistance, setFilterDistance] = useState("");
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState("");
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    loadDonations();
    getUserLocation();
  }, []);

  const filteredDonations = useMemo(() => {
    return donations.filter((d) => {
      const typeMatch = !filterType || d.foodType?.toLowerCase().includes(filterType.toLowerCase());
      
      let quantityMatch = true;
      if (filterQuantity) {
        const qty = parseInt(d.quantity) || 0;
        const filterQty = parseInt(filterQuantity) || 0;
        quantityMatch = qty >= filterQty;
      }
      
      let distanceMatch = true;
      if (filterDistance && userLocation && d.latitude && d.longitude) {
        const distance = calculateDistance(
          userLocation.lat, userLocation.lng,
          parseFloat(d.latitude), parseFloat(d.longitude)
        );
        distanceMatch = distance <= parseFloat(filterDistance);
      } else if (filterDistance && !userLocation) {
        distanceMatch = false;
      }
      
      return typeMatch && quantityMatch && distanceMatch;
    }).map(d => ({
      ...d,
      distance: userLocation && d.latitude && d.longitude 
        ? calculateDistance(userLocation.lat, userLocation.lng, parseFloat(d.latitude), parseFloat(d.longitude))
        : null
    }));
  }, [donations, filterType, filterQuantity, filterDistance, userLocation]);

  useEffect(() => {
    if (userLocation && mapRef.current && !mapInstanceRef.current) {
      // Initialize map
      mapInstanceRef.current = L.map(mapRef.current).setView([userLocation.lat, userLocation.lng], 12);
      
      // Add tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapInstanceRef.current);

      // Add user location marker
      const userIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: #3B82F6; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });
      
      L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup('Your Location')
        .openPopup();
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [userLocation]);

  useEffect(() => {
    if (mapInstanceRef.current && filteredDonations.length > 0) {
      // Clear existing donation markers
      mapInstanceRef.current.eachLayer((layer) => {
        if (layer instanceof L.Marker && layer.getPopup().getContent() !== 'Your Location') {
          mapInstanceRef.current.removeLayer(layer);
        }
      });

      // Add donation markers
      const donationIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: #F4A623; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.2);"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });

      filteredDonations.forEach(donation => {
        if (donation.latitude && donation.longitude) {
          const marker = L.marker(
            [parseFloat(donation.latitude), parseFloat(donation.longitude)],
            { icon: donationIcon }
          ).addTo(mapInstanceRef.current);
          
          marker.bindPopup(`
            <div style="font-family: sans-serif; min-width: 200px;">
              <strong style="color: #2c2c2a; font-size: 14px;">${donation.foodType || 'Donation'}</strong><br/>
              <span style="color: #6c757d; font-size: 12px;">${donation.quantity || '-'} items</span><br/>
              <span style="color: #3B82F6; font-size: 12px; font-weight: 600;">${donation.distance ? donation.distance.toFixed(1) + ' km away' : ''}</span><br/>
              <a href="/charity/browse/${donation.id}" style="color: #3B82F6; text-decoration: none; font-size: 12px; font-weight: 600;">View Details →</a>
            </div>
          `);
        }
      });

      // Fit bounds to show all markers
      const bounds = L.latLngBounds([userLocation.lat, userLocation.lng]);
      filteredDonations.forEach(donation => {
        if (donation.latitude && donation.longitude) {
          bounds.extend([parseFloat(donation.latitude), parseFloat(donation.longitude)]);
        }
      });
      mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [filteredDonations, userLocation]);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          setLocationError("Location access denied. Distance filter unavailable.");
          console.error("Geolocation error:", error);
        }
      );
    } else {
      setLocationError("Geolocation not supported by browser.");
    }
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const loadDonations = async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await api.get("/api/charity/pending");
      const pending = res.data?.value ?? res.data ?? [];
      setDonations(Array.isArray(pending) ? pending : []);
      setLocalBrowseDonations(Array.isArray(pending) ? pending : []);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 404 || status === 405) {
        const cached = getLocalBrowseDonations();
        setDonations(cached);
        setError("Backend is temporarily unavailable. Showing cached donations.");
      } else {
        const apiMessage = err?.response?.data?.message || err?.response?.data;
        setError(typeof apiMessage === "string" && apiMessage.trim() ? apiMessage : "Could not load available donations.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="container" style={{ background: "#f5f6f8", minHeight: "calc(100vh - 72px)" }}>
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 style={{ fontFamily: "Poppins,sans-serif", fontSize: "clamp(1.8rem,4vw,2.4rem)", fontWeight: 900, color: "#2c2c2a" }}>
            Support Your <em style={{ color: "#3B82F6", fontStyle: "normal" }}>Community</em>
          </h1>
          <p style={{ color: "#6c757d", marginTop: ".3rem", fontSize: ".9rem" }}>
            Browse available surplus food donations. Accept a contribution to manage its collection and distribution.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <Link to="/charity" className="btn-xs" style={{ textDecoration: "none", background: "#2c2c2a" }}>← Dashboard</Link>
          <button type="button" className="btn-xs" style={{ background: "#3B82F6" }} onClick={loadDonations} disabled={isLoading}>
            {isLoading ? "Loading…" : "Refresh"}
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap", alignItems: "center", flex: 1 }}>
          <div className="search-bar">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search by food type or location…"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            />
          </div>
          <input
            type="number"
            placeholder="Min quantity"
            value={filterQuantity}
            onChange={(e) => setFilterQuantity(e.target.value)}
            style={{
              padding: "0.6rem 1rem",
              borderRadius: "40px",
              border: "1px solid rgba(44,44,42,0.12)",
              outline: "none",
              minWidth: "120px",
              fontSize: "0.9rem"
            }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <input
              type="number"
              placeholder="Max distance (km)"
              value={filterDistance}
              onChange={(e) => setFilterDistance(e.target.value)}
              disabled={!userLocation}
              style={{
                padding: "0.6rem 1rem",
                borderRadius: "40px",
                border: "1px solid rgba(44,44,42,0.12)",
                outline: "none",
                minWidth: "140px",
                fontSize: "0.9rem",
                opacity: userLocation ? 1 : 0.5,
                cursor: userLocation ? "pointer" : "not-allowed"
              }}
            />
            {!userLocation && (
              <span style={{ fontSize: "0.75rem", color: "#8d9aaa", maxWidth: "150px" }}>
                {locationError || "Enable location"}
              </span>
            )}
          </div>
        </div>
        <span className="results-count">{filteredDonations.length} available</span>
      </div>

      {error && (
        <div style={{ marginBottom: "1rem", padding: "0.85rem 1.1rem", background: "#fff3cd", borderRadius: 12, fontSize: "0.9rem", color: "#856404", border: "1px solid rgba(244,166,35,0.3)", fontWeight: 600 }}>
          {error}
        </div>
      )}

      {isLoading && <p style={{ textAlign: "center", color: "#8d9aaa", padding: "2rem" }}>Loading donations…</p>}

      {/* Interactive Map */}
      {!isLoading && filteredDonations.length > 0 && (
        <div style={{ marginBottom: "1.5rem", borderRadius: 24, overflow: "hidden", border: "1px solid rgba(44,44,42,0.1)", background: "#fff" }}>
          <div style={{ padding: "1rem 1.5rem", background: "linear-gradient(135deg,#3B82F6,#2563EB)", color: "#fff", display: "flex", alignItems: "center", gap: "0.8rem" }}>
            <i className="fas fa-map-marked-alt" style={{ fontSize: "1.2rem" }}></i>
            <span style={{ fontWeight: 700, fontSize: "1rem" }}>Donation Map</span>
            <span style={{ fontSize: "0.85rem", opacity: 0.9, marginLeft: "auto" }}>{filteredDonations.length} locations</span>
          </div>
          <div style={{ height: "400px", position: "relative" }}>
            {userLocation ? (
              <div ref={mapRef} style={{ height: "100%", width: "100%" }}></div>
            ) : (
              <div style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f8f9fa", color: "#6c757d" }}>
                <i className="fas fa-map-marker-alt" style={{ fontSize: "3rem", marginBottom: "1rem", opacity: 0.5 }}></i>
                <p style={{ fontSize: "1rem", fontWeight: 600 }}>Enable location to see the map</p>
                <button
                  onClick={getUserLocation}
                  style={{ marginTop: "1rem", padding: "0.6rem 1.2rem", borderRadius: 40, background: "#3B82F6", color: "#fff", border: "none", cursor: "pointer", fontWeight: 600, fontSize: "0.9rem" }}
                >
                  Enable Location
                </button>
              </div>
            )}
          </div>
          {/* Map Legend */}
          <div style={{ padding: "1rem 1.5rem", background: "#f8f9fa", borderTop: "1px solid rgba(44,44,42,0.1)", display: "flex", gap: "1.5rem", flexWrap: "wrap", fontSize: "0.85rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#3B82F6" }}></div>
              <span style={{ color: "#6c757d" }}>Your Location</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#F4A623" }}></div>
              <span style={{ color: "#6c757d" }}>Donation Location</span>
            </div>
          </div>
        </div>
      )}

      {!isLoading && filteredDonations.length === 0 && (
        <div style={{ textAlign: "center", padding: "5rem 2rem", background: "#fff", borderRadius: 32, border: "1px dashed rgba(59,130,246,0.2)" }}>
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔍</div>
          <h3 style={{ fontFamily: "Poppins,sans-serif", fontSize: "1.3rem", marginBottom: ".5rem", color: "#2c2c2a" }}>No Donations Found</h3>
          <p style={{ color: "#8d9aaa" }}>No donations available at the moment. Check back soon!</p>
        </div>
      )}

      {/* Donation grid */}
      {!isLoading && filteredDonations.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px,1fr))", gap: "1.5rem" }}>
          {filteredDonations.map((d) => (
            <article
              key={d.id}
              className="section-card"
              style={{ borderRadius: 24, display: "flex", flexDirection: "column", gap: "1rem", transition: "all .25s ease" }}
              onMouseOver={e => e.currentTarget.style.transform = "translateY(-4px)"}
              onMouseOut={e => e.currentTarget.style.transform = "translateY(0)"}
            >
              <div style={{ height: 120, background: "linear-gradient(135deg,#f0f6ff,#deeeff)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3rem" }}>
                🍱
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <h3 style={{ fontFamily: "Poppins,sans-serif", fontSize: "1.05rem", fontWeight: 800, color: "#2c2c2a", margin: 0 }}>
                  {d.foodType || "Donation"}
                </h3>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: ".4rem" }}>
                <div style={{ fontSize: ".82rem", color: "#6c757d", display: "flex", alignItems: "center", gap: ".6rem" }}>
                  <i className="fas fa-weight-hanging" style={{ color: "#F4A623", width: 14, textAlign: "center", fontSize: ".75rem" }}></i>
                  <strong style={{ color: "#2c2c2a" }}>{d.quantity || "-"}</strong>
                </div>
                <div style={{ fontSize: ".82rem", color: "#6c757d", display: "flex", alignItems: "center", gap: ".6rem" }}>
                  <i className="fas fa-map-marker-alt" style={{ color: "#F4A623", width: 14, textAlign: "center", fontSize: ".75rem" }}></i>
                  {d.pickupLocation || "-"}
                </div>
                {d.distance !== null && (
                  <div style={{ fontSize: ".82rem", color: "#6c757d", display: "flex", alignItems: "center", gap: ".6rem" }}>
                    <i className="fas fa-route" style={{ color: "#3B82F6", width: 14, textAlign: "center", fontSize: ".75rem" }}></i>
                    <strong style={{ color: "#3B82F6" }}>{d.distance.toFixed(1)} km away</strong>
                  </div>
                )}
                <div style={{ fontSize: ".82rem", color: "#6c757d", display: "flex", alignItems: "center", gap: ".6rem" }}>
                  <i className="fas fa-calendar" style={{ color: "#F4A623", width: 14, textAlign: "center", fontSize: ".75rem" }}></i>
                  Expires: {formatDate(d.expiryDate)}
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: ".8rem", borderTop: "1px solid rgba(44,44,42,0.08)" }}>
                <Link
                  to={`/charity/browse/${d.id}`}
                  state={{ donation: d }}
                  style={{ padding: ".5rem 1rem", borderRadius: 40, background: "#f1f3f5", color: "#495057", textDecoration: "none", fontWeight: 700, fontSize: ".8rem", border: "none", cursor: "pointer" }}
                >
                  Details
                </Link>
                <Link
                  to={`/charity/browse/${d.id}`}
                  state={{ donation: d }}
                  style={{ padding: ".5rem 1.2rem", borderRadius: 40, background: "#3B82F6", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: ".8rem", border: "none", cursor: "pointer", boxShadow: "0 4px 12px rgba(59,130,246,0.25)" }}
                >
                  Accept Donation
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
