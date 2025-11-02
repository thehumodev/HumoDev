import React from 'react';
import classes from './sectionLabelComponent.module.scss'
import { Typography } from '@/components/typography';

interface SectionLabelProps {
    text: string;
    className?: string;
}
export const SectionLabel: React.FC<SectionLabelProps> = ({
  className = '',
  text,}) => {
  return (
    <span className={`${classes.labelContainer} ${className}`}>
      <span className={classes.firstText} >{text}</span>{''}
      <Typography className={classes.highlightedText} size="md" variant="bold" type="mono">HUMO</Typography>
    </span>
  );
};