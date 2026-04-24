import "./Feedback.css";

export default function Feedback() {
	return (
		<main className="feedback-page">
			<section className="feedback-card">
				<p className="eyebrow">Feedback</p>
				<h1>Tell us what would make food rescue easier.</h1>
				<p>
					Share ideas from restaurants, households, volunteers, or charities so the platform can keep improving the
					pickup and delivery experience.
				</p>

				<form className="feedback-form">
					<label htmlFor="feedback-name">Name</label>
					<input id="feedback-name" type="text" placeholder="Your name" />

					<label htmlFor="feedback-message">Message</label>
					<textarea id="feedback-message" rows="5" placeholder="What should EcoBridge improve?" />

					<button type="submit">Send feedback</button>
				</form>
			</section>
		</main>
	);
}
