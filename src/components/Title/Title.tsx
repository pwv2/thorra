import clsx from "clsx";
import { ReactNode } from "react";
import s from "./Title.module.scss";

interface GradientTitleProps {
  className?: string;
  children: ReactNode;
}

const GradientTitle = ({ children, className }: GradientTitleProps) => {
  return <h2 className={clsx(s.gradientTitle, className)}>{children}</h2>;
};

export { GradientTitle };
