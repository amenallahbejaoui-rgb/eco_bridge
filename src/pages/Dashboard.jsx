import Home from "./main/Home/Home";
import About from "./main/About/About";
import Services from "./main/Services/Services";
import Map from "./main/Map/Map";
import Feedback from "./main/Feedback/Feedback";
import Footer from "./main/Footer/Footer";

export default function Dashboard() {
	return (
		<main>
			<section id="home"><Home /></section>
			<section id="about"><About /></section>
			<section id="services"><Services /></section>
			<section id="map"><Map /></section>
			<section id="feedback"><Feedback /></section>
			<section id="footer"><Footer /></section>
		</main>
	);
}
