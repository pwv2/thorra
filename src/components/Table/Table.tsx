import clsx from "clsx";
import { ReactNode } from "react";
import s from "./Table.module.scss";

type TableProps = {
  children: ReactNode;
  className?: string;
  wrapClassName?: string;
};

export function Table({ children, className, wrapClassName }: TableProps) {
  return (
    <div className={clsx(s.tableWrap, wrapClassName)}>
      <table className={clsx(s.table, className)}>{children}</table>
    </div>
  );
}

export const tableClasses = {
  table: s.table,
  wrap: s.tableWrap,
  cellRight: s.cellRight,
};
