import clsx from "clsx";
import { ReactNode } from "react";
import {
  Modal as AriaModal,
  Dialog,
  ModalOverlay,
} from "react-aria-components";
import s from "./Modal.module.scss";

interface ModalProps {
  open: boolean;
  title?: string;
  onClose: () => void;
  className?: string;
  children?: ReactNode;
  variant?: "default" | "dark";
}

export function Modal({
  open,
  title,
  onClose,
  className,
  children,
  variant = "default",
}: ModalProps) {
  return (
    <ModalOverlay
      isOpen={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      className={s.backdrop}
    >
      <AriaModal
        className={clsx(s.modal, variant === "dark" && s.dark, className)}
      >
        <Dialog aria-label={title ?? "Dialog"}>
          <div className={s.header}>
            {title && <div className={s.title}>{title}</div>}
            <button className={s.closeBtn} onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>
          <div className={s.body}>{children}</div>
        </Dialog>
      </AriaModal>
    </ModalOverlay>
  );
}
