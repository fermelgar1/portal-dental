import type { Enums } from '@portal/api';
import type { Locale } from '@portal/odontogram';
import { useLocales } from 'expo-localization';
import { useSyncExternalStore } from 'react';

export type { Locale };

const es = {
  tabs: { home: 'Inicio', chart: 'Odontograma', history: 'Historial', appointments: 'Citas', quotes: 'Cotizaciones' },
  common: {
    loading: 'Cargando',
    loadError: 'No pudimos cargar tu información.',
    retry: 'Reintentar',
    signOut: 'Cerrar sesión',
    noRecord: 'Tu cuenta aún no está ligada a un expediente. Contacta a la clínica.',
  },
  home: {
    hello: (name: string | null) => (name ? `Hola, ${name}` : 'Hola'),
    progressTitle: 'Avance de tu plan',
    progress: (done: number, total: number) => `${done} de ${total} tratamientos realizados`,
    noTreatments: 'Aún no tienes tratamientos registrados.',
    nextTitle: 'Próxima cita',
    noNext: 'No tienes citas próximas.',
  },
  chart: {
    title: 'Odontograma',
    hint: 'Toca un diente para ver sus tratamientos.',
    general: 'Tratamientos generales',
  },
  tooth: {
    title: (n: number) => `Diente ${n}`,
    invalid: 'Diente no válido.',
    planned: 'Planeados',
    done: 'Realizados',
    nonePlanned: 'Sin tratamientos planeados.',
    noneDone: 'Sin tratamientos realizados.',
    wholeTooth: 'Diente completo',
    surfaces: 'Caras',
    plannedFor: (d: string) => `Programado: ${d}`,
    doneOn: (d: string) => `Realizado: ${d}`,
  },
  history: {
    title: 'Historial',
    empty: 'Aún no hay tratamientos realizados.',
    tooth: (n: number) => `Diente ${n}`,
    general: 'General',
  },
  appointments: {
    title: 'Citas',
    upcoming: 'Próximas',
    past: 'Anteriores',
    noneUpcoming: 'No tienes citas próximas.',
    nonePast: 'No hay citas anteriores.',
    status: {
      scheduled: 'Agendada',
      confirmed: 'Confirmada',
      completed: 'Completada',
      cancelled: 'Cancelada',
      no_show: 'No asistió',
    } satisfies Record<Enums<'appointment_status'>, string>,
  },
  quotes: {
    title: 'Cotizaciones',
    detail: 'Cotización',
    empty: 'Aún no tienes cotizaciones.',
    notFound: 'No encontramos esta cotización.',
    createdOn: (d: string) => `Emitida: ${d}`,
    validUntil: (d: string) => `Vigente hasta: ${d}`,
    items: 'Partidas',
    noItems: 'Sin partidas.',
    tooth: (n: number) => `Diente ${n}`,
    qty: (q: number, price: string) => `${q} × ${price}`,
    subtotal: 'Subtotal',
    discount: 'Descuento',
    total: 'Total',
    description: 'Concepto',
    amount: 'Importe',
    accept: 'Aceptar cotización',
    confirmAccept: 'Confirmar: acepto esta cotización',
    cancel: 'Cancelar',
    acceptError: 'No se pudo aceptar la cotización. Puede que haya cambiado o ya no esté vigente; revísala de nuevo.',
    exportPdf: 'Exportar / compartir PDF',
    pdfError: 'No se pudo generar el PDF.',
    expired: 'Vencida',
    status: {
      pending: 'Pendiente',
      accepted: 'Aceptada',
      paid: 'Pagada',
      rejected: 'Rechazada',
    } satisfies Record<Enums<'quote_status'>, string>,
  },
};

type Strings = typeof es;

