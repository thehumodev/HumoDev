import React from 'react';
import classes from './sectionHeading.module.scss';

type TextAlign = 'left' | 'center' | 'right';
type FlexDirection = 'row' | 'column';
type JustifyContent = 'flex-start' | 'center' | 'flex-end' | 'space-between';

interface SectionHeadingProps {
    heading: string;
    subheading: string;
    align?: TextAlign;
    flexDirection?: FlexDirection;
    justifyContent?: JustifyContent;
    headingWidth?: string; 
    subheadingWidth?: string; 
    gap?: string; 
    className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
    heading,
    subheading,
    align = 'left',
    flexDirection = 'column',
    justifyContent = 'flex-start',
    headingWidth = 'auto',
    subheadingWidth = 'auto',
    gap = '1rem',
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
            <span 
                className={classes.heading}
                style={{ width: headingWidth }}
            >
                {heading}
            </span>
            <span 
                className={classes.subheading}
                style={{ width: subheadingWidth }}
            >
                {subheading}
            </span>
        </div>
    );
};