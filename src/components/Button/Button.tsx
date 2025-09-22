import clsx from "clsx";
import s from "./Button.module.scss";

interface ButtonProps {
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "p1" | "p2" | "chip";
  outerClassName?: string;
}

const Button = ({
  children,
  onClick,
  disabled,
  className,
  outerClassName,
  variant = "p1",
}: ButtonProps) => {
  return (
    <button
      className={clsx(s.button, outerClassName, {
        [s.p1]: variant === "p1",
        [s.p2]: variant === "p2",
        [s.chip]: variant === "chip",
      })}
      onClick={onClick}
      disabled={disabled}
    >
      <div className={clsx(s.button__inner, className)}>{children}</div>
    </button>
  );
};

export { Button };
