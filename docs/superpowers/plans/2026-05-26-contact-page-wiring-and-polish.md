# Contact Page Wiring & Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire every "Let's Talk" / "Contact" CTA on the site to a polished `/contact` route, finalize the multi-step contact form UI, and lock the data contract that the backend will receive later.

**Architecture:** The existing [src/pages/contactPage/contactPage.tsx](src/pages/contactPage/contactPage.tsx) already implements a 6-step form (name → email → company → project type → engagement → message) with Framer Motion transitions, progress dots, and a success summary. We will: (1) register a `/contact` route, (2) introduce one shared `useOpenContact()` hook that all CTAs call so the entry point stays DRY, (3) wire the three current CTA surfaces (Navbar, Homepage ContactSection, Footer), (4) extract the form's submit handler + payload type into a separate `contactSubmit.ts` module so the backend integration later is a one-file swap, and (5) polish the existing page for accessibility, focus management, error/loading states, and responsive correctness.

**Tech Stack:** React 18, TypeScript, react-router-dom v6, Framer Motion, SCSS modules. Existing variables in [src/styles/variables.scss](src/styles/variables.scss).

**Out of scope:** Actual backend integration (API endpoint, email send, persistence). The submit handler will accept the payload and `console.info` it for now; replacing the inside of `submitContactForm` with a real `fetch()` is the future backend task.

---

## File Structure

**Create:**
- `src/pages/contactPage/contactSubmit.ts` — exports `ContactPayload` type, `submitContactForm()` async stub, `ContactSubmitError`. Single seam to swap when backend lands.
- `src/hooks/useOpenContact.ts` — returns `() => void`. Used by every CTA in the site to navigate to `/contact`. Centralizes the destination so a future change (route rename, modal swap) is one edit.
- `src/hooks/index.ts` — barrel export.

**Modify:**
- `src/app.tsx` — add `/contact` route.
- `src/pages/contactPage/contactPage.tsx` — extract submit logic to `contactSubmit.ts`; add loading/error UI states; fix `summary` memo to use a stable label map (currently re-runs `STEPS.find()` twice for each row); add focus management for choice steps; set `document.title`.
- `src/pages/contactPage/contactPage.module.scss` — add styles for `.submitting`, `.submitError`.
- `src/common/navbar/navbar.tsx` — make `Let's Talk` button (desktop + drawer) call `useOpenContact()`.
- `src/pages/homepage/sections/contactSection/contactSection.tsx` — make `Let's Talk` button call `useOpenContact()`.
- `src/components/footer/footer.tsx` — make the `Contact` link call `useOpenContact()` and update the `Community` column accordingly (use a `<button>` or `onClick` on `<a>`; `href` stays `/contact` for accessibility / right-click-open-in-new-tab).

---

## Task 1: Add `/contact` route

**Files:**
- Modify: `src/app.tsx`

- [ ] **Step 1: Read the current routes**

Run: open [src/app.tsx](src/app.tsx) and confirm the existing route block matches what's below.

Expected current content (lines 17–29):

```tsx
function App() {
	return (
		<div className={styles.app}>
			<Routes>
				<Route path="/" element={<HomeFlow />} />
				<Route path="/about" element={<AboutPage />} />
				<Route path="/services" element={<ServicesPage />} />
				<Route path="/services/:slug" element={<ServicePage />} />
				<Route path="/team" element={<TeamPage />} />
			</Routes>
		</div>
	);
}
```

- [ ] **Step 2: Add the `/contact` route**

`ContactPage` is already imported on line 5 — just register the route.

Edit `src/app.tsx`:

```tsx
function App() {
	return (
		<div className={styles.app}>
			<Routes>
				<Route path="/" element={<HomeFlow />} />
				<Route path="/about" element={<AboutPage />} />
				<Route path="/services" element={<ServicesPage />} />
				<Route path="/services/:slug" element={<ServicePage />} />
				<Route path="/team" element={<TeamPage />} />
				<Route path="/contact" element={<ContactPage />} />
			</Routes>
		</div>
	);
}
```

