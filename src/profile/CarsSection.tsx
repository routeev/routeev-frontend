import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useId, useRef, useState } from "react";
import {
  deleteVehicle,
  deleteVehiclePhoto,
  listVehicles,
  uploadVehiclePhoto,
  type Vehicle,
} from "../api/vehicles";
import { useTranslation } from "../i18n/LanguageProvider";
import { IconCamera, IconPlus } from "../map/panelIcons";
import { Pino } from "../season/NavidadDecor";
import { useSeason } from "../season/season";
import { useMediaQuery } from "../shared/useMediaQuery";
import { cloudinaryResize } from "../shared/cloudinaryResize";
import { resizePhotoForUpload } from "../shared/resizePhoto";
import { toast } from "../shared/toastStore";
import { CarOutline } from "../showroom/showroomIcons";
import { useFormat } from "../showroom/format";
import { AddCarDialog } from "./AddCarDialog";
import {
  conectorNoticeVisto,
  debeAvisarConector,
  marcarConectorNoticeVisto,
} from "./conectorNotice";
import { carFigures, carRange } from "./numbers";
import { ConfirmDialog, LoadError } from "./parts";
import { IconDots, IconImageOff, IconPencil, IconTrash } from "./profileIcons";
import { useVehiclePhoto, vehiclePhotoQueryKey } from "./useVehiclePhoto";
import styles from "./CarsSection.module.css";
import ui from "./ui.module.css";

const menuTriggerId = (id: number) => `auto-menu-${id}`;

const editButtonId = (id: number) => `auto-editar-${id}`;
/** Lo que abrió el diálogo: «Editar» en la computadora, el menú en el celular. */
const openerOf = (id: number) =>
  document.getElementById(editButtonId(id)) ?? document.getElementById(menuTriggerId(id));

interface CarsSectionProps {
  /** El alta está abierta. La maneja la página, que tiene el otro botón de agregar. */
  adding: boolean;
  onAdd: () => void;
  onAddClosed: () => void;
}

