import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from '@/common';
import classes from './contactPage.module.scss';
import {
	submitContactForm,
	ContactSubmitError,
	type ContactPayload,
	type ContactProjectType,
	type ContactEngagement,
} from './contactSubmit';

// ---- Field schema -------------------------------------------------------
// Order maps directly to the step sequence the user walks through.
type FieldKey = 'name' | 'email' | 'company' | 'projectType' | 'engagement' | 'message';

type FormData = Record<FieldKey, string>;

type ChoiceStep = {
	key: FieldKey;
	kind: 'choice';
	heading: string;
	label: string;
	options: { value: string; label: string; description?: string }[];
	required: boolean;
};

type InputStep = {
	key: FieldKey;
	kind: 'input';
	heading: string;
	label: string;
	placeholder: string;
	inputType: 'text' | 'email';
	required: boolean;
};

type TextareaStep = {
	key: FieldKey;
	kind: 'textarea';
	heading: string;
	label: string;
	placeholder: string;
	required: boolean;
};

type Step = InputStep | TextareaStep | ChoiceStep;

const STEPS: Step[] = [
	{
		key: 'name',
		kind: 'input',
		heading: "Let's build something.",
		label: 'Name',
		placeholder: 'ENTER YOUR NAME HERE',
		inputType: 'text',
		required: true,
	},
	{
		key: 'email',
		kind: 'input',
		heading: 'How can we reach you?',
		label: 'Email',
		placeholder: 'YOU@COMPANY.COM',
		inputType: 'email',
		required: true,
	},
	{
		key: 'company',
		kind: 'input',
		heading: 'Where are you building?',
		label: 'Company / Organization',
		placeholder: 'COMPANY NAME',
		inputType: 'text',
		required: false,
	},
	{
		key: 'projectType',
		kind: 'choice',
		heading: 'What kind of project?',
		label: 'Project type',
		options: [
			{ value: 'web-dev', label: 'Web / Product Development' },
			{ value: 'branding', label: 'Branding & Strategy' },
			{ value: 'product-design', label: 'Product Design' },
			{ value: 'maas', label: 'MaaS (Marketing as a Service)' },
			{ value: 'other', label: 'Something else' },
		],
		required: true,
	},
	{
		key: 'engagement',
		kind: 'choice',
		heading: 'How would you like to work together?',
		label: 'Engagement model',
		options: [
			{
				value: 'full-equity',
				label: 'Full Equity',
				description: 'We build alongside you, paid in equity.',
			},
			{ value: 'hybrid', label: 'Hybrid', description: 'A mix of cash and equity.' },
			{ value: 'retainer', label: 'Retainer', description: 'Monthly retainer engagement.' },
		],
		required: true,
	},
	{
		key: 'message',
		kind: 'textarea',
		heading: 'Tell us about it.',
		label: 'Project details',
		placeholder:
			'What are you building, where are you stuck, and what does success look like in 6 months?',
		required: true,
	},
];

const TOTAL_STEPS = STEPS.length;

// Email validation — simple but enough to catch obvious mistakes.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isStepValid(step: Step, value: string): boolean {
	const trimmed = value.trim();
	if (!step.required && trimmed === '') return true;
	if (trimmed === '') return false;
	if (step.kind === 'input' && step.inputType === 'email') return EMAIL_RE.test(trimmed);
	return true;
}

// Pre-built label lookups for the success summary — keep the render path
// cheap and avoid re-traversing STEPS for every row.
const PROJECT_TYPE_LABELS: Record<string, string> = Object.fromEntries(
	(STEPS.find((s) => s.key === 'projectType') as ChoiceStep).options.map((o) => [o.value, o.label]),
);

const ENGAGEMENT_LABELS: Record<string, string> = Object.fromEntries(
	(STEPS.find((s) => s.key === 'engagement') as ChoiceStep).options.map((o) => [o.value, o.label]),
);

// Contact column — same email + social links across every step + the
// success state, so it lives outside the step-animated content as a
// persistent bottom block.
const ContactColumn = () => (
	<div className={classes.contactColumn}>
		<a href="mailto:hello@humodev.com" className={classes.contactEmail}>
			hello@humodev.com
		</a>
		<div className={classes.socials}>
			<a
				href="https://linkedin.com/company/humodev"
				target="_blank"
				rel="noopener noreferrer"
				className={classes.socialLink}
			>
				LinkedIn ↗
			</a>
			<a
				href="https://instagram.com/humodev"
				target="_blank"
				rel="noopener noreferrer"
				className={classes.socialLink}
			>
				Instagram ↗
			</a>
			<a
				href="https://x.com/humodev"
				target="_blank"
				rel="noopener noreferrer"
				className={classes.socialLink}
			>
				X ↗
			</a>
		</div>
	</div>
);