- [ ] **Step 3: Verify the route renders**

Run: `npm run dev` then visit `http://localhost:3000/contact` in a browser. (Vite is configured to use port 3000 in [vite.config.ts](vite.config.ts).)
Expected: The "We're listening." card renders with the multi-step form showing step 1 (Name). No console errors. Navbar appears at top.

- [ ] **Step 4: Commit**

```bash
git add src/app.tsx
git commit -m "feat(routing): register /contact route"
```

---

## Task 2: Extract submit logic to `contactSubmit.ts`

This is the single seam the backend will plug into later. Keeping it in its own module means the page component doesn't need to know about fetch / errors / payload shape.

**Files:**
- Create: `src/pages/contactPage/contactSubmit.ts`

- [ ] **Step 1: Create the module**

Create `src/pages/contactPage/contactSubmit.ts`:

```ts
// Single source of truth for the contact form's data contract and submission.
// When the backend lands, replace the body of `submitContactForm` with a real
// `fetch()` call — the page component does not need to change.

export type ContactProjectType =
	| 'web-dev'
	| 'branding'
	| 'product-design'
	| 'maas'
	| 'other';

export type ContactEngagement = 'full-equity' | 'hybrid' | 'retainer';

export interface ContactPayload {
	name: string;
	email: string;
	company: string; // empty string when not provided
	projectType: ContactProjectType;
	engagement: ContactEngagement;
	message: string;
	// Captured at submit time so we can correlate with analytics / replay sessions.
	submittedAt: string; // ISO timestamp
	source: string; // e.g. window.location.pathname when the form was opened from
}

export class ContactSubmitError extends Error {
	constructor(message: string, readonly cause?: unknown) {
		super(message);
		this.name = 'ContactSubmitError';
	}
}

// Stub implementation. Resolves successfully after a short delay so the
// loading state in the UI is observable during dev. Replace the body when
// the backend exists; the signature and error shape are the contract the
// page component relies on.
export async function submitContactForm(payload: ContactPayload): Promise<void> {
	// eslint-disable-next-line no-console
	console.info('[contact] submit payload', payload);

	await new Promise((resolve) => setTimeout(resolve, 600));

	// When wiring the real backend, throw `new ContactSubmitError(...)` on
	// failure so the form can show its error UI. Example:
	//
	//   const res = await fetch('/api/contact', { method: 'POST', body: ... });
	//   if (!res.ok) throw new ContactSubmitError('Server rejected the form');
}
```

- [ ] **Step 2: Verify it type-checks**

