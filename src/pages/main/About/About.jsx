import "./About.css";

export default function About() {
  return (
    <section id="about">
      <div>
        <p className="stag reveal in">About EcoBridge</p>
        <h2 className="reveal in">
          Technology in service of the <em>common good</em>
        </h2>
        <p className="about-desc reveal in">
          Between IEEE Backend Beni Suef Branch (Egypt) and IEEE CS Chapter Sight Group Tunisia. The system collects
          surplus food from restaurants and households and delivers it to charitable organizations.
        </p>
        <div className="about-pts">
          <div className="abt-pt reveal in">
            <div className="aico">🌍</div>
            <div className="atx">
              <h4>Cross-border IEEE Initiative</h4>
              <p>
                A regional collaboration between Egypt and Tunisia addressing
                global challenges through local digital action.
              </p>
            </div>
          </div>
          <div className="abt-pt reveal in">
            <div className="aico">🔒</div>
            <div className="atx">
              <h4>Security &amp; Accessibility</h4>
              <p>
                JWT authentication, input sanitization, WCAG AA compliance, full
                keyboard navigation and ARIA labels.
              </p>
            </div>
          </div>
          <div className="abt-pt reveal in">
            <div className="aico">⚡</div>
            <div className="atx">
              <h4>Performance &amp; Compatibility</h4>
              <p>
                Lighthouse &ge; 85, load time &lt; 3s on 4G, compatible with
                Chrome, Firefox, Safari and Edge 110+.
              </p>
            </div>
          </div>
          <div className="abt-pt reveal in">
            <div className="aico">📱</div>
            <div className="atx">
              <h4>Fully Responsive</h4>
              <p>
                Optimized for mobile (375px), tablet (768px) and desktop
                (1280px) &mdash; accessible everywhere, anytime.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="reveal in">
        <div className="fcard">
          <div className="fctitle">🌐 EcoBridge Value Flow</div>
          <div className="fnodes">
            <div className="fn">
              <span className="fnico">🏪</span>
              <div>
                <div className="fnlbl">Donor</div>
                <div className="fnsub">Restaurant · Household · Individual</div>
              </div>
            </div>
            <div className="fnarr">↓</div>
            <div className="fn" style={{ background: "rgba(59, 130, 246, 0.12)", borderColor: "rgba(59, 130, 246, 0.25)" }}>
              <span className="fnico">📦</span>
              <div>
                <div className="fnlbl">Food Surplus</div>
                <div className="fnsub">
                  Managed · Tracked · Traceable in real time
                </div>
              </div>
            </div>
            <div className="fnarr">↓</div>
            <div className="fn" style={{ background: "rgba(234, 179, 8, 0.1)", borderColor: "rgba(234, 179, 8, 0.25)" }}>
              <span className="fnico">🚴</span>
              <div>
                <div className="fnlbl">Volunteer</div>
                <div className="fnsub">Geolocated pickup &amp; delivery</div>
              </div>
            </div>
            <div className="fnarr">↓</div>
            <div className="fn" style={{ background: "rgba(34, 197, 94, 0.1)", borderColor: "rgba(34, 197, 94, 0.25)" }}>
              <span className="fnico">❤️</span>
              <div>
                <div className="fnlbl">Charitable Organization</div>
                <div className="fnsub">Beneficiaries fed · Measurable impact</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
