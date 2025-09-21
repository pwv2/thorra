import clsx from "clsx";
import { ReactNode, useMemo } from "react";
import {
  Button as AriaButton,
  Select as AriaSelect,
  ListBox,
  ListBoxItem,
  Popover,
  SelectValue,
} from "react-aria-components";
import s from "./Select.module.scss";

type PrimitiveItem = string;
type ObjectItem = { label: string; value: string; icon?: ReactNode };
type Item = PrimitiveItem | ObjectItem;

interface SelectProps {
  items: Item[];
  placeholder?: string;
  className?: string;
  selectedKey?: string;
  onChange?: (value: string) => void;
}

const normalize = (item: Item): ObjectItem =>
  typeof item === "string" ? { label: item, value: item } : item;

const Select = ({
  items,
  placeholder = "Select",
  className,
  selectedKey,
  onChange,
}: SelectProps) => {
  const list = useMemo(() => items.map(normalize), [items]);
  const selected = useMemo(
    () => (selectedKey ? list.find((i) => i.value === selectedKey) : undefined),
    [list, selectedKey]
  );

  return (
    <AriaSelect
      selectedKey={selectedKey}
      onSelectionChange={(key) => {
        if (typeof key === "string") onChange?.(key);
      }}
      className={clsx(s.select, className)}
      aria-label="Select an option"
    >
      <AriaButton className={s.trigger}>
        {selected ? (
          <span className={s.value}>
            {selected.icon && <span className={s.icon}>{selected.icon}</span>}
            <span className={s.label}>{selected.label}</span>
          </span>
        ) : (
          <SelectValue>
            {(value) => (value ? String(value) : <span>{placeholder}</span>)}
          </SelectValue>
        )}
      </AriaButton>
      <Popover className={s.popover} placement="bottom end">
        <ListBox className={s.listbox}>
          {list.map((item) => (
            <ListBoxItem key={item.value} id={item.value} className={s.option}>
              <span className={s.optionInner}>
                {item.icon && <span className={s.icon}>{item.icon}</span>}
                <span>{item.label}</span>
              </span>
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </AriaSelect>
  );
};

export { Select };