const en: Strings = {
  tabs: { home: 'Home', chart: 'Dental chart', history: 'History', appointments: 'Appointments', quotes: 'Quotes' },
  common: {
    loading: 'Loading',
    loadError: "We couldn't load your information.",
    retry: 'Retry',
    signOut: 'Sign out',
    noRecord: "Your account isn't linked to a patient record yet. Please contact the clinic.",
  },
  home: {
    hello: (name) => (name ? `Hi, ${name}` : 'Hi'),
    progressTitle: 'Treatment plan progress',
    progress: (done, total) => `${done} of ${total} treatments done`,
    noTreatments: "You don't have any treatments yet.",
    nextTitle: 'Next appointment',
    noNext: 'You have no upcoming appointments.',
  },
  chart: {
    title: 'Dental chart',
    hint: 'Tap a tooth to see its treatments.',
    general: 'General treatments',
  },
  tooth: {
    title: (n) => `Tooth ${n}`,
    invalid: 'Invalid tooth.',
    planned: 'Planned',
    done: 'Done',
    nonePlanned: 'No planned treatments.',
    noneDone: 'No completed treatments.',
    wholeTooth: 'Whole tooth',
    surfaces: 'Surfaces',
    plannedFor: (d) => `Scheduled: ${d}`,
    doneOn: (d) => `Done: ${d}`,
  },
  history: {
    title: 'History',
    empty: 'No completed treatments yet.',
    tooth: (n) => `Tooth ${n}`,
    general: 'General',
  },
  appointments: {
    title: 'Appointments',
    upcoming: 'Upcoming',
    past: 'Past',
    noneUpcoming: 'You have no upcoming appointments.',
    nonePast: 'No past appointments.',
    status: {
      scheduled: 'Scheduled',
      confirmed: 'Confirmed',
      completed: 'Completed',
      cancelled: 'Cancelled',
      no_show: 'Missed',
    },
  },
  quotes: {
    title: 'Quotes',
    detail: 'Quote',
    empty: "You don't have any quotes yet.",
    notFound: "We couldn't find this quote.",
    createdOn: (d) => `Issued: ${d}`,
    validUntil: (d) => `Valid until: ${d}`,
    items: 'Items',
    noItems: 'No items.',
    tooth: (n) => `Tooth ${n}`,
    qty: (q, price) => `${q} × ${price}`,
    subtotal: 'Subtotal',
    discount: 'Discount',
    total: 'Total',
    description: 'Description',
    amount: 'Amount',
    accept: 'Accept quote',
    confirmAccept: 'Confirm: I accept this quote',
    cancel: 'Cancel',
    acceptError: "The quote couldn't be accepted. It may have changed or expired; please review it again.",
    exportPdf: 'Export / share PDF',
    pdfError: "The PDF couldn't be created.",
    expired: 'Expired',
    status: {
      pending: 'Pending',
      accepted: 'Accepted',
      paid: 'Paid',
      rejected: 'Rejected',
    },
  },
};

const STRINGS: Record<Locale, Strings> = { es, en };

const noopSubscribe = () => () => {};

/** Idioma del dispositivo: el primero que sea español o inglés; si no, español. */
export function useLocale(): Locale {
  const locales = useLocales();
  // El HTML estático se genera sin idioma del navegador: en el render del servidor y en la
  // hidratación se usa español fijo, y luego se cambia al del dispositivo (evita desajustes).
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  if (!hydrated) return 'es';
  for (const l of locales) {
    if (l.languageCode === 'es' || l.languageCode === 'en') return l.languageCode;
  }
  return 'es';
}

export function useI18n() {
  const locale = useLocale();
  return { locale, t: STRINGS[locale], ...formatters(locale) };
}

function formatters(locale: Locale) {
  const tag = locale === 'es' ? 'es-MX' : 'en-US';
  return {
    /** Fecha y hora de un timestamptz. */
    formatDateTime: (iso: string) =>
      new Date(iso).toLocaleString(tag, { dateStyle: 'medium', timeStyle: 'short' }),
    /** Fecha de un timestamptz o de una columna `date` (YYYY-MM-DD, sin zona: se toma local). */
    formatDate: (value: string) => {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      const date = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
      return date.toLocaleDateString(tag, { dateStyle: 'medium' });
    },
    /** Importe en la moneda de la cotización (código ISO 4217). */
    formatMoney: (amount: number, currency: string) =>
      new Intl.NumberFormat(tag, { style: 'currency', currency }).format(amount),
  };
}