// ---- Page ---------------------------------------------------------------
export function ContactPage() {
	const [stepIndex, setStepIndex] = useState(0);
	const [submitted, setSubmitted] = useState(false);
	const [formData, setFormData] = useState<FormData>({
		name: '',
		email: '',
		company: '',
		projectType: '',
		engagement: '',
		message: '',
	});
	const [submitting, setSubmitting] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);
	const firstChoiceRef = useRef<HTMLButtonElement | null>(null);

	const step = STEPS[stepIndex];

	useEffect(() => {
		window.scrollTo(0, 0);
	}, []);

	// Choice steps don't get autoFocus from an input element — pull focus to
	// the first option so keyboard users can navigate without clicking first.
	useEffect(() => {
		if (step.kind === 'choice') {
			firstChoiceRef.current?.focus();
		}
	}, [stepIndex, step.kind]);

	const currentValue = formData[step.key];
	const canAdvance = isStepValid(step, currentValue);
	const isLastStep = stepIndex === TOTAL_STEPS - 1;
	// All steps must be valid before the final submit fires — users can now
	// jump steps via the stepper, so per-step validation is no longer enough.
	const allStepsValid = useMemo(
		() => STEPS.every((s) => isStepValid(s, formData[s.key])),
		[formData],
	);

	// Personalized step headings — once the user enters their name we
	// reference it in subsequent prompts; once the company is in, that
	// takes priority for later steps. Each branch falls back gracefully
	// so the headings still read fine if the user skips around via the
	// stepper before filling earlier fields.
	const heading = useMemo(() => {
		const firstName = formData.name.trim().split(' ')[0];
		const company = formData.company.trim();
		switch (stepIndex) {
			case 0:
				return "Let's build something.";
			case 1:
				return firstName ? `Nice to meet you, ${firstName}.` : 'How can we reach you?';
			case 2:
				return firstName
					? `Where are you building, ${firstName}?`
					: 'Where are you building?';
			case 3:
				if (company) return `What are we making at ${company}?`;
				if (firstName) return `What kind of project, ${firstName}?`;
				return 'What kind of project?';
			case 4:
				if (company) return `How should we work together with ${company}?`;
				if (firstName) return `How should we work together, ${firstName}?`;
				return 'How would you like to work together?';
			case 5:
				if (company) return `Tell us about the work at ${company}.`;
				if (firstName) return `Tell us about it, ${firstName}.`;
				return 'Tell us about it.';
			default:
				return STEPS[stepIndex]?.heading ?? '';
		}
	}, [stepIndex, formData.name, formData.company]);

	const updateField = (key: FieldKey, value: string) => {
		setFormData((prev) => ({ ...prev, [key]: value }));
	};

	const handleStepClick = (target: number) => {
		if (submitting || target === stepIndex) return;
		setSubmitError(null);
		setStepIndex(target);
	};

	const handleNext = async () => {
		if (!canAdvance || submitting) return;
		if (!isLastStep) {
			setStepIndex((i) => i + 1);
			return;
		}

		// On the last step the user may have arrived via a stepper click
		// without filling earlier steps. Bounce them to the first invalid
		// step instead of submitting incomplete data.
		if (!allStepsValid) {
			const firstInvalid = STEPS.findIndex((s) => !isStepValid(s, formData[s.key]));
			if (firstInvalid !== -1) setStepIndex(firstInvalid);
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
					: "Something went wrong on our end — try again in a moment, or email hello@humodev.com.";
			setSubmitError(message);
		} finally {
			setSubmitting(false);
		}
	};

	const handleRestart = () => {
		setFormData({ name: '', email: '', company: '', projectType: '', engagement: '', message: '' });
		setStepIndex(0);
		setSubmitted(false);
		setSubmitError(null);
		setSubmitting(false);
	};

	// Enter advances on input/email; Ctrl+Enter on textarea so users can
	// still write multi-line messages without accidentally submitting.
	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key !== 'Enter') return;
		if (step.kind === 'textarea') {
			if (!(e.ctrlKey || e.metaKey)) return;
		}
		e.preventDefault();
		handleNext();
	};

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

	return (
		<div className={classes.page}>
			<Navbar frosted instant />
			<main className={classes.main}>
				<div className={classes.hero}>
					<div className={classes.mainCol}>
						<div className={classes.eyebrow}>
							<span className={classes.eyebrowLabel}>Contact</span>
							<span className={classes.eyebrowBold}>HUMO</span>
						</div>

						<AnimatePresence mode="wait" initial={false}>
							{submitted ? (
							<motion.div
								key="success"
								className={classes.successWrap}
								initial={{ opacity: 0, y: 8 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, y: -8 }}
								transition={{ duration: 0.125, ease: 'easeOut' }}
							>
								<h1 className={classes.heroHeading}>
									Thanks, {formData.name.split(' ')[0]}.
								</h1>
								<p className={classes.successText}>
									We'll be in touch at <strong>{formData.email}</strong> within a day. Here's
									what you sent:
								</p>
								<ul className={classes.summaryList}>
									{summary.map((row) => (
										<li key={row.key} className={classes.summaryRow}>
											<span className={classes.summaryKey}>{row.key}</span>
											<span className={classes.summaryValue}>{row.value}</span>
										</li>
									))}
								</ul>
								<button type="button" className={classes.restartBtn} onClick={handleRestart}>
									Send another →
								</button>
							</motion.div>
						) : (
							<motion.div
								key={`step-${stepIndex}`}
								className={classes.stepWrap}
								initial={{ opacity: 0, y: 8 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, y: -8 }}
								transition={{ duration: 0.1, ease: 'easeOut' }}
							>
								<h1 className={classes.heroHeading}>{heading}</h1>

								<div
									className={`${classes.formColumn} ${
										step.kind === 'textarea' ? classes.formColumnWide : ''
									}`}
								>
									{step.kind === 'input' && (
										<div className={classes.field}>
											<label htmlFor={`field-${step.key}`} className={classes.label}>
												{step.label}
												{!step.required && (
													<span className={classes.helperText}> · optional</span>
												)}
											</label>
											<input
												id={`field-${step.key}`}
												className={classes.input}
												type={step.inputType}
												placeholder={step.placeholder}
												value={currentValue}
												onChange={(e) => updateField(step.key, e.target.value)}
												onKeyDown={handleKeyDown}
												autoFocus
												autoComplete={step.inputType === 'email' ? 'email' : 'name'}
											/>
										</div>
									)}

									{step.kind === 'textarea' && (
										<div className={classes.field}>
											<label htmlFor={`field-${step.key}`} className={classes.label}>
												{step.label}
											</label>
											<textarea
												id={`field-${step.key}`}
												className={classes.textarea}
												placeholder={step.placeholder}
												value={currentValue}
												onChange={(e) => updateField(step.key, e.target.value)}
												onKeyDown={handleKeyDown}
												autoFocus
											/>
											<span className={classes.helperText}>
												Press Ctrl+Enter to submit
											</span>
										</div>
									)}

									{step.kind === 'choice' && (
										<div
											className={classes.field}
											role="radiogroup"
											aria-label={step.label}
										>
											<span className={classes.label}>{step.label}</span>
											<div className={classes.choices}>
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
															disabled={submitting}
														>
															<span
																className={`${classes.choiceRadio} ${
																	selected ? classes.choiceRadioFilled : ''
																}`}
															/>
															<span>
																<span className={classes.choiceLabel}>
																	{option.label}
																</span>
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
											</div>
										</div>
									)}
								</div>

								{submitError && (
									<p className={classes.errorText} role="alert">
										{submitError}
									</p>
								)}

								<div className={classes.controls}>
									<div className={classes.progress} role="tablist" aria-label="Form steps">
										{STEPS.map((s, i) => (
											<button
												key={i}
												type="button"
												className={`${classes.progressDot} ${
													i < stepIndex
														? classes.progressDotDone
														: i === stepIndex
															? classes.progressDotActive
															: ''
												}`}
												onClick={() => handleStepClick(i)}
												disabled={submitting}
												aria-label={`Go to step ${i + 1}: ${s.label}`}
												aria-current={i === stepIndex ? 'step' : undefined}
											/>
										))}
									</div>

									<button
										type="button"
										className={`${classes.nextBtn} ${
											isLastStep ? classes.nextBtnSubmit : ''
										}`}
										onClick={handleNext}
										disabled={
											submitting ||
											(isLastStep ? !allStepsValid : !canAdvance)
										}
										aria-busy={submitting}
									>
										{submitting ? 'Sending…' : isLastStep ? 'Send →' : 'Next →'}
									</button>
								</div>
							</motion.div>
						)}
					</AnimatePresence>
				</div>

				<ContactColumn />
			</div>
		</main>
		</div>
	);
}
