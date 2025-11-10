import React, { ReactNode } from 'react';
import classes from './sectionHeading.module.scss';
import { TextAlign, FlexDirection, JustifyContent } from '@/types';
import { Typography } from '@/components';

interface SectionHeadingProps {
    heading: string | ReactNode;
    subheading: string | ReactNode;
    label?: string;
    highlightedText?: string;
    align?: TextAlign;
    contentFlexDirection?: FlexDirection;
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
    label,
    highlightedText,
    align = 'left',
    contentFlexDirection = 'column',
    justifyContent = 'flex-start',
    headingWidth = 'auto',
    subheadingWidth = 'auto',
    gap = '16px',
    className = '',
    button,
}) => {
    const alignmentClass = classes[`align-${align}`] || '';

    const highlightText = (text: string, wordToHighlight: string) => {
        if (!wordToHighlight) return text;

        const regex = new RegExp(`(${wordToHighlight})`, 'gi');
        const parts = text.split(regex);

        return parts.map((part, index) =>
            regex.test(part) ? (
                <span key={index} className={classes.highlighted}>{part}</span>
            ) : (
                part
            )
        );
    };

    const processedSubheading =
        highlightedText && typeof subheading === 'string'
            ? highlightText(subheading, highlightedText)
            : subheading;

    return (
        <div className={`${classes.sectionHeading} ${alignmentClass} ${className}`}>
            {label && (
                <span className={classes.labelContainer}>
                    <span className={classes.firstText}>{label}</span>
                    <Typography
                        className={classes.highlightedText}
                        size="md"
                        variant="bold"
                        type="mono"
                    >
                        HUMO
                    </Typography>
                </span>
            )}

            <div
                className={classes.contentContainer}
                style={{
                    flexDirection: contentFlexDirection,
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
                    {processedSubheading}
                </Typography>
            </div>

            {button && <div className={classes.buttonContainer}>{button}</div>}
        </div>
    );
};