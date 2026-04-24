import "./Services.css";

const services = [
	{
		title: "Food collection",
		text: "Collect available surplus from restaurants and households before it goes to waste."
	},
	{
		title: "Volunteer coordination",
		text: "Assign volunteers to pickups and deliveries with simple route visibility."
	},
	{
		title: "Charity delivery",
		text: "Deliver food safely to charitable organizations that can distribute it quickly."
	}
];

export default function Services() {
	return (
		<main className="services-page" id="services">
			<section className="services-header">
				<p className="eyebrow">Services</p>
				<h1>Tools that move surplus food from source to charity.</h1>
				<p>
					The platform organizes every stage of the rescue flow so pickups stay efficient and donations stay useful.
				</p>
			</section>

			<section className="services-grid" aria-label="Core services">
				{services.map((service, index) => (
					<article className="service-card" key={service.title}>
						<span className="service-index">0{index + 1}</span>
						<h2>{service.title}</h2>
						<p>{service.text}</p>
					</article>
				))}
			</section>
		</main>
	);
}
