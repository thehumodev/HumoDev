import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

// Single entry point every "Let's Talk" / "Contact" CTA in the site calls.
// Centralizing this keeps the destination one edit away if it ever moves
// (route rename, modal swap, prefilled query params per source surface).
export function useOpenContact(): () => void {
	const navigate = useNavigate();
	return useCallback(() => {
		navigate('/contact');
	}, [navigate]);
}
