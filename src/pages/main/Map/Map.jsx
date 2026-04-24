import { useMemo, useState } from "react";
import "./Map.css";

const DEFAULT_QUERY = "restaurants in Tunisia";

const searchSuggestions = [
	"restaurants in Tunisia",
	"Sfax restaurants",
	"Tunis restaurants",
	"charitable organizations in Tunisia"
];

export default function Map() {
	const [searchInput, setSearchInput] = useState(DEFAULT_QUERY);
	const [query, setQuery] = useState(DEFAULT_QUERY);

	const googleMapsEmbedUrl = useMemo(() => {
		const encodedQuery = encodeURIComponent(query.trim() || DEFAULT_QUERY);
		return `https://www.google.com/maps?q=${encodedQuery}&output=embed`;
	}, [query]);

	const handleSubmit = (event) => {
		event.preventDefault();
		setQuery(searchInput.trim() || DEFAULT_QUERY);
	};

	return (
		<main className="map-page">
			<section className="map-card">
				<p className="eyebrow">Flow map</p>
				<h1>Live collection and delivery map.</h1>
				<p>
					Use this live Google map to visualize restaurants across Tunisia, then locate nearby organizations for
					collection and delivery.
				</p>

				<div className="map-layout">
					<aside className="map-search-panel">
						<form className="map-search-form" onSubmit={handleSubmit}>
							<label className="map-search-label" htmlFor="map-search">
								Search location
							</label>
							<div className="map-search-row">
								<input
									id="map-search"
									type="search"
									value={searchInput}
									onChange={(event) => setSearchInput(event.target.value)}
									placeholder="Search charities, food banks, donation centers..."
									aria-label="Search map location"
								/>
								<button type="submit">Search</button>
							</div>
						</form>

						<div className="map-suggestions" aria-label="Search suggestions">
							{searchSuggestions.map((item) => (
								<button
									type="button"
									key={item}
									onClick={() => {
										setSearchInput(item);
										setQuery(item);
									}}
								>
									{item}
								</button>
							))}
						</div>

						<p className="map-note">
							Current map focus: <strong>{query}</strong>
						</p>
					</aside>

					<div className="map-frame" aria-label="Google Maps view">
						<iframe
							title={`Google Maps search for ${query}`}
							src={googleMapsEmbedUrl}
							loading="lazy"
							referrerPolicy="no-referrer-when-downgrade"
							allowFullScreen
						/>
					</div>
				</div>

				<ol className="map-list">
					<li>Restaurants and households submit surplus food availability.</li>
					<li>Volunteers confirm pickup and coordinate delivery routes.</li>
					<li>Food reaches charitable organizations that can distribute it quickly.</li>
				</ol>
			</section>
		</main>
	);
}
