import clsx from "clsx";
import s from "./Input.module.scss";

interface InputProps {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
  unstyle?: boolean;
  className?: string;
}

const Input = ({
  value,
  onChange,
  placeholder,
  type = "text",
  disabled,
  unstyle = false,
  className,
}: InputProps) => {
  return (
    <input
      className={clsx(s.input, unstyle && s.unstyle, className)}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      type={type}
      disabled={disabled}
    />
  );
};

export { Input };
