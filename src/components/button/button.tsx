import React from 'react';
import { ButtonProps, isLinkButton, isButtonElement } from './buttonTypes';
import styles from './Button.module.scss';

// Loading Spinner Component
const LoadingSpinner: React.FC<{ size: 'md' | 'sm' }> = ({ size }) => (
  <div className={`${styles.loadingSpinner} ${styles[size]}`}>
    <div className={styles.spinner} />
  </div>
);

// Arrow Icon Component for link buttons
const ArrowIcon: React.FC<{ size: 'md' | 'sm' }> = ({ size }) => (
  <span className={`${styles.arrowIcon} ${styles[size]}`}>
    →
  </span>
);

export const Button: React.FC<ButtonProps> = (props) => {
  const { 
    children, 
    className = '', 
    variant, 
    size, 
    loading = false, 
    disabled = false,
    ...restProps 
  } = props;

  // Generate CSS classes
  const buttonClasses = [
    styles.button,
    styles[variant],
    styles[size],
    loading && styles.loading,
    (disabled && styles.disabled) || '',
    isLinkButton(props) && styles.linkButton,
    isLinkButton(props) && styles.hasArrow,
    className
  ].filter(Boolean).join(' ');

  // Common content for both button and link
  const buttonContent = (
    <>
      {loading && <LoadingSpinner size={size} />}
      <span className={styles.content}>
        {children}
        {isLinkButton(props) && !loading && <span className={`${styles.arrowIcon} ${styles[size]}`}>{">"}</span>}
      </span>
    </>
  );

  // Render as link/anchor
  if (isLinkButton(props)) {
    const { href, target, rel, onClick, ...linkProps } = restProps as any;
    
    return (
      <a
        className={buttonClasses}
        href={disabled || loading ? undefined : href}
        target={disabled || loading ? undefined : target}
        rel={rel || (target === '_blank' ? 'noopener noreferrer' : undefined)}
        onClick={disabled || loading ? undefined : onClick}
        aria-disabled={disabled || loading}
        role="button"
        tabIndex={disabled || loading ? -1 : 0}
        {...linkProps}
      >
        {buttonContent}
      </a>
    );
  }

  // Render as button (default)
  if (isButtonElement(props)) {
    const { type = 'button', onClick, ...buttonProps } = restProps as any;
    
    return (
      <button
        className={buttonClasses}
        type={type}
        disabled={disabled || loading}
        onClick={disabled || loading ? undefined : onClick}
        aria-busy={loading}
        {...buttonProps}
      >
        {buttonContent}
      </button>
    );
  }

  // Fallback (shouldn't reach here with proper types)
  return null;
};
