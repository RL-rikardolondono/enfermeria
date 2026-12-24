// Rangos de signos vitales por edad.
// Niños: PALS (American Heart Association, guías 2020, vigentes en las tarjetas PALS 2025): frecuencia cardiaca
// despierto por edad, presión sistólica normal e hipotensión sistólica (<70 + 2 × edad en años de 1 a 10 años).
// Adultos: guía de presión arterial AHA/ACC 2025 (hipertensión severa ≥180/120) y umbrales clínicos de la IPS.
// Los mismos valores están en app-enfermero.html (función rangosSignos): si se cambian, cambiar los dos.

export interface Rango { fc: [number, number]; sis: [number, number]; dia: [number, number]; hipotension: number }

export function rangosPorEdad(meses: number | null): Rango {
  const anios = meses === null ? 99 : Math.floor(meses / 12)
  if (meses !== null && meses < 1) return { fc: [100, 205], sis: [67, 84], dia: [35, 53], hipotension: 60 }
  if (meses !== null && meses < 12) return { fc: [100, 190], sis: [72, 104], dia: [37, 56], hipotension: 70 }
  if (anios <= 2) return { fc: [98, 140], sis: [86, 106], dia: [42, 63], hipotension: 70 + 2 * anios }
  if (anios <= 5) return { fc: [80, 120], sis: [89, 112], dia: [46, 72], hipotension: 70 + 2 * anios }
  if (anios <= 9) return { fc: [75, 118], sis: [97, 115], dia: [57, 76], hipotension: 70 + 2 * anios }
  if (anios <= 11) return { fc: [75, 118], sis: [102, 120], dia: [61, 80], hipotension: anios <= 10 ? 90 : 90 }
  if (anios <= 15) return { fc: [60, 100], sis: [110, 131], dia: [64, 83], hipotension: 90 }
  return { fc: [50, 120], sis: [90, 179], dia: [50, 119], hipotension: 90 }
}

export function edadEnMeses(fechaNacimiento: Date | null | undefined): number | null {
  if (!fechaNacimiento) return null
  const m = (Date.now() - new Date(fechaNacimiento).getTime()) / (30.4375 * 24 * 3600 * 1000)
  return m >= 0 && m < 130 * 12 ? Math.floor(m) : null
}

// Valores CRÍTICOS (se avisa a la IPS al celular). Sin fecha de nacimiento se usan los de adulto.
export function signosCriticos(b: { tensionSistolica?: number; tensionDiastolica?: number; frecuenciaCardiaca?: number; temperatura?: number; saturacionOxigeno?: number; glucemia?: number }, meses: number | null): string[] {
  const r = rangosPorEdad(meses)
  const adulto = meses === null || meses >= 16 * 12
  const c: string[] = []
  if (b.saturacionOxigeno !== undefined && b.saturacionOxigeno < 90) c.push('SpO₂ ' + b.saturacionOxigeno + ' %')
  if (b.tensionSistolica !== undefined && b.tensionSistolica < r.hipotension) c.push('hipotensión ' + b.tensionSistolica)
  if (adulto && b.tensionSistolica !== undefined && b.tensionSistolica >= 180) c.push('sistólica ' + b.tensionSistolica)
  if (adulto && b.tensionDiastolica !== undefined && b.tensionDiastolica >= 120) c.push('diastólica ' + b.tensionDiastolica)
  if (b.frecuenciaCardiaca !== undefined) {
    const [bajo, alto] = adulto ? [40, 130] : r.fc
    if (b.frecuenciaCardiaca < bajo || b.frecuenciaCardiaca > alto) c.push('FC ' + b.frecuenciaCardiaca)
  }
  if (b.temperatura !== undefined && (b.temperatura >= 39.5 || b.temperatura < 35)) c.push('temperatura ' + b.temperatura)
  if (b.glucemia !== undefined && (b.glucemia < 70 || b.glucemia > 300)) c.push('glucemia ' + b.glucemia)
  return c
}
