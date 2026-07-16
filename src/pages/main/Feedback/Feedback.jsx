import React, { useState } from 'react';
import './Feedback.css';

export default function Feedback() {
  const [formState, setFormState] = useState({
    firstName: '',
    lastName: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormState({ ...formState, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <>
      {/* ════ REVIEWS ════ */}
      <section id="reviews">
        <p className="stag reveal">Testimonials</p>
        <h2 className="reveal">
          What our <em style={{ fontStyle: 'italic', color: 'var(--gl)' }}>users say</em>
        </h2>
        <p className="ssub reveal">
          Real stories from donors, volunteers and charities using EcoBridge every day.
        </p>

        <div className="reviews-grid">
          {/* Card 1 – Karim Mansour */}
          <div className="rv-card reveal">
            <div className="rv-stars">
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
            </div>
            <p className="rv-text">
              "EcoBridge made it incredibly easy to donate our daily leftover meals. Within minutes
              of posting, a charity accepts the donation. It feels great knowing nothing goes to
              waste."
            </p>
            <div className="rv-author">
              <div className="rv-avatar" style={{ background: '#d1fae5' }}>🏪</div>
              <div>
                <div className="rv-name">Karim Mansour</div>
                <div className="rv-role">Restaurant Owner, Cairo</div>
              </div>
            </div>
          </div>

          {/* Card 2 – Nour Ben Salah */}
          <div className="rv-card reveal">
            <div className="rv-stars">
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
            </div>
            <p className="rv-text">
              "As a volunteer, the app is a dream. The Google Maps integration makes pickups
              seamless, and updating delivery status takes two taps. I've completed 40+ missions so
              far!"
            </p>
            <div className="rv-author">
              <div className="rv-avatar" style={{ background: '#fef9c3' }}>🚲</div>
              <div>
                <div className="rv-name">Nour Ben Salah</div>
                <div className="rv-role">Volunteer, Tunis</div>
              </div>
            </div>
          </div>

          {/* Card 3 – Amira Khalil (4 stars) */}
          <div className="rv-card reveal">
            <div className="rv-stars">
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star">★</span>
              <span className="star" style={{ color: '#d1d5db' }}>★</span>
            </div>
            <p className="rv-text">
              "The real-time tracking is a game changer for our food bank. We always know exactly
              when a donation is on its way. EcoBridge has doubled the volume of food we receive
              each week."
            </p>
            <div className="rv-author">
              <div className="rv-avatar" style={{ background: '#dbeafe' }}>❤️</div>
              <div>
                <div className="rv-name">Amira Khalil</div>
                <div className="rv-role">Food Bank Coordinator, Alexandria</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════ CONTACT ════ */}
      <section id="contact">
        <div className="contact-wrap">
          {/* Info column */}
          <div className="contact-info">
            <p className="stag reveal">Get In Touch</p>
            <h2 className="reveal">
              Have a <em style={{ fontStyle: 'italic', color: 'var(--gl)' }}>question?</em>
            </h2>
            <p className="ssub reveal">
              Whether you're a potential donor, charity, or volunteer — we'd love to hear from you.
            </p>

            <div className="contact-pts">
              <div className="cpt reveal">
                <div className="cico">📧</div>
                <div className="ctx">
                  <h4>Email Us</h4>
                  <p>contact@ecobridge.org</p>
                </div>
              </div>
              <div className="cpt reveal">
                <div className="cico">🌍</div>
                <div className="ctx">
                  <h4>Our Chapters</h4>
                  <p>IEEE Beni Suef, Egypt · IEEE ENSIT, Tunisia</p>
                </div>
              </div>
              <div className="cpt reveal">
                <div className="cico">💬</div>
                <div className="ctx">
                  <h4>Response Time</h4>
                  <p>We reply within 24 hours on working days</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form column */}
          <div className="reveal">
            <form className="contact-form" onSubmit={handleSubmit}>
              <h3 className="form-title">Send a Message</h3>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="firstName">First Name</label>
                  <input
                    id="firstName"
                    type="text"
                    name="firstName"
                    placeholder="John"
                    value={formState.firstName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="lastName">Last Name</label>
                  <input
                    id="lastName"
                    type="text"
                    name="lastName"
                    placeholder="Doe"
                    value={formState.lastName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="john@example.com"
                  value={formState.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="subject">Subject</label>
                <input
                  id="subject"
                  type="text"
                  name="subject"
                  placeholder="How can we help?"
                  value={formState.subject}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  name="message"
                  placeholder="Write your message here..."
                  value={formState.message}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn-submit"
                style={submitted ? { background: 'var(--gl)' } : {}}
              >
                {submitted ? 'Message Sent ✓' : 'Submit Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
