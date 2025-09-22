import clsx from "clsx";
import { ReactNode } from "react";
import s from "./Tabs.module.scss";

export type TabItem = {
  key: string;
  label: ReactNode;
};

type TabsProps = {
  items: TabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  className?: string;
  buttonClassName?: string;
  ariaLabel?: string;
};

export function Tabs({
  items,
  activeKey,
  onChange,
  className,
  buttonClassName,
  ariaLabel,
}: TabsProps) {
  return (
    <div
      className={clsx(s.tabs, className)}
      role="tablist"
      aria-label={ariaLabel}
    >
      {items.map((it) => (
        <button
          key={it.key}
          className={clsx(
            s.tab,
            buttonClassName,
            it.key === activeKey && s.tabActive
          )}
          role="tab"
          aria-selected={it.key === activeKey}
          onClick={() => onChange(it.key)}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}
