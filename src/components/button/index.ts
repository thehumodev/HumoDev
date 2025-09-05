// Export the main Button component
export { Button } from "./button";

// Export all types for consumers
export type {
  ButtonProps,
  ButtonVariant,
  ButtonSize,
  ButtonBaseProps,
  ButtonElementProps,
  LinkElementProps,
  ButtonHTMLProps,
  LinkHTMLProps,
  LoadingSpinnerProps,
  ArrowIconProps,
} from "./buttonTypes";

// Export type guards for advanced usage
export { isLinkButton, isButtonElement } from "./buttonTypes";
