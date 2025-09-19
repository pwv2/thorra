import clsx from "clsx";
import s from "./Stack.module.scss";

interface StackProps {
  children: React.ReactNode;
  className?: string;
}

const Stack = ({ children, className }: StackProps) => {
  return <div className={clsx(s.stack, className)}>{children}</div>;
};

export { Stack };
