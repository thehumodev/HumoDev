import { motion } from 'framer-motion';
import classes from './meetTheTeamSection.module.scss';

type Props = { isActive?: boolean; hasBeenSeen?: boolean };

type Member = { name: string; role: string; image: string };

const MEMBERS: Member[] = [
	{ name: 'Umar Quasim', role: 'Co-Founder and CEO', image: '/assets/images/umarQasim.webp' },
	{ name: 'Omar Khan', role: 'Co-Founder and COO', image: '/assets/images/omarKhan.webp' },
	{ name: 'Mayank Kumar', role: 'Co-Founder and CTO', image: '/assets/images/mayankKumar.webp' },
];

const CARD_OVERLAY = 'linear-gradient(180deg, rgba(0, 0, 0, 0) 69.08%, rgba(0, 0, 0, 0.62) 100%)';

const EYEBROW_DELAY = 0.15;
const HEADING_DELAY = 0.35;
// Images fade in one by one first…
const IMAGES_BASE_DELAY = 0.65;
const IMAGE_STAGGER = 0.1;
const IMAGE_DURATION = 0.3;
// …then the name/role text blocks follow in the same left→right order.
const TEXT_BASE_DELAY = 1.05;
const TEXT_STAGGER = 0.075;
const TEXT_DURATION = 0.25;
const FADE_OUT_DURATION = 0.125;

export const MeetTheTeamSection = ({ isActive = false, hasBeenSeen = false }: Props) => (
	<div className={classes.mainContainer}>
		<div className={classes.header}>
			<motion.div
				className={classes.eyebrow}
				initial={{ opacity: 0 }}
				animate={{ opacity: isActive ? 1 : 0 }}
				transition={hasBeenSeen ? { duration: 0 } : {
					duration: isActive ? 0.2 : FADE_OUT_DURATION,
					delay: isActive ? EYEBROW_DELAY : 0,
					ease: 'easeOut',
				}}
			>
				<span className={classes.eyebrowLabel}>Team</span>
				<span className={classes.eyebrowBold}>HUMO</span>
			</motion.div>
			<motion.h2
				className={classes.heading}
				initial={{ opacity: 0, y: 20, filter: 'blur(12px)' }}
				animate={{
					opacity: isActive ? 1 : 0,
					y: isActive ? 0 : 20,
					filter: isActive ? 'blur(0px)' : 'blur(12px)',
				}}
				transition={hasBeenSeen ? { duration: 0 } : {
					duration: isActive ? 0.4 : FADE_OUT_DURATION,
					delay: isActive ? HEADING_DELAY : 0,
					ease: 'easeOut',
				}}
			>
				The <span className={classes.italic}>F</span>ounding team
			</motion.h2>
		</div>
		<div className={classes.cardsRow}>
			{MEMBERS.map((m, i) => (
				<div key={m.name} className={classes.card}>
					<motion.div
						className={classes.cardImage}
						style={{ backgroundImage: `${CARD_OVERLAY}, url('${m.image}')` }}
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
						transition={hasBeenSeen ? { duration: 0 } : {
							duration: isActive ? IMAGE_DURATION : FADE_OUT_DURATION,
							delay: isActive ? IMAGES_BASE_DELAY + i * IMAGE_STAGGER : 0,
							ease: 'easeOut',
						}}
					/>
					<motion.div
						className={classes.cardMeta}
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 10 }}
						transition={hasBeenSeen ? { duration: 0 } : {
							duration: isActive ? TEXT_DURATION : FADE_OUT_DURATION,
							delay: isActive ? TEXT_BASE_DELAY + i * TEXT_STAGGER : 0,
							ease: 'easeOut',
						}}
					>
						<p className={classes.cardName}>{m.name}</p>
						<p className={classes.cardRole}>{m.role}</p>
					</motion.div>
				</div>
			))}
		</div>
	</div>
);
