const hexToRgb = (hex: string): [number, number, number] => {
	const h = hex.replace('#', '');
	const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
	return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
};

const rgbToHsl = (r: number, g: number, b: number): [number, number, number] => {
	const rn = r / 255;
	const gn = g / 255;
	const bn = b / 255;
	const max = Math.max(rn, gn, bn);
	const min = Math.min(rn, gn, bn);
	const l = (max + min) / 2;
	let h = 0;
	let s = 0;
	if (max !== min) {
		const d = max - min;
		s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
		switch (max) {
			case rn:
				h = (gn - bn) / d + (gn < bn ? 6 : 0);
				break;
			case gn:
				h = (bn - rn) / d + 2;
				break;
			case bn:
				h = (rn - gn) / d + 4;
				break;
		}
		h /= 6;
	}
	return [h, s, l];
};

const hslToRgb = (h: number, s: number, l: number): [number, number, number] => {
	if (s === 0) {
		const v = Math.round(l * 255);
		return [v, v, v];
	}
	const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
	const p = 2 * l - q;
	const hue2rgb = (t: number) => {
		if (t < 0) t += 1;
		if (t > 1) t -= 1;
		if (t < 1 / 6) return p + (q - p) * 6 * t;
		if (t < 1 / 2) return q;
		if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
		return p;
	};
	return [
		Math.round(hue2rgb(h + 1 / 3) * 255),
		Math.round(hue2rgb(h) * 255),
		Math.round(hue2rgb(h - 1 / 3) * 255),
	];
};

/**
 * Applies a CSS `mix-blend-mode: luminosity`-like result: keeps the backdrop's hue,
 * scales saturation by `satScale`, forces luminosity to `targetL`, and applies alpha.
 * Returns an rgba() string.
 */
export const getLuminosityTint = (hex: string, targetL = 0.165, satScale = 0.9, alpha = 0.5): string => {
	const [r, g, b] = hexToRgb(hex);
	const [h, s] = rgbToHsl(r, g, b);
	const [nr, ng, nb] = hslToRgb(h, Math.min(1, s * satScale), targetL);
	return `rgba(${nr}, ${ng}, ${nb}, ${alpha})`;
};

/**
 * Extracts the last hex color from a CSS radial/linear gradient string.
 * For radial gradients centered near the bottom of a section, this is the color that
 * appears at the top (navbar area), which is what the button should tint against.
 */
export const getGradientEdgeColor = (gradient: string): string | undefined => {
	const matches = gradient.match(/#[0-9a-fA-F]{3,6}/g);
	return matches?.[matches.length - 1];
};

/** Convenience: derive the navbar button tint directly from a gradient CSS string. */
export const getNavbarTintFromGradient = (gradient: string): string | undefined => {
	const edge = getGradientEdgeColor(gradient);
	return edge ? getLuminosityTint(edge) : undefined;
};