export function CarsSection({ adding, onAdd, onAddClosed }: CarsSectionProps) {
  const { t } = useTranslation();
  const c = t.profile.cars;
  const queryClient = useQueryClient();
  const vehicles = useQuery({ queryKey: ["vehicles"], queryFn: listVehicles });
  const season = useSeason();
  const [deleting, setDeleting] = useState<Vehicle | null>(null);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [avisoVisto, setAvisoVisto] = useState(conectorNoticeVisto);
  const fileRef = useRef<HTMLInputElement>(null);
  const photoTarget = useRef<number | null>(null);
  const headRef = useRef<HTMLHeadingElement>(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["vehicles"] });
  const refreshPhoto = (id: number) => {
    const key = vehiclePhotoQueryKey(id);
    const old = queryClient.getQueryData<string | null>(key);
    if (old) URL.revokeObjectURL(old);
    void queryClient.invalidateQueries({ queryKey: key });
  };

  const upload = useMutation({
    mutationFn: async ({ id, file }: { id: number; file: File }) =>
      uploadVehiclePhoto(id, await resizePhotoForUpload(file)),
    onSuccess: (_d, { id }) => {
      void refresh();
      refreshPhoto(id);
      toast.ok(c.photoSaved);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : c.photoError),
  });

  const removePhoto = useMutation({
    mutationFn: (id: number) => deleteVehiclePhoto(id),
    onSuccess: (_d, id) => {
      void refresh();
      refreshPhoto(id);
      toast.ok(c.photoRemoved);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : c.photoRemoveError),
  });

  const remove = useMutation({
    mutationFn: (v: Vehicle) => deleteVehicle(v.id),
    onSuccess: (_d, v) => {
      setDeleting(null);
      void refresh();
      refreshPhoto(v.id);
      toast.ok(c.deleted(v.name));
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : c.deleteError),
  });

  function pickPhoto(id: number) {
    photoTarget.current = id;
    fileRef.current?.click();
  }

  const list = vehicles.data ?? [];
  const actions = {
    onPhoto: pickPhoto,
    onRemovePhoto: (v: Vehicle) => removePhoto.mutate(v.id),
    onEdit: (v: Vehicle) => setEditing(v),
    onDelete: (v: Vehicle) => setDeleting(v),
  };

  return (
    <section aria-labelledby="h-autos">
      <h2 id="h-autos" ref={headRef} tabIndex={-1} className="sr-only">
        {c.title}
      </h2>

      {vehicles.isPending ? (
        <div role="status" aria-label={c.loading} className={styles.car}>
          <div className={`${ui.skeleton} ${styles.skeletonPhoto}`} />
          <div className={`${ui.skeleton} ${styles.skeletonText}`} />
        </div>
      ) : vehicles.isError ? (
        <LoadError title={c.error} onRetry={() => void vehicles.refetch()} />
      ) : list.length === 0 ? (
        <div className={ui.empty}>
          <span className={ui.emptyArt}>{season ? <Pino /> : <CarOutline width={64} />}</span>
          <h3 className={ui.emptyTitle}>{c.emptyTitle}</h3>
          <p className={ui.emptyBody}>{c.emptyBody}</p>
          <button type="button" className={ui.primary} onClick={onAdd}>
            <IconPlus size={18} />
            {c.addFirst}
          </button>
        </div>
      ) : (
        <>
          {/* Una vez: quien tiene un GB/T no sabe que ahora puede marcarlo. */}
          {debeAvisarConector(list, avisoVisto) && (
            <div role="note" className={styles.notice}>
              <p>{c.connectorNotice}</p>
              <button
                type="button"
                className={ui.textAction}
                onClick={() => {
                  marcarConectorNoticeVisto();
                  setAvisoVisto(true);
                }}
              >
                {c.connectorNoticeOk}
              </button>
            </div>
          )}
          <ul className={styles.list}>
            {list.map((v) => (
              <CarItem key={v.id} car={v} {...actions} />
            ))}
          </ul>
          <button type="button" className={`${ui.primary} ${styles.add}`} onClick={onAdd}>
            <IconPlus size={18} />
            {c.add}
          </button>
        </>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          // Vaciarlo deja elegir el mismo archivo dos veces seguidas.
          e.target.value = "";
          const id = photoTarget.current;
          if (file && id != null) upload.mutate({ id, file });
        }}
      />

      {adding && <AddCarDialog existingNames={list.map((v) => v.name)} onClose={onAddClosed} />}
      {editing && (
        <AddCarDialog
          vehicle={editing}
          existingNames={list.filter((v) => v.id !== editing.id).map((v) => v.name)}
          onClose={() => setEditing(null)}
          returnFocus={() => openerOf(editing.id) ?? headRef.current}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={c.deleteTitle(deleting.name)}
          body={c.deleteBody}
          confirmLabel={c.delete}
          busy={remove.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() => remove.mutate(deleting)}
          // Si el auto ya no está, el foco vuelve al título de la sección.
          returnFocus={() => document.getElementById(menuTriggerId(deleting.id)) ?? headRef.current}
        />
      )}
    </section>
  );
}

interface CarProps {
  car: Vehicle;
  onPhoto: (id: number) => void;
  onRemovePhoto: (v: Vehicle) => void;
  onEdit: (v: Vehicle) => void;
  onDelete: (v: Vehicle) => void;
}

/** La foto propia, la del modelo del catálogo (con su crédito) o, si no hay ninguna, null. */
function useCarPhoto(car: Vehicle) {
  const own = useVehiclePhoto(car.id, car.has_photo);
  if (car.has_photo) return own;
  if (car.foto_modelo_url) return cloudinaryResize(car.foto_modelo_url, 760) ?? car.foto_modelo_url;
  return null;
}

/** El crédito de la foto del catálogo; la propia no lleva. */
function Credit({ car }: { car: Vehicle }) {
  const { t } = useTranslation();
  const credit = car.foto_modelo_credito;
  if (car.has_photo || !car.foto_modelo_url) return null;
  const author = [credit?.autor, credit?.licencia].filter(Boolean).join(", ");
  return (
    <p className={styles.credit}>
      {t.profile.cars.credit}
      {author && ": "}
      {author && credit?.archivo_url ? (
        <a href={credit.archivo_url} target="_blank" rel="noopener noreferrer">
          {author}
        </a>
      ) : (
        author
      )}
    </p>
  );
}

