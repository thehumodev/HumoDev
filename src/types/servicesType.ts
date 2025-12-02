export interface ServiceCardData {
	id: string;
	title: string;
	titleDescription?: string;
	description: string;
	hasFeaturedBadge?: boolean;
	variant?: 'default' | 'blurred';
	link?: string;
}
