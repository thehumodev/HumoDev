import React from "react";
import classes from "./typography.module.scss";
import {
  isBodyType,
  isHeadingType,
  isMonoType,
  TypographyProps,
} from "@/types";

export const Typography: React.FC<TypographyProps> = (props) => {
  const { children, className = "", onClick, style } = props;

  const getTypographyClass = (): string => {
    if (isHeadingType(props)) {
      return getHeadingClass(props.variant, props.size);
    }

    if (isBodyType(props)) {
      const weight = props.weight || "medium";
      return getBodyClass(props.variant, props.size, weight);
    }

    if (isMonoType(props)) {
      return getMonoClass(props.variant, props.size);
    }

    return classes.bodyPrimaryMediumMd;
  };

  const getHeadingClass = (variant: string, size: string): string => {
    const key = `heading${capitalize(variant)}${capitalize(size)}`;
    return classes[key] || classes.headingPrimaryMd;
  };

  const getBodyClass = (
    variant: string,
    size: string,
    weight: string
  ): string => {
    const key = `body${capitalize(variant)}${capitalize(weight)}${capitalize(
      size
    )}`;
    return classes[key] || classes.bodyPrimaryMediumMd;
  };

  const getMonoClass = (variant: string, size: string): string => {
    const key = `mono${capitalize(variant)}${capitalize(size)}`;
    return classes[key] || classes.monoMediumMd;
  };

  const capitalize = (str: string): string => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const typographyClass = getTypographyClass();
  const clickableClass = onClick ? classes.clickable : "";
  const combinedClassName =
    `${typographyClass} ${clickableClass} ${className}`.trim();

  return (
    <div
      className={combinedClassName}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      style={style}
    >
      {children}
    </div>
  );
};
