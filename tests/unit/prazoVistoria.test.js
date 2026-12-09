import { describe, it, expect } from 'vitest';
import { ehDiaUtil, somarDiasUteis } from '../../src/lib/diasUteis.js';
import {
  dataMinimaVistoria,
  respeitaAntecedenciaVistoria,
  mensagemAntecedenciaVistoria,
  validarPrazoVistoriaUteis,
  MENSAGEM_ANTECEDENCIA_VISTORIA
} from '../../src/lib/servicos.js';
import { permissaoNoCaminho, podeEditar } from '../../src/lib/perfis.js';

describe('dias úteis', () => {
  it('seg–sex são úteis; sáb e dom não', () => {
    expect(ehDiaUtil('2026-11-16')).toBe(true); // segunda
    expect(ehDiaUtil('2026-11-20')).toBe(true); // sexta
    expect(ehDiaUtil('2026-11-21')).toBe(false); // sábado
    expect(ehDiaUtil('2026-11-22')).toBe(false); // domingo
  });
  it('soma pulando fim de semana', () => {
    expect(somarDiasUteis('2026-11-17', 0)).toBe('2026-11-17');
    expect(somarDiasUteis('2026-11-17', 2)).toBe('2026-11-19'); // ter + 2 = qui
    expect(somarDiasUteis('2026-11-19', 3)).toBe('2026-11-24'); // qui + 3 = ter
    expect(somarDiasUteis('2026-11-20', 1)).toBe('2026-11-23'); // sex + 1 = seg
    expect(somarDiasUteis('2026-11-21', 1)).toBe('2026-11-23'); // sáb + 1 = seg
    expect(somarDiasUteis('2026-11-17', 10)).toBe('2026-12-01');
  });
});

describe('prazo da vistoria configurado', () => {
  const agora = new Date('2026-11-19T15:00:00Z'); // quinta, 19 em São Paulo
  it('sem registro (null): padrão antigo, 3 dias corridos', () => {
    expect(dataMinimaVistoria(agora)).toBe('2026-11-22');
    expect(dataMinimaVistoria(agora, null)).toBe('2026-11-22');
    expect(mensagemAntecedenciaVistoria(null)).toBe(MENSAGEM_ANTECEDENCIA_VISTORIA);
  });
  it('com valor: dias úteis', () => {
    expect(dataMinimaVistoria(agora, 3)).toBe('2026-11-24');
    expect(respeitaAntecedenciaVistoria('2026-11-23', agora, 3)).toBe(false);
    expect(respeitaAntecedenciaVistoria('2026-11-24', agora, 3)).toBe(true);
    expect(dataMinimaVistoria(agora, 0)).toBe('2026-11-19');
  });
  it('mensagem cita dias úteis', () => {
    expect(mensagemAntecedenciaVistoria(5)).toContain('5 dias úteis');
    expect(mensagemAntecedenciaVistoria(1)).toContain('1 dia útil');
  });
  it('valida faixa 0–15 inteira', () => {
    expect(validarPrazoVistoriaUteis('0')).toBe(0);
    expect(validarPrazoVistoriaUteis('15')).toBe(15);
    for (const v of ['16', '-1', '2.5', '', 'abc', null]) expect(validarPrazoVistoriaUteis(v)).toBeNull();
  });
});

describe('permissão do prazo', () => {
  it('admin e supervisor editam; colaborador não', () => {
    expect(podeEditar('admin')).toBe(true);
    expect(podeEditar('supervisor')).toBe(true);
    expect(podeEditar('colaborador')).toBe(false);
    expect(permissaoNoCaminho('colaborador', 'POST', '/admin/agenda-vistoria')).toBe('somente-leitura');
    expect(permissaoNoCaminho('supervisor', 'POST', '/admin/agenda-vistoria')).toBe('ok');
  });
});
