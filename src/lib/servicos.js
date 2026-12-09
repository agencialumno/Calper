import { somarDiasUteis } from './diasUteis.js';
// Serviços que o cliente pode agendar. O serviço de um agendamento é o seu TipoEvento (slug): não há coluna "serviço".
// Entrega de chaves continua sendo o padrão, para não mudar o comportamento de quem não escolhe nada.
export const SERVICOS = {
  'entrega-chaves': { slug: 'entrega-chaves', valor: 'entrega-chaves', rotulo: 'Entrega de chaves', minusculo: 'entrega de chaves', artigo: 'a' },
  vistoria: { slug: 'vistoria', valor: 'vistoria', rotulo: 'Vistoria', minusculo: 'vistoria', artigo: 'a' }
};

export const SERVICO_PADRAO = 'entrega-chaves';
export const SLUG_VISTORIA = 'vistoria';
/** Ordem do dropdown "Serviço" (Vistoria primeiro na leitura do cliente; o padrão selecionado continua a entrega). */
export const LISTA_SERVICOS = [SERVICOS.vistoria, SERVICOS['entrega-chaves']];

/** Valor vindo de formulário/URL → serviço válido (qualquer outra coisa cai no padrão). */
export function servicoValido(valor) {
  return Object.hasOwn(SERVICOS, String(valor ?? '')) ? String(valor) : SERVICO_PADRAO;
}

export const slugDoServico = (servico) => SERVICOS[servicoValido(servico)].slug;
export const rotuloDoServico = (servico) => SERVICOS[servicoValido(servico)].rotulo;
/** O slug do TipoEvento é o próprio valor do serviço. */
export const servicoDoSlug = (slug) => servicoValido(slug);

/**
 * Blocos em que cada serviço pode ser agendado — o único lugar que define isso. Vistoria é só do Bloco 3.
 * `null` = sem restrição de bloco. Entrega de chaves: sem restrição, exceto os blocos de BLOCOS_BLOQUEADOS_POR_SERVICO
 * (o Bloco 3 ainda não tem entrega de chaves; os testes e2e da entrega usam os blocos 8 e 9, por isso não é "só Bloco 2").
 * Os números de unidade se repetem entre blocos: tudo que usa o mapa compara bloco + número, nunca só o número.
 */
export const BLOCOS_POR_SERVICO = {
  'entrega-chaves': null,
  vistoria: ['3']
};

export const BLOCOS_BLOQUEADOS_POR_SERVICO = {
  'entrega-chaves': ['3'],
  vistoria: []
};

export const MENSAGEM_BLOCO3_ENTREGA = 'Ainda não é possível agendar a entrega de chaves para o Bloco 3.';
export const AVISO_BLOCO_VISTORIA = 'A vistoria está disponível apenas para o Bloco 3.';

/** A unidade (com `bloco`) pode receber esse serviço? */
export function blocoPermitido(servico, bloco) {
  const sv = servicoValido(servico);
  const b = String(bloco ?? '').trim();
  const blocos = BLOCOS_POR_SERVICO[sv];
  return (!blocos || blocos.includes(b)) && !BLOCOS_BLOQUEADOS_POR_SERVICO[sv].includes(b);
}

/** Antecedência mínima (dias de calendário) para o cliente agendar vistoria na página pública. Entrega de chaves não usa. */
export const ANTECEDENCIA_MINIMA_VISTORIA_DIAS = 3;
export const MENSAGEM_ANTECEDENCIA_VISTORIA = `A vistoria deve ser agendada com no mínimo ${ANTECEDENCIA_MINIMA_VISTORIA_DIAS} dias de antecedência.`;

/** Faixa do prazo configurável (dias úteis). */
export const PRAZO_VISTORIA_MIN = 0;
export const PRAZO_VISTORIA_MAX = 15;

/** Valor válido (inteiro 0–15) ou null. */
export function validarPrazoVistoriaUteis(valor) {
  const texto = String(valor ?? '').trim();
  const n = Number(texto);
  return texto !== '' && Number.isInteger(n) && n >= PRAZO_VISTORIA_MIN && n <= PRAZO_VISTORIA_MAX ? n : null;
}

/** Mensagem ao cliente. Com prazo configurado cita dias úteis; sem ele, mantém a mensagem antiga. */
export function mensagemAntecedenciaVistoria(prazoUteis = null) {
  if (prazoUteis === null || prazoUteis === undefined) return MENSAGEM_ANTECEDENCIA_VISTORIA;
  return prazoUteis === 0
    ? 'A vistoria não pode ser agendada para uma data anterior a hoje.'
    : `A vistoria deve ser agendada com no mínimo ${prazoUteis} ${prazoUteis === 1 ? 'dia útil' : 'dias úteis'} de antecedência.`;
}

/**
 * Primeiro dia permitido (AAAA-MM-DD) = hoje em America/Sao_Paulo + antecedência.
 * prazoUteis null/undefined = padrão antigo (3 dias corridos); número = esse tanto de dias úteis (seg–sex, sem feriados).
 */
export function dataMinimaVistoria(agora = new Date(), prazoUteis = null) {
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(agora);
  if (prazoUteis !== null && prazoUteis !== undefined) return somarDiasUteis(hoje, prazoUteis);
  const [a, m, d] = hoje.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d + ANTECEDENCIA_MINIMA_VISTORIA_DIAS)).toISOString().slice(0, 10);
}

/** A data (AAAA-MM-DD) respeita a antecedência mínima da vistoria? */
export const respeitaAntecedenciaVistoria = (data, agora = new Date(), prazoUteis = null) =>
  String(data) >= dataMinimaVistoria(agora, prazoUteis);
