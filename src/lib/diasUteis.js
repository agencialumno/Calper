// Dias úteis = segunda a sexta. Feriados NÃO são considerados (não há lista de feriados no projeto).
const paraUtc = (iso) => {
  const [a, m, d] = String(iso).split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d));
};

/** A data AAAA-MM-DD cai de segunda a sexta? */
export function ehDiaUtil(iso) {
  const dia = paraUtc(iso).getUTCDay();
  return dia >= 1 && dia <= 5;
}

/** Soma n dias úteis a uma data AAAA-MM-DD (n = 0 devolve a própria data). Contagem começa no dia seguinte. */
export function somarDiasUteis(iso, n) {
  const dt = paraUtc(iso);
  let faltam = Math.max(0, Math.trunc(n));
  while (faltam > 0) {
    dt.setUTCDate(dt.getUTCDate() + 1);
    const dia = dt.getUTCDay();
    if (dia !== 0 && dia !== 6) faltam--;
  }
  return dt.toISOString().slice(0, 10);
}
