import React from 'react';
import classes from './sectionLabelComponent.module.scss'


interface SectionLabelProps {
    children: React.ReactNode;
    className?: string;
    highlightText?: string;
}

export const SectionLabel: React.FC<SectionLabelProps> = ({
  children,
  className = '',
  highlightText = ' HUMO',
}) => {


  const renderContent = () => {
    if (typeof children === 'string' && highlightText) {
      const parts = children.split(highlightText);
      return (
        <>
          {parts[0]}
          <span className={classes.highlight}>{highlightText}</span>
          {parts[1]}
        </>
      );
    }
    return children;
  };

  return (
    <span className={`${classes.label} ${className}`}>
      {renderContent()}
    </span>
  );
};