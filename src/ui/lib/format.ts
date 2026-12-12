const numberFormatter = new Intl.NumberFormat('pt-BR');

export function formatDvNumber(value: number): string {
  return numberFormatter.format(Math.round(value));
}

export function formatDvRange(dvMin: number, dvMax: number): string {
  if (dvMax !== dvMin) {
    return `${formatDvNumber(dvMin)} - ${formatDvNumber(dvMax)} m/s`;
  }
  return `${formatDvNumber(dvMin)} m/s`;
}

export function formatDvCompact(dvMin: number, dvMax: number): string {
  if (dvMax !== dvMin) {
    return `${formatDvNumber(dvMin)}-${formatDvNumber(dvMax)}`;
  }
  return formatDvNumber(dvMin);
}

export function formatFlightTimePtBr(label?: string): string | null {
  if (!label) {
    return null;
  }
  return label
    .replace(/\byears\b/gi, 'anos')
    .replace(/\byear\b/gi, 'ano')
    .replace(/\bdays\b/gi, 'dias')
    .replace(/\bday\b/gi, 'dia')
    .replace(/\bhours\b/gi, 'horas')
    .replace(/\bhour\b/gi, 'hora');
}

export function formatAngleDeg(deg: number): string {
  return `${deg.toFixed(1).replace('.', ',')}°`;
}
