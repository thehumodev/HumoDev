import React, { ReactNode } from 'react';
import classes from './sectionHeading.module.scss';
import { TextAlign, FlexDirection, JustifyContent } from '@/types';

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