/** Formatação e leitura pt-BR. Espaço não separável vira espaço normal. */

const brl0 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const int = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const dec1 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const plain = (s: string) => s.replace(/[  ]/g, " ");

export function formatBRL(n: number): string {
  return plain(brl0.format(n));
}

/** Menos de 10 h: 1 casa; a partir daí, inteiro. */
export function formatHours(h: number): string {
  return plain(h < 10 ? dec1.format(h) : int.format(h));
}

const brl2 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Para a conta aberta (custo da hora com centavos). */
export function formatBRL2(n: number): string {
  return plain(brl2.format(n));
}

/** Sempre `digits` casas (1 por padrão). */
export function formatFixed(n: number, digits = 1): string {
  return plain(new Intl.NumberFormat("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n));
}

export function formatDays(days: number): string {
  return plain(days < 10 ? dec1.format(days) : int.format(days));
}

const dec1loose = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

/** Minutos por execução: "8 min", "1,5 min", "2 h", "1 h 30 min". */
export function formatMinutes(min: number): string {
  if (!Number.isFinite(min)) return "";
  if (min >= 60) {
    const h = Math.floor(min / 60);
    const m = Math.round(min - h * 60);
    if (m === 60) return `${h + 1} h`;
    return m === 0 ? `${h} h` : `${h} h ${m} min`;
  }
  return plain(`${dec1loose.format(min)} min`);
}

/** 0.801 → "80%". */
export function formatPercent(share: number): string {
  return plain(`${int.format(Math.round(share * 100))}%`);
}

/** "69%" quando piso e teto arredondam igual; senão "69 a 93%". */
export function formatPercentRange(floor: number, ceiling: number): string {
  const lo = Math.round(floor * 100);
  const hi = Math.round(ceiling * 100);
  return lo === hi ? plain(`${int.format(lo)}%`) : plain(`${int.format(lo)} a ${int.format(hi)}%`);
}

/** Execuções por mês: 1 casa abaixo de 100 ("21,7", para a conta bater com o resultado), inteiro depois ("2.100"). */
export function formatRuns(runs: number): string {
  return plain(runs < 100 ? dec1loose.format(runs) : int.format(runs));
}

/**
 * "1.234,56" → 1234.56; "12,5" → 12.5; "1.234" → 1234; "12.5" → 12.5.
 * Lixo → null. Vazio → null.
 */
export function parseDecimalPtBR(input: string): number | null {
  const s = input.replace(/R\$|\s/g, "");
  if (s === "") return null;
  let normalized: string;
  if (s.includes(",")) {
    if (!/^\d{1,3}(\.\d{3})*,\d+$|^\d+,\d+$/.test(s)) return null;
    normalized = s.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    normalized = s.replace(/\./g, "");
  } else if (/^\d+(\.\d+)?$/.test(s)) {
    normalized = s;
  } else {
    return null;
  }
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

/**
 * Real em número de manchete: "R$ 850", "R$ 8,5 mil", "R$ 21 mil", "R$ 1,2 milhão". Arredonda para
 * baixo do que se lê, nunca inventa casa.
 */
export function formatBRLShort(n: number): string {
  const v = Math.max(0, n);
  if (v < 1000) return `R$ ${int.format(Math.round(v / 10) * 10)}`;
  if (v < 10_000) return `R$ ${dec1loose.format(Math.round(v / 100) / 10)} mil`;
  if (v < 1_000_000) return `R$ ${int.format(Math.round(v / 1000))} mil`;
  const m = Math.round(v / 100_000) / 10;
  return `R$ ${dec1loose.format(m)} ${m < 2 ? "milhão" : "milhões"}`;
}

/** "R$ 21 mil a R$ 31 mil"; pontas iguais depois de arredondar viram uma só. */
export function formatBRLRange(low: number, high: number): string {
  const a = formatBRLShort(low);
  const b = formatBRLShort(high);
  return a === b ? b : `${a} a ${b}`;
}

/** "7 a 10 salários", "0,4 a 0,8 salário": inteiro a partir de 2, uma casa abaixo. */
export function formatCountRange(low: number, high: number, one: string, many: string): string {
  const f = (n: number) => (n >= 2 ? int.format(Math.floor(n)) : dec1loose.format(Math.floor(n * 10) / 10));
  const a = f(low);
  const b = f(high);
  const word = high >= 2 ? many : one;
  return a === b ? `${b} ${word}` : `${a} a ${b} ${word}`;
}
