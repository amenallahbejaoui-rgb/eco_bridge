import "./About.css";

const principles = [
	"Collect surplus food before it expires.",
	"Coordinate volunteers and charity partners.",
	"Deliver safely with measurable impact."
];

export default function About() {
	return (
		<main className="about-page">
			<section className="about-hero">
				<p className="eyebrow">About EcoBridge</p>
				<h1>Built to connect food surplus with organizations that need it.</h1>
				<p className="about-text">
					EcoBridge helps restaurants, households, volunteers, and charitable organizations work together in one
					system. The result is less waste, quicker collection, and a more reliable food rescue pipeline.
				</p>
			</section>

			<section className="about-grid">
				<article className="about-card">
					<h2>Our mission</h2>
					<p>
						Reduce food waste by making surplus food easy to report, collect, and hand over to trusted charities.
					</p>
				</article>

				<article className="about-card">
					<h2>How we work</h2>
					<ul>
						{principles.map((item) => (
							<li key={item}>{item}</li>
						))}
					</ul>
				</article>
			</section>
		</main>
	);
}
