import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import styles from './app.module.scss';
import { AboutPage } from './pages/aboutPage';
import { ContactPage } from './pages/contactPage';
import { FounderAccordsPage } from './pages/founderAccordsPage';
import { HomePage } from './pages/homepage';
import { InitialSection } from './pages/homepage/sections';
import { ServicePage } from './pages/servicePage';
import { ServicesPage } from './pages/servicesPage';
import { TeamPage } from './pages/teamPage';

function HomeFlow() {
	const [showMainPage, setShowMainPage] = useState<boolean>(false);
	return showMainPage ? <HomePage /> : <InitialSection setShowMainPage={setShowMainPage} />;
}

function App() {
	return (
		<div className={styles.app}>
			<Routes>
				<Route path="/" element={<HomeFlow />} />
				<Route path="/about" element={<AboutPage />} />
				<Route path="/services" element={<ServicesPage />} />
				<Route path="/services/:slug" element={<ServicePage />} />
				<Route path="/team" element={<TeamPage />} />
				<Route path="/founderaccords" element={<FounderAccordsPage />} />
				<Route path="/contact" element={<ContactPage />} />
			</Routes>
		</div>
	);
}

export default App;