Run: `npm run build` (or `tsc --noEmit` if available).
Expected: No new TypeScript errors. (Existing pre-task errors, if any, are fine — just make sure we didn't add new ones.)

- [ ] **Step 3: Commit**

```bash
git add src/pages/contactPage/contactSubmit.ts
git commit -m "feat(contact): extract submit handler and payload type"
```

---

## Task 3: Wire the contactPage component to `submitContactForm`

Replace the inline `setSubmitted(true)` with a real call to `submitContactForm`. Add `submitting` and `submitError` state. Disable the next button and show a loading affordance while in flight.

**Files:**
- Modify: `src/pages/contactPage/contactPage.tsx`

- [ ] **Step 1: Add the import**

Edit `src/pages/contactPage/contactPage.tsx`. At the top of the file, after the existing imports:

```tsx
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from '@/common';
import { Footer } from '@/components';
import classes from './contactPage.module.scss';
import {
	submitContactForm,
	ContactSubmitError,
	type ContactPayload,
	type ContactProjectType,
	type ContactEngagement,
} from './contactSubmit';
```

- [ ] **Step 2: Add submitting / error state**

Inside `ContactPage()`, alongside the existing `useState` calls (currently around lines 131–140), add:

```tsx
const [submitting, setSubmitting] = useState(false);
const [submitError, setSubmitError] = useState<string | null>(null);
```

- [ ] **Step 3: Replace `handleNext`'s submit branch**

Find the existing `handleNext` (around lines 151–162) and replace its body. New version:

```tsx
const handleNext = async () => {
	if (!canAdvance || submitting) return;
	if (!isLastStep) {
		setStepIndex((i) => i + 1);
		return;
	}

	setSubmitting(true);
	setSubmitError(null);
	try {
		const payload: ContactPayload = {
			name: formData.name.trim(),
			email: formData.email.trim(),
			company: formData.company.trim(),
			projectType: formData.projectType as ContactProjectType,
			engagement: formData.engagement as ContactEngagement,
			message: formData.message.trim(),
			submittedAt: new Date().toISOString(),
			source: typeof window !== 'undefined' ? window.location.pathname : '/contact',
		};
		await submitContactForm(payload);
		setSubmitted(true);
	} catch (err) {
		const message =
			err instanceof ContactSubmitError
				? err.message
				: "Something went wrong on our end — try again in a moment.";
		setSubmitError(message);
	} finally {
		setSubmitting(false);
	}
};
```

- [ ] **Step 4: Reset error/submitting in `handleRestart`**

Find the existing `handleRestart` (around lines 169–173) and update it so the success → restart flow also clears transient state:

```tsx
const handleRestart = () => {
	setFormData({ name: '', email: '', company: '', projectType: '', engagement: '', message: '' });
	setStepIndex(0);
	setSubmitted(false);
	setSubmitError(null);
	setSubmitting(false);
};
```

- [ ] **Step 5: Update the Next button + add error display**

Find the `.actions` block (around lines 408–425) and replace it. The Next button shows a label that reflects state, and the error message renders just above the actions row when present:

```tsx
{submitError && (
	<p className={classes.errorText} role="alert">
		{submitError}
	</p>
)}

<div className={classes.actions}>
	<button
		type="button"
		className={classes.backBtn}
		onClick={handleBack}
		disabled={stepIndex === 0 || submitting}
	>
		← Back
	</button>
	<button
		type="button"
		className={classes.nextBtn}
		onClick={handleNext}
		disabled={!canAdvance || submitting}
		aria-busy={submitting}
	>
		{submitting ? 'Sending…' : isLastStep ? 'Send →' : 'Next →'}
	</button>
</div>
```

- [ ] **Step 6: Verify dev flow**

Run: `npm run dev`, open `/contact`, walk through all 6 steps, click Send.
Expected:
- Each step advances on Enter (Ctrl+Enter on textarea).
- Final click shows "Sending…" for ~600ms, then the success summary appears with all 6 values listed correctly.
- Browser devtools console shows `[contact] submit payload { ... }` with the full object.
- "Send another →" resets to step 1 with empty fields.

- [ ] **Step 7: Commit**

```bash
git add src/pages/contactPage/contactPage.tsx
git commit -m "feat(contact): wire form to submitContactForm with loading + error states"
```

---

## Task 4: Fix the `summary` memo & label maps

The current `summary` `useMemo` (lines 186–211) calls `STEPS.find()` twice per row and casts inside the expression. Pull the option lookup into module-level maps so the success view stays cheap and readable.

**Files:**
- Modify: `src/pages/contactPage/contactPage.tsx`

- [ ] **Step 1: Add lookup maps at module scope**

In `src/pages/contactPage/contactPage.tsx`, immediately after the `STEPS` const definition and `TOTAL_STEPS`/`EMAIL_RE` lines (around line 115), add:

```tsx
// Pre-built label lookups for the success summary — keep the render path
// cheap and avoid re-traversing STEPS for every row.
const PROJECT_TYPE_LABELS: Record<string, string> = Object.fromEntries(
	(STEPS.find((s) => s.key === 'projectType') as ChoiceStep).options.map((o) => [o.value, o.label]),
);

const ENGAGEMENT_LABELS: Record<string, string> = Object.fromEntries(
	(STEPS.find((s) => s.key === 'engagement') as ChoiceStep).options.map((o) => [o.value, o.label]),
);
```

- [ ] **Step 2: Replace the `summary` memo**

Find the `summary` memo (around lines 186–211) and replace it:

```tsx
const summary = useMemo(
	() => [
		{ key: 'Name', value: formData.name },
		{ key: 'Email', value: formData.email },
		{ key: 'Company', value: formData.company || '—' },
		{ key: 'Project type', value: PROJECT_TYPE_LABELS[formData.projectType] ?? formData.projectType },
		{ key: 'Engagement', value: ENGAGEMENT_LABELS[formData.engagement] ?? formData.engagement },
		{ key: 'Project details', value: formData.message },
	],
	[formData],
);
```

- [ ] **Step 3: Verify success view still shows correct labels**

Run: `npm run dev`, walk the form picking `Branding & Strategy` + `Hybrid`, submit.
Expected: Summary shows `Project type: Branding & Strategy` and `Engagement: Hybrid` (the human labels, not the values `branding` / `hybrid`).

- [ ] **Step 4: Commit**

```bash
git add src/pages/contactPage/contactPage.tsx
git commit -m "refactor(contact): hoist option label maps out of summary memo"
```

---

## Task 5: Polish — page title, focus on choice steps, scroll restore

Three small fixes:
1. Set `document.title` to "Contact — HUMO" while the page is mounted (other pages don't do this either, but for /contact specifically we want a focused tab title for bookmarks).
2. When a step is a `choice` (project type / engagement), there's no `autoFocus` target — focus the first option button so keyboard users can navigate immediately.
3. Existing `useEffect(() => window.scrollTo(0, 0), [])` only fires on mount; if the user navigates back to /contact from the same SPA session and a previous form state was kept, ensure the form scrolls to top.

**Files:**
- Modify: `src/pages/contactPage/contactPage.tsx`

- [ ] **Step 1: Set the document title**

Inside `ContactPage()`, replace the existing scroll-to-top effect (lines 127–129) with:

```tsx
useEffect(() => {
	window.scrollTo(0, 0);
	const previousTitle = document.title;
	document.title = 'Contact — HUMO';
	return () => {
		document.title = previousTitle;
	};
}, []);
```

- [ ] **Step 2: Add a ref + focus the first choice option when a choice step mounts**

At the top of the component, alongside the existing state, add:

```tsx
const firstChoiceRef = useRef<HTMLButtonElement | null>(null);
```

Also add `useRef` to the existing react import:

```tsx
import { useEffect, useMemo, useRef, useState } from 'react';
```

Below the existing state declarations, add the focus effect:

```tsx
// Choice steps don't get autoFocus from an input element — pull focus to the
// first option so keyboard users can navigate without clicking first.
useEffect(() => {
	if (step.kind === 'choice') {
		firstChoiceRef.current?.focus();
	}
}, [stepIndex, step.kind]);
```

- [ ] **Step 3: Attach the ref to the first option button**

In the `step.kind === 'choice'` block (around lines 368–406), update the option button to attach the ref to index 0:

```tsx
{step.options.map((option, idx) => {
	const selected = currentValue === option.value;
	return (
		<button
			type="button"
			key={option.value}
			ref={idx === 0 ? firstChoiceRef : undefined}
			className={`${classes.choice} ${
				selected ? classes.choiceSelected : ''
			}`}
			onClick={() => updateField(step.key, option.value)}
			role="radio"
			aria-checked={selected}
		>
			<span
				className={`${classes.choiceRadio} ${
					selected ? classes.choiceRadioFilled : ''
				}`}
			/>
			<span>
				<span className={classes.choiceLabel}>{option.label}</span>
				{option.description && (
					<>
						<br />
						<span className={classes.helperText}>
							{option.description}
						</span>
					</>
				)}
			</span>
		</button>
	);
})}
```

- [ ] **Step 4: Verify**

Run: `npm run dev`, open `/contact` in a fresh tab. Walk to step 4 (project type) using only the keyboard (Enter on each step).
Expected:
- Browser tab title reads "Contact — HUMO".
- When project type step appears, the first option ("Web / Product Development") has a visible focus ring without needing to click first.
- Arrow keys or Tab can move between options (Tab is fine — we don't need to implement roving tabindex here).

- [ ] **Step 5: Commit**

```bash
git add src/pages/contactPage/contactPage.tsx
git commit -m "feat(contact): focus first choice option and set page title"
```

---

## Task 6: Create `useOpenContact` hook

A single hook every CTA in the codebase imports. If we ever swap the route to a modal, change `/contact` to `/talk`, or add analytics on every "open contact" event, it's a one-file edit.

**Files:**
- Create: `src/hooks/useOpenContact.ts`
- Create: `src/hooks/index.ts`

- [ ] **Step 1: Confirm `src/hooks` does not already exist**

Run: `ls src/hooks` (or check in editor).
Expected: directory does not exist yet. Create it with the file below.

- [ ] **Step 2: Create the hook**

Create `src/hooks/useOpenContact.ts`:

```ts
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
```

- [ ] **Step 3: Create the barrel**

Create `src/hooks/index.ts`:

```ts
export { useOpenContact } from './useOpenContact';
```

- [ ] **Step 4: Verify it type-checks**

Run: `npm run build` or `tsc --noEmit`.
Expected: No new errors.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useOpenContact.ts src/hooks/index.ts
git commit -m "feat(hooks): add useOpenContact for shared contact-CTA navigation"
```

---

## Task 7: Wire Navbar's "Let's Talk" button

The desktop `Button` in the right cluster needs to fire `useOpenContact()`. We don't add CTAs in the mobile drawer right now (it doesn't have one), but if the drawer later grows a "Let's Talk" entry it'll use the same hook.

**Files:**
- Modify: `src/common/navbar/navbar.tsx`

- [ ] **Step 1: Add the import**

In `src/common/navbar/navbar.tsx`, add to the existing imports near the top:

```tsx
import { useOpenContact } from '@/hooks';
```

- [ ] **Step 2: Use the hook inside the component**

Inside `Navbar(...)`, after the existing `const navigate = useNavigate();` line (line 53):

```tsx
const navigate = useNavigate();
const openContact = useOpenContact();
```

- [ ] **Step 3: Wire the button's `onClick`**

Find the Button on line 150 and add `onClick`:

```tsx
<Button size="md" className={classes.button} variant="pop-up" onClick={openContact}>
	Let's Talk
</Button>
```

- [ ] **Step 4: Verify**

Run: `npm run dev`, load any page (home, /about, /services, /team), click `Let's Talk` in the navbar.
Expected: URL changes to `/contact` and the contact card renders. Hitting browser Back returns to the previous page intact.

- [ ] **Step 5: Commit**

```bash
git add src/common/navbar/navbar.tsx
git commit -m "feat(navbar): wire Let's Talk button to /contact"
```

---

## Task 8: Wire HomePage ContactSection's "Let's Talk" button

This is the homepage's final-section CTA. Same pattern.

**Files:**
- Modify: `src/pages/homepage/sections/contactSection/contactSection.tsx`

- [ ] **Step 1: Add the import**

Top of `src/pages/homepage/sections/contactSection/contactSection.tsx`:

```tsx
import { useOpenContact } from '@/hooks';
```

- [ ] **Step 2: Call the hook**

Inside `ContactSection(...)`, after the existing `useState` for `buttonSize` (lines 17–24), add:

```tsx
const openContact = useOpenContact();
```

- [ ] **Step 3: Wire the button**

Find the Button on line 100 and add `onClick`:

```tsx
<Button size={buttonSize} variant="pop-up" className={classes.ctaButton} onClick={openContact}>
	Let's Talk
</Button>
```

- [ ] **Step 4: Verify**

Run: `npm run dev`, scroll the homepage all the way to the Contact section (or navigate there directly via the section index), click `Let's Talk`.
Expected: URL changes to `/contact`, contact card renders. The homepage scroll-locking does not block the navigation — verify by hitting Back and confirming the homepage returns to a usable state (you may need to scroll the homepage back into its frame, which is acceptable for this iteration).

- [ ] **Step 5: Commit**

```bash
git add src/pages/homepage/sections/contactSection/contactSection.tsx
git commit -m "feat(homepage): wire ContactSection Let's Talk button to /contact"
```

---

## Task 9: Wire Footer's "Contact" link

The Community column currently lists `Contact` with `href: '#'`. Switch that single entry to a proper navigable link to `/contact`. Keep all other footer links unchanged (they're still placeholders).

**Files:**
- Modify: `src/components/footer/footer.tsx`

- [ ] **Step 1: Read the current footer**

Open `src/components/footer/footer.tsx`. The `Community` column (lines 40–51) currently looks like:

```tsx
{
	title: 'Community',
	links: [
		{ label: 'FounderAccords', href: '#' },
		{ label: 'Contact', href: '#' },
		{ label: 'LinkedIn', href: '#' },
		{ label: 'Twitter/X', href: '#' },
		{ label: 'Instagram', href: '#' },
		{ label: 'GitHub', href: '#' },
	],
},
```

- [ ] **Step 2: Extend the `LinkItem` type with an optional `onClick`**

Edit `src/components/footer/footer.tsx`. Update the type definition near the top (line 3):

```tsx
type LinkItem = {
	label: string;
	href: string;
	onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
};
type Column = { title: string; links: LinkItem[] };
```

- [ ] **Step 3: Use `useOpenContact` and attach it to the Contact link**

At the top of the file:

```tsx
import React from 'react';
import { useOpenContact } from '@/hooks';
import classes from './footer.module.scss';
```

Inside the `Footer()` function, before `return`, build the columns dynamically so the Contact link can carry an `onClick`:

```tsx
export function Footer() {
	const openContact = useOpenContact();

	const columns: Column[] = COLUMNS.map((col) =>
		col.title === 'Community'
			? {
					...col,
					links: col.links.map((link) =>
						link.label === 'Contact'
							? {
									...link,
									href: '/contact',
									onClick: (e) => {
										e.preventDefault();
										openContact();
									},
								}
							: link,
					),
				}
			: col,
	);

	return (
		<footer className={classes.footer}>
			...
```

- [ ] **Step 4: Render `onClick` on the `<a>` tags**

Update the render path so each link forwards its (optional) `onClick`. Find the map block (around lines 73–80) and update:

```tsx
{col.links.map((link) => (
	<li key={link.label}>
		<a
			href={link.href}
			onClick={link.onClick}
			className={classes.link}
		>
			{link.label}
		</a>
	</li>
))}
```

Also update the legal links block above for symmetry (same `<a>` shape — no `onClick` for legal items, but match the prop):

```tsx
{LEGAL_LINKS.map((link) => (
	<li key={link.label}>
		<a href={link.href} onClick={link.onClick} className={classes.link}>
			{link.label}
		</a>
	</li>
))}
```

- [ ] **Step 5: Verify**

Run: `npm run dev`, scroll any page that includes the Footer (e.g. `/contact` itself, since the success state stays on /contact you can scroll past the form). Click `Contact` in the Community column.
Expected:
- URL goes to `/contact`.
- Right-clicking `Contact` and choosing "Open in new tab" also works (because `href="/contact"` is preserved).
- Other Community links (`#`) still do nothing — unchanged.

- [ ] **Step 6: Commit**

```bash
git add src/components/footer/footer.tsx
git commit -m "feat(footer): wire Contact link to /contact while preserving href semantics"
```

---

## Task 10: Add submitting-state styles for the form

Right now `.nextBtn:disabled` styles cover the "Sending…" visual, but we want a slightly clearer treatment so users know the click registered. Tiny CSS-only change.

**Files:**
- Modify: `src/pages/contactPage/contactPage.module.scss`

- [ ] **Step 1: Add a submitting indicator on `.nextBtn`**

Append to `src/pages/contactPage/contactPage.module.scss` (after the existing `.nextBtn` block ending around line 507):

```scss
// Submitting state — distinguish "I clicked Send" from "disabled because
// validation failed". Both currently use the same disabled styles.
.nextBtn[aria-busy='true'] {
	background: $accent-brand-300;
	color: $neutral-100;
	cursor: progress;
	opacity: 0.85;
}
```

- [ ] **Step 2: Verify visually**

Run: `npm run dev`, complete the form and click Send. During the 600ms stub delay, the button should read "Sending…" with a brighter brand colour and a `progress` cursor.

- [ ] **Step 3: Commit**

```bash
git add src/pages/contactPage/contactPage.module.scss
git commit -m "style(contact): distinguish submitting state from disabled"
```

---

## Task 11: Verify the end-to-end CTA flow across the site

A walking-tour smoke test. No code changes — only browser verification. If any step fails, return to the relevant earlier task and fix.

- [ ] **Step 1: Cold load /contact**

Run: `npm run dev`. In a fresh tab, navigate directly to `http://localhost:3000/contact`.
Expected: Page loads with Navbar (frosted, instant — no drop-in animation), Footer, the bordered card centered on the page, step 1 visible.

- [ ] **Step 2: Navbar CTA from each page**

For each of `/`, `/about`, `/services`, `/team`, click the Navbar `Let's Talk` button.
Expected: Each one navigates to `/contact`. Hitting browser Back returns to the originating page (homepage may resume at its first section — acceptable).

- [ ] **Step 3: Homepage ContactSection CTA**

Navigate to `/`, scroll the homepage to the final ContactSection ("Ready to turn your vision into reality?"), click `Let's Talk`.
Expected: Navigates to `/contact`.

- [ ] **Step 4: Footer Contact CTA**

On any page with a Footer in view, click the `Contact` link in the Community column.
Expected: Navigates to `/contact`. Right-click → "Open in new tab" also works.

- [ ] **Step 5: Full form walk-through**

On `/contact`, fill in every field. Use Enter to advance the text/email/company steps. Click the project type and engagement options. Use Ctrl+Enter to submit the message textarea.
Expected:
- Each step transitions smoothly (Framer Motion fade).
- Progress dots fill in correctly: active → done as you move forward.
- Back button is disabled on step 1, enabled afterward.
- Email validation rejects "not-an-email" (Next stays disabled), accepts "test@x.co".
- After Send, the "Sending…" state is visible briefly, then the success summary appears with correct labels (human-readable, not slug values).
- Devtools console contains `[contact] submit payload { ... }`.

- [ ] **Step 6: Responsive check**

Resize the browser to ~600px wide, then ~400px wide. Check `/contact`.
Expected: Card stacks vertically below `$breakpoint-md` (768px). Heading scales down. Inputs remain usable. No horizontal overflow.

- [ ] **Step 7: Restart and re-submit**

After success, click `Send another →`.
Expected: Returns to step 1 with all fields empty, `submitError` cleared, progress dots reset.

- [ ] **Step 8: If everything passes — commit a tag note**

```bash
git commit --allow-empty -m "chore(contact): manual e2e verification passed"
```

(This empty commit is optional but useful as a marker in `git log` for "the point where contact wiring was verified".)

---

## Future: Backend integration (NOT in this plan)

When the backend lands, only `src/pages/contactPage/contactSubmit.ts` needs to change. The `submitContactForm` function should:
- POST `payload` (already includes `submittedAt` and `source`) to the API endpoint.
- Throw `ContactSubmitError('user-friendly message')` on non-2xx responses.
- Stay async — the UI already awaits it.

No other file should need changes. If the page component grows additional submit-side concerns (analytics, dedupe, optimistic UI), they belong in `contactSubmit.ts` too — keep the page component focused on rendering.
