import { motion } from 'framer-motion';
import classes from './meetTheTeamSection.module.scss';

type Props = { isActive?: boolean };

type Member = { name: string; role: string; image: string };

const MEMBERS: Member[] = [
	{ name: 'Umar Quasim', role: 'Co-Founder and CEO', image: '/assets/images/umarQasim.webp' },
	{ name: 'Omar Khan', role: 'Co-Founder and COO', image: '/assets/images/omarKhan.webp' },
	{ name: 'Mayank Kumar', role: 'Co-Founder and CTO', image: '/assets/images/mayankKumar.webp' },
];

const CARD_OVERLAY = 'linear-gradient(180deg, rgba(0, 0, 0, 0) 69.08%, rgba(0, 0, 0, 0.62) 100%)';

const EYEBROW_DELAY = 0.3;
const HEADING_DELAY = 0.7;
const CARDS_BASE_DELAY = 1.3;
const CARD_STAGGER = 0.2;
const FADE_OUT_DURATION = 0.25;

export const MeetTheTeamSection = ({ isActive = false }: Props) => (
	<div className={classes.mainContainer}>
		<div className={classes.header}>
			<motion.div
				className={classes.eyebrow}
				initial={{ opacity: 0 }}
				animate={{ opacity: isActive ? 1 : 0 }}
				transition={{
					duration: isActive ? 0.4 : FADE_OUT_DURATION,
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
				transition={{
					duration: isActive ? 0.8 : FADE_OUT_DURATION,
					delay: isActive ? HEADING_DELAY : 0,
					ease: 'easeOut',
				}}
			>
				Meet the <span className={classes.italic}>team</span>
			</motion.h2>
		</div>
		<div className={classes.cardsRow}>
			{MEMBERS.map((m, i) => (
				<motion.div
					key={m.name}
					className={classes.card}
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
					transition={{
						duration: isActive ? 0.6 : FADE_OUT_DURATION,
						delay: isActive ? CARDS_BASE_DELAY + i * CARD_STAGGER : 0,
						ease: 'easeOut',
					}}
				>
					<div
						className={classes.cardImage}
						style={{ backgroundImage: `${CARD_OVERLAY}, url('${m.image}')` }}
					/>
					<div className={classes.cardMeta}>
						<p className={classes.cardName}>{m.name}</p>
						<p className={classes.cardRole}>{m.role}</p>
					</div>
				</motion.div>
			))}
		</div>
	</div>
);
