import { db } from './db.js';
import { PRAZO_VISTORIA_MAX, PRAZO_VISTORIA_MIN } from '../servicos.js';

export const CHAVE_PRAZO_VISTORIA = 'vistoria_prazo_dias_uteis';

/** Prazo salvo (dias úteis) ou null se ninguém salvou ainda (vale o padrão antigo: 3 dias corridos). */
export async function obterPrazoVistoriaUteis(cliente = db) {
  try {
    const r = await cliente.configuracaoSistema.findUnique({ where: { chave: CHAVE_PRAZO_VISTORIA } });
    const n = r ? Number(r.valor) : NaN;
    return Number.isInteger(n) && n >= PRAZO_VISTORIA_MIN && n <= PRAZO_VISTORIA_MAX ? n : null;
  } catch {
    return null; // tabela ainda não existe (migration pendente): mantém o comportamento atual
  }
}

export async function salvarPrazoVistoriaUteis(valor, cliente = db) {
  return cliente.configuracaoSistema.upsert({
    where: { chave: CHAVE_PRAZO_VISTORIA },
    create: { chave: CHAVE_PRAZO_VISTORIA, valor: String(valor) },
    update: { valor: String(valor) }
  });
}
