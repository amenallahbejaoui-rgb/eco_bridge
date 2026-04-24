import "./Home.css";

const impactStats = [
	{ value: "3 steps", label: "from pickup to delivery" },
	{ value: "24/7", label: "collection request support" },
	{ value: "1 mission", label: "less waste, more care" }
];

const highlightCards = [
	{
		title: "Restaurant surplus",
		text: "We collect safe, leftover food from restaurants before it becomes waste."
	},
	{
		title: "Household donations",
		text: "Families can hand over unopened surplus items for quick redistribution."
	},
	{
		title: "Charity delivery",
		text: "Our volunteers and partners deliver goods to charitable organizations fast."
	}
];

export default function Home() {
	return (
		<main className="home-page">
			<section className="hero-section">
				<div className="hero-copy">
					<p className="eyebrow">EcoBridge</p>
					<h1>Turning surplus food into support for communities.</h1>
					<p className="hero-text">
						The system collects surplus food from restaurants and households and delivers it to charitable organizations.
						Every pickup helps reduce waste and puts usable food where it is needed most.
					</p>

					<div className="hero-actions">
						<a className="primary-action" href="/register">Start a donation</a>
						<a className="secondary-action" href="#services">See how it works</a>
					</div>

					<div className="impact-row" aria-label="Impact highlights">
						{impactStats.map((item) => (
							<article className="impact-card" key={item.label}>
								<strong>{item.value}</strong>
								<span>{item.label}</span>
							</article>
						))}
					</div>
				</div>

				<aside className="hero-panel" aria-label="Program summary">
					<p className="panel-kicker">Food rescue network</p>
					<h2>Fast collection, safe handoff, visible impact.</h2>
					<ul className="panel-list">
						<li>Restaurants and households submit surplus food availability.</li>
						<li>Volunteers coordinate pickup and route planning.</li>
						<li>Charitable organizations receive the delivery on time.</li>
					</ul>
				</aside>
			</section>

			<section className="highlight-section" aria-labelledby="home-highlights-title">
				<div className="section-heading">
					<p className="eyebrow">What we do</p>
					<h2 id="home-highlights-title">One platform for collection, matching, and delivery.</h2>
				</div>

				<div className="highlight-grid">
					{highlightCards.map((card) => (
						<article className="highlight-card" key={card.title}>
							<h3>{card.title}</h3>
							<p>{card.text}</p>
						</article>
					))}
				</div>
			</section>
		</main>
	);
}
