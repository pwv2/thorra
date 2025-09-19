import { clsx } from "clsx";
import s from "./Card.module.scss";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card = ({ children, className }: CardProps) => {
  return (
    <div className={clsx(s.card, className)}>
      <div className={s.cardContent}>{children}</div>
    </div>
  );
};

export { Card };
