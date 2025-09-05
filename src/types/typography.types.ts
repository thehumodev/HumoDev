import { ReactNode } from "react";

// Base props
export interface TypographyBaseProps {
  children: ReactNode;
  className?: string;
}

// Individual type definitions
export type HeadingVariant = "primary" | "secondary" | "italic";
export type HeadingSize = "xl" | "lg" | "md" | "sm";

export type BodyVariant = "primary" | "secondary";
export type BodySize = "lg" | "md" | "sm" | "xs";
export type BodyWeight = "regular" | "medium" | "semibold" | "bold";

export type MonoVariant = "medium" | "bold";
export type MonoSize = "lg" | "md" | "sm";

// Discriminated union types for proper TypeScript enforcement
export type HeadingProps = TypographyBaseProps & {
  type: "heading";
  variant: HeadingVariant;
  size: HeadingSize;
  weight?: never;
};

export type BodyProps = TypographyBaseProps & {
  type: "body";
  variant: BodyVariant;
  size: BodySize;
  weight?: BodyWeight;
};

export type MonoProps = TypographyBaseProps & {
  type: "mono";
  variant: MonoVariant;
  size: MonoSize;
  weight?: never;
};

export type TypographyProps = HeadingProps | BodyProps | MonoProps;

export const isHeadingType = (
  props: TypographyProps
): props is HeadingProps => {
  return props.type === "heading";
};

export const isBodyType = (props: TypographyProps): props is BodyProps => {
  return props.type === "body";
};

export const isMonoType = (props: TypographyProps): props is MonoProps => {
  return props.type === "mono";
};

export interface DefaultTypographyProps {
  type: "body";
  variant: "primary";
  size: "md";
  weight: "medium";
}

export type GetVariantForType<T extends TypographyProps["type"]> =
  T extends "heading"
    ? HeadingVariant
    : T extends "body"
    ? BodyVariant
    : T extends "mono"
    ? MonoVariant
    : never;

export type GetSizeForType<T extends TypographyProps["type"]> =
  T extends "heading"
    ? HeadingSize
    : T extends "body"
    ? BodySize
    : T extends "mono"
    ? MonoSize
    : never;
