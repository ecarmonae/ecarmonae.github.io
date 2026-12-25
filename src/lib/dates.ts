/** Fechas en español y en la zona horaria del sitio (SITE.timezone), sea cual sea la del build. */
import { SITE } from '../site.config';

const format = (options: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat('es-ES', { ...options, timeZone: SITE.timezone });
  return (d: Date) => f.format(d);
};

/** «4 de diciembre de 2026» */
export const formatDate = format({ day: 'numeric', month: 'long', year: 'numeric' });

const short = format({ day: 'numeric', month: 'short', year: 'numeric' });
/** «4 dic 2026» */
export const formatDateShort = (d: Date) => short(d).replace('.', '');

const year = format({ year: 'numeric' });
export const yearOf = (d: Date) => Number(year(d));