function CarItem(props: CarProps) {
  const { car, onEdit } = props;
  const { t } = useTranslation();
  const c = t.profile.cars;
  const f = useFormat();
  const wide = useMediaQuery("(min-width: 720px)");
  const photo = useCarPhoto(car);
  const range = carRange(car);
  const fig = carFigures(f, car);

  return (
    <li className={styles.car}>
      <div className={styles.photo}>
        {photo ? (
          <img src={photo} alt="" loading="lazy" />
        ) : car.has_photo ? null : (
          <CarOutline width={64} />
        )}
      </div>
      <div className={styles.text}>
        <div className={styles.head}>
          <h3 className={styles.name}>{car.name}</h3>
          <p className={styles.range}>
            <strong>{range == null ? "—" : f.n(range)}</strong> {c.range}
          </p>
        </div>
        <dl className={styles.specs}>
          <div>
            <dt>{c.battery}</dt>
            <dd>{fig.kwh} kWh</dd>
          </div>
          <div>
            <dt>{c.consumption}</dt>
            <dd>{fig.cons} kWh/100 km</dd>
          </div>
          <div>
            <dt>{c.charging}</dt>
            <dd>{fig.kw} kW</dd>
          </div>
          {/* Siempre a la vista: quien tiene un GB/T ve "CCS2" y sabe que hay algo que corregir. */}
          <div className={styles.connector}>
            <dt>{c.connector}</dt>
            <dd>{t.profile.add.connectors[car.conector ?? "ccs2"].name}</dd>
          </div>
        </dl>
        <Credit car={car} />
      </div>
      <div className={styles.actions}>
        {wide && (
          <button
            id={editButtonId(car.id)}
            type="button"
            className={`${ui.textAction} ${ui.textPlain}`}
            aria-label={c.editLabel(car.name)}
            onClick={() => onEdit(car)}
          >
            <IconPencil size={18} />
            {c.edit}
          </button>
        )}
        <CarMenu {...props} withEdit={!wide} />
      </div>
    </li>
  );
}

/**
 * "⋯": la foto y eliminar (y editar en el celular, donde no entra el botón).
 * Menú de verdad: el foco entra al primer ítem, las flechas recorren, Escape (o tocar afuera) lo cierra y el
 * foco vuelve al botón.
 */
function CarMenu({
  car,
  withEdit,
  onPhoto,
  onRemovePhoto,
  onEdit,
  onDelete,
}: CarProps & { withEdit: boolean }) {
  const { t } = useTranslation();
  const c = t.profile.cars;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const items = () => [
      ...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []),
    ];
    items()[0]?.focus();

    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key === "Tab") {
        setOpen(false);
        return;
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const list = items();
      const i = list.indexOf(document.activeElement as HTMLElement);
      const next =
        e.key === "ArrowDown" ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
      list[next]?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function choose(action: () => void) {
    setOpen(false);
    action();
  }

  return (
    <div ref={rootRef} className={styles.menuRoot}>
      <button
        ref={triggerRef}
        id={menuTriggerId(car.id)}
        type="button"
        className={ui.iconButton}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={c.menu(car.name)}
        onClick={() => setOpen((v) => !v)}
      >
        <IconDots size={22} />
      </button>
      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={c.menu(car.name)}
          className={styles.menu}
        >
          {withEdit && (
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => choose(() => onEdit(car))}
            >
              <IconPencil size={18} />
              {c.edit}
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => choose(() => onPhoto(car.id))}
          >
            <IconCamera size={18} />
            {car.has_photo ? c.changePhoto : c.uploadPhoto}
          </button>
          {car.has_photo && (
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => choose(() => onRemovePhoto(car))}
            >
              <IconImageOff />
              {c.removePhoto}
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            className={styles.menuDanger}
            onClick={() => choose(() => onDelete(car))}
          >
            <IconTrash />
            {c.delete}
          </button>
        </div>
      )}
    </div>
  );
}
