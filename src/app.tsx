import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import styles from './app.module.scss';
import { AboutPage } from './pages/aboutPage';
import { HomePage } from './pages/homepage';
import { InitialSection } from './pages/homepage/sections';
import { ServicesPage } from './pages/servicesPage';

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
			</Routes>
		</div>
	);
}

export default App;
