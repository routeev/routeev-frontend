import { useId, useRef, type ReactNode, type Ref } from "react";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconAlert, IconCheck, IconRetry } from "../map/panelIcons";
import { useModal } from "../shared/useModal";
import { IconMail } from "./profileIcons";
import ui from "./ui.module.css";

interface FieldProps {
  id: string;
  label: string;
  optional?: string;
  value: string;
  onChange: (value: string) => void;
  /** Error del campo; tiene prioridad sobre la ayuda. */
  error?: string;
  hint?: string;
  type?: "text" | "email" | "password";
  inputMode?: "text" | "email" | "numeric" | "decimal";
  autoComplete?: string;
  placeholder?: string;
  maxLength?: number;
  /** Campo de código de 6 dígitos: más grande y espaciado. */
  code?: boolean;
  /** Unidad dentro del campo, a la derecha ("kWh"). */
  unit?: string;
  inputRef?: Ref<HTMLInputElement>;
}

/** Label visible arriba, el campo y debajo su error o su ayuda (en aria-describedby). */
export function Field({
  id,
  label,
  optional,
  value,
  onChange,
  error,
  hint,
  type = "text",
  inputMode,
  autoComplete = "off",
  placeholder,
  maxLength,
  code = false,
  unit,
  inputRef,
}: FieldProps) {
  const msg = error ?? hint;
  const msgId = msg ? `${id}-msg` : undefined;

  return (
    <div className={ui.field}>
      <label htmlFor={id} className={ui.label}>
        {label}
        {optional && <span className={ui.optional}> {optional}</span>}
      </label>
      <div className={ui.inputWrap}>
        <input
          ref={inputRef}
          id={id}
          className={code ? `${ui.input} ${ui.inputCode}` : ui.input}
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          placeholder={placeholder}
          maxLength={maxLength}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={msgId}
        />
        {unit && (
          <span className={ui.unit} aria-hidden="true">
            {unit}
          </span>
        )}
      </div>
      {msg && (
        <p id={msgId} className={error ? `${ui.msg} ${ui.msgError}` : ui.msg}>
          {msg}
        </p>
      )}
    </div>
  );
}

export function ErrorNotice({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className={`${ui.notice} ${ui.noticeError}`}>
      <IconAlert size={18} />
      <span>{children}</span>
    </div>
  );
}

/** Aviso de que algo salió bien: un check, o un sobre si es un código reenviado. */
export function OkNotice({ children, mail = false }: { children: ReactNode; mail?: boolean }) {
  return (
    <div className={`${ui.notice} ${ui.noticeOk}`}>
      {mail ? <IconMail /> : <IconCheck size={18} />}
      <span>{children}</span>
    </div>
  );
}

/** Una sección que no cargó: qué pasó, que la API puede estar despertando, y reintentar. */
export function LoadError({ title, onRetry }: { title: string; onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <div role="alert" className={ui.loadError}>
      <p className={ui.loadErrorText}>
        <IconAlert size={18} />
        <span>
          <strong>{title}</strong> {t.profile.common.wakeUp}
        </span>
      </p>
      <button type="button" className={ui.textAction} onClick={onRetry}>
        <IconRetry size={16} />
        {t.profile.common.retry}
      </button>
    </div>
  );
}

interface ConfirmDialogProps {
  title: string;
  body: string;
  confirmLabel: string;
  /** Si la acción falló, por qué: queda a la vista con el diálogo abierto. */
  error?: string | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  returnFocus?: () => HTMLElement | null;
}

/** Confirmar algo que no se deshace. Reemplaza al confirm() del navegador; el foco arranca en Cancelar. */
export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  error,
  busy,
  onCancel,
  onConfirm,
  returnFocus,
}: ConfirmDialogProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const bodyId = useId();
  useModal(dialogRef, onCancel, cancelRef, returnFocus);

  return (
    <div className={ui.overlay}>
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        className={ui.confirm}
      >
        <h2 id={titleId} className={ui.confirmTitle}>
          {title}
        </h2>
        <p id={bodyId} className={ui.confirmBody}>
          {body}
        </p>
        {error && <ErrorNotice>{error}</ErrorNotice>}
        <div className={ui.confirmActions}>
          <button ref={cancelRef} type="button" className={ui.outline} onClick={onCancel}>
            {t.profile.common.cancel}
          </button>
          <button
            type="button"
            className={ui.dangerFill}
            onClick={onConfirm}
            disabled={busy}
            aria-busy={busy}
          >
            {busy && <span className={ui.spinnerOnDanger} aria-hidden="true" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
