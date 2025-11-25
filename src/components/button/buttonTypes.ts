import { ReactNode, ButtonHTMLAttributes, AnchorHTMLAttributes } from "react";

// Button variants and sizes from HUMO manual
export type ButtonVariant =
  | "primary"
  | "secondary"
  | "tertiary"
  | "ghost"
  | "pop-up";
export type ButtonSize = "md" | "sm";

// Base props shared by all button types
export interface ButtonBaseProps {
  children: ReactNode;
  className?: string;
  variant: ButtonVariant;
  size: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
}

// Button-specific props
export interface ButtonElementProps extends ButtonBaseProps {
  as?: "button";
  type?: "button" | "submit" | "reset";
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

// Link-specific props (renders with arrow icon)
export interface LinkElementProps extends ButtonBaseProps {
  as: "link" | "a";
  href: string;
  target?: string;
  rel?: string;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

// Union type for proper TypeScript discrimination
export type ButtonProps = ButtonElementProps | LinkElementProps;

// Type guards
export const isLinkButton = (props: ButtonProps): props is LinkElementProps => {
  return props.as === "link" || props.as === "a";
};

export const isButtonElement = (
  props: ButtonProps
): props is ButtonElementProps => {
  return !props.as || props.as === "button";
};

// Utility types for getting the correct HTML attributes
export type ButtonHTMLProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  keyof ButtonElementProps
>;
export type LinkHTMLProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  keyof LinkElementProps
>;

// Combined props for internal component use
export type InternalButtonProps =
  | (ButtonElementProps & ButtonHTMLProps)
  | (LinkElementProps & LinkHTMLProps);

// Loading spinner props
export interface LoadingSpinnerProps {
  size: ButtonSize;
  className?: string;
}

// Icon props for arrow in link buttons
export interface ArrowIconProps {
  size: ButtonSize;
  className?: string;
}
