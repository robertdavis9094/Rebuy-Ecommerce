import {
  ButtonHTMLAttributes,
  DetailedHTMLProps,
  ReactElement,
  cloneElement,
  forwardRef,
  isValidElement,
} from "react";
import clsx from "clsx";

type ButtonProps = DetailedHTMLProps<
  ButtonHTMLAttributes<HTMLButtonElement>,
  HTMLButtonElement
> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
};

const sizeStyles: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "text-sm px-3 py-1.5",
  md: "text-sm px-4 py-2",
  lg: "text-base px-6 py-3",
};

const variantStyles: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-black text-white hover:bg-zinc-800 focus-visible:outline-black disabled:bg-zinc-400",
  secondary:
    "bg-white text-black border border-zinc-200 hover:border-black",
  ghost:
    "text-black/70 hover:text-black hover:bg-zinc-100",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({
    children,
    className,
    variant = "primary",
    size = "md",
    type = "button",
    asChild = false,
    ...props
  }, ref) => (
    (() => {
      const commonClass = clsx(
        "inline-flex items-center justify-center rounded-full font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline focus-visible:outline-offset-2",
        sizeStyles[size],
        variantStyles[variant],
        className,
      );

      if (asChild && isValidElement(children)) {
        return cloneElement(children as ReactElement, {
          className: clsx(children.props.className, commonClass),
        });
      }

      return (
        <button ref={ref} type={type} className={commonClass} {...props}>
          {children}
        </button>
      );
    })()
  ),
);

Button.displayName = "Button";
