/**
 * Formato do chamado para o Mac (GET /api/service/chamados): sem print e, só nos tipos de luta, com o `atletaId`
 * de quem pediu (o mesmo de /api/service/atletas), para a luta subir para o aluno certo. Lista permitida: tipo novo
 * de chamado não expõe o aluno até entrar aqui.
 */
export const TIPOS_COM_ATLETA: readonly string[] = ['luta_nao_encontrada', 'problema_luta'];

export function chamadoParaServico<T extends { tipo: string; temPrint: boolean }>(chamado: T, userId: string) {
  const { temPrint, ...resto } = chamado;
  void temPrint;
  return { ...resto, atletaId: TIPOS_COM_ATLETA.includes(chamado.tipo) ? userId : null };
}
