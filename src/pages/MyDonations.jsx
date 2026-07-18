import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getLocalDonations } from "../services/donationStorage";
import "./MyDonations.css";

export default function MyDonations() {
  const [donations, setDonations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);

  useEffect(() => {
    setIsLoading(true);
    const localDonations = getLocalDonations();
    setDonations(localDonations);
    if (localDonations.length === 0) {
      setError("No donations yet. Create your first donation to get started.");
    }
    setIsLoading(false);
  }, []);

  const getStatusClass = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "pending") return "status-pending";
    if (s === "accepted") return "status-accepted";
    if (s === "assigned") return "status-assigned";
    if (s === "picked up" || s === "pickedup") return "status-picked-up";
    if (s === "delivered") return "status-delivered";
    if (s === "cancelled") return "status-cancelled";
    return "status-pending";
  };

  const filteredDonations = donations.filter((d) => {
    const typeMatch = !filterType || d.foodType?.toLowerCase().includes(filterType.toLowerCase());
    const statusMatch =
      filterStatus === "all" || String(d.status).toLowerCase() === filterStatus.toLowerCase();
    
    let dateMatch = true;
    if (filterStartDate || filterEndDate) {
      const donationDate = new Date(d.createdAt || d.expiryDate);
      if (filterStartDate && donationDate < new Date(filterStartDate)) {
        dateMatch = false;
      }
      if (filterEndDate && donationDate > new Date(filterEndDate)) {
        dateMatch = false;
      }
    }
    
    return typeMatch && statusMatch && dateMatch;
  });

  const paginatedDonations = filteredDonations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredDonations.length / itemsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFilterStatus = (status) => {
    setFilterStatus(status);
    setCurrentPage(1);
  };

  return (
    <main className="md-page">
      <div className="md-inner">
        <header className="md-page-header">
          <h1>My <em>Donations</em></h1>
          <p>Review your donation requests, track their latest status, and manage contributions.</p>
        </header>

        <div className="md-toolbar">
          <div className="md-toolbar-right" style={{ gap: "10px", width: "100%", justifyContent: "space-between" }}>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", flex: 1 }}>
              <input
                type="text"
                placeholder="Search food type..."
                value={filterType}
                onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }}
                style={{
                  padding: "0.6rem 1rem",
                  borderRadius: "40px",
                  border: "1px solid rgba(44,44,42,0.12)",
                  outline: "none",
                  minWidth: "200px"
                }}
              />
              <select
                value={filterStatus}
                onChange={(e) => handleFilterStatus(e.target.value)}
                style={{
                  padding: "0.6rem 1rem",
                  borderRadius: "40px",
                  border: "1px solid rgba(44,44,42,0.12)",
                  outline: "none",
                  fontWeight: 600,
                  color: "#6c757d",
                  cursor: "pointer"
                }}
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="assigned">Assigned</option>
                <option value="picked up">Picked Up</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <input
                type="date"
                value={filterStartDate}
                onChange={(e) => { setFilterStartDate(e.target.value); setCurrentPage(1); }}
                style={{
                  padding: "0.6rem 1rem",
                  borderRadius: "40px",
                  border: "1px solid rgba(44,44,42,0.12)",
                  outline: "none",
                  fontSize: "0.9rem"
                }}
                title="From date"
              />
              <input
                type="date"
                value={filterEndDate}
                onChange={(e) => { setFilterEndDate(e.target.value); setCurrentPage(1); }}
                style={{
                  padding: "0.6rem 1rem",
                  borderRadius: "40px",
                  border: "1px solid rgba(44,44,42,0.12)",
                  outline: "none",
                  fontSize: "0.9rem"
                }}
                title="To date"
              />
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <Link to="/donor" className="btn-md-secondary">Back to Dashboard</Link>
              <Link to="/donor/create" className="btn-md-primary">+ New Donation</Link>
            </div>
          </div>
        </div>

        {isLoading && <p className="md-info">Loading donations...</p>}
        {!isLoading && error && donations.length === 0 && <p className="md-info-banner">{error}</p>}

        {!isLoading && donations.length > 0 && (
          <>
            <div className="md-results-count">{filteredDonations.length} donations found</div>
            <div className="md-donation-grid">
              {paginatedDonations.map((d) => (
                <article className="donor-card" key={d.id}>
                  <div className="donor-card-top">
                    <span className="card-id">{d.id}</span>
                    <span className={`card-badge ${getStatusClass(d.status)}`}>{d.status}</span>
                  </div>
                  <h3>{d.foodType}</h3>
                  <div className="donor-meta">
                    <span><i className="fas fa-weight-hanging"></i> <strong>Qty:</strong> {d.quantity}</span>
                    <span><i className="fas fa-map-marker-alt"></i> {d.pickupLocation || d.address || "-"}</span>
                    <span><i className="fas fa-calendar"></i> Posted: {new Date(d.createdAt || d.expiryDate).toLocaleDateString()}</span>
                  </div>
                  <div className="donor-card-footer">
                    <Link to={`/donor/donations/${d.id}`} state={{ donation: d }} className="btn-sm">
                      Track Status
                    </Link>
                  </div>
                </article>
              ))}
            </div>
            
            {totalPages > 1 && (
              <div className="pagination-controls" style={{ display: "flex", justifyContent: "center", gap: "0.5rem", marginTop: "2rem", alignItems: "center" }}>
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  style={{
                    padding: "0.5rem 1rem",
                    borderRadius: "40px",
                    border: "1px solid rgba(44,44,42,0.12)",
                    background: currentPage === 1 ? "#f5f5f5" : "#fff",
                    cursor: currentPage === 1 ? "not-allowed" : "pointer",
                    fontSize: "0.9rem",
                    fontWeight: 600
                  }}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    style={{
                      padding: "0.5rem 1rem",
                      borderRadius: "40px",
                      border: currentPage === page ? "none" : "1px solid rgba(44,44,42,0.12)",
                      background: currentPage === page ? "#3B82F6" : "#fff",
                      color: currentPage === page ? "#fff" : "#2c2c2a",
                      cursor: "pointer",
                      fontSize: "0.9rem",
                      fontWeight: 600,
                      minWidth: "40px"
                    }}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: "0.5rem 1rem",
                    borderRadius: "40px",
                    border: "1px solid rgba(44,44,42,0.12)",
                    background: currentPage === totalPages ? "#f5f5f5" : "#fff",
                    cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                    fontSize: "0.9rem",
                    fontWeight: 600
                  }}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
