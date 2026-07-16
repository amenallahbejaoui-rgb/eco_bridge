import "./Services.css";

export default function Services() {
  return (
    <div className="services-container">
      {/* ════ HOW IT WORKS ════ */}
      <section id="how">
        <p className="stag reveal in">How It Works</p>
        <h2 className="reveal in">
          Simple. Fast.
          <em style={{ fontStyle: "italic", color: "var(--gl)" }}>Impactful.</em>
        </h2>
        <p className="ssub reveal in">
          From creating a donation to final delivery, every step is guided and
          tracked in real time.
        </p>
        <div className="steps-grid">
          <div className="scard reveal in">
            <div className="snum2">1</div>
            <span className="em">🍱</span>
            <h3>Create a Donation</h3>
            <p>
              The donor enters the food type, quantity, expiry date and pins the
              pickup location on the map.
            </p>
          </div>
          <div className="scard reveal in">
            <div className="snum2">2</div>
            <span className="em">🤝</span>
            <h3>Accept</h3>
            <p>
              A charitable organization browses the catalogue with filters and
              accepts the donation that fits their needs.
            </p>
          </div>
          <div className="scard reveal in">
            <div className="snum2">3</div>
            <span className="em">🚴</span>
            <h3>Deliver</h3>
            <p>
              A volunteer is assigned and picks up the package using the built-in
              Google Maps itinerary.
            </p>
          </div>
          <div className="scard reveal in">
            <div className="snum2">4</div>
            <span className="em">🎉</span>
            <h3>Real Impact</h3>
            <p>
              Donation delivered. All actors view history and KPIs in real time
              from their dedicated dashboard.
            </p>
          </div>
        </div>
      </section>

      {/* ════ ROLES ════ */}
      <section id="roles">
        <p className="stag reveal in">Who It's For</p>
        <h2 className="reveal in">
          4 roles,
          <em style={{ fontStyle: "italic", color: "var(--gl)" }}>one mission</em>
        </h2>
        <p className="ssub reveal in">
          Each user gets a personalized space tailored to their role in the
          solidarity chain.
        </p>
        <div className="rgrid">
          <div className="rcard reveal in">
            <div className="rico" style={{ background: "#d1fae5" }}>🏪</div>
            <h3>Donor</h3>
            <p>
              Restaurant or household. Creates food donations, tracks their status
              in real time, and can edit or cancel before acceptance.
            </p>
            <span className="rtag" style={{ background: "#d1fae5", color: "#065f46" }}>Create · Track · Edit</span>
          </div>
          <div className="rcard reveal in">
            <div className="rico" style={{ background: "#dbeafe" }}>❤️</div>
            <h3>Charitable Organization</h3>
            <p>
              Browses the available donation catalogue with filters, accepts
              donations and tracks delivery until receipt.
            </p>
            <span className="rtag" style={{ background: "#dbeafe", color: "#1e40af" }}>Browse · Accept · Track</span>
          </div>
          <div className="rcard reveal in">
            <div className="rico" style={{ background: "#fef9c3" }}>🚲</div>
            <h3>Volunteer</h3>
            <p>
              Views assigned missions, accesses itineraries and updates the pickup
              and delivery status in real time.
            </p>
            <span className="rtag" style={{ background: "#fef9c3", color: "#92400e" }}>Missions · Route · Deliver</span>
          </div>
          <div className="rcard reveal in">
            <div className="rico" style={{ background: "#fce7f3" }}>⚙️</div>
            <h3>Administrator</h3>
            <p>
              Full KPI dashboard, user management, global donation view and manual
              volunteer assignment.
            </p>
            <span className="rtag" style={{ background: "#fce7f3", color: "#831843" }}>KPIs · Manage · Assign</span>
          </div>
        </div>
      </section>
    </div>
  );
}
