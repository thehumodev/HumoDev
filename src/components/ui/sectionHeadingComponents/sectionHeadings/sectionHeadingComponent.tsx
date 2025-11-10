import React, { ReactNode } from 'react';
import classes from './sectionHeading.module.scss';
import { TextAlign, FlexDirection, JustifyContent } from '@/types';
import { Typography } from '@/components';

interface SectionHeadingProps {
    heading: string | ReactNode;
    subheading: string | ReactNode;
    align?: TextAlign;
    flexDirection?: FlexDirection;
    justifyContent?: JustifyContent;
    headingWidth?: string;
    subheadingWidth?: string;
    gap?: string;
    className?: string;
    button?: React.ReactNode;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
    heading,
    subheading,
    align = 'left',
    flexDirection = 'column',
    justifyContent = 'flex-start',
    headingWidth = 'auto',
    subheadingWidth = 'auto',
    gap = '16px',
    className = '',
}) => {
    const alignmentClass = classes[`align-${align}`] || '';

    return (
        <div
            className={`${classes.sectionHeading} ${alignmentClass} ${className}`}
            style={{
                flexDirection,
                justifyContent,
                gap,
            }}
        >
            <Typography
                type="body"
                variant="primary"
                size="xl"
                weight="medium"
                className={classes.heading}
                style={{ width: headingWidth }}
            >
                {heading}
            </Typography>
            <Typography
                type="body"
                variant="primary"
                size="md"
                weight="regular"
                className={classes.subheading}
                style={{ width: subheadingWidth }}
            >
                {subheading}
            </Typography>
        </div>
    );
};