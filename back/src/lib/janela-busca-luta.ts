/**
 * Janela do "Não encontrei minha luta": a busca nas gravações roda de madrugada e só alcança os últimos dias.
 * Datas em AAAA-MM-DD; `hoje` vem no fuso de São Paulo.
 */
export function erroJanelaLuta(data: string, hoje: string, limiteDias: number): string | null {
  if (data > hoje) return 'A data da luta não pode ser no futuro';
  const dias = Math.floor((Date.parse(hoje) - Date.parse(data)) / 86_400_000);
  if (Number.isNaN(dias)) return 'Data da luta inválida';
  if (dias > limiteDias) return `Só dá para pedir a busca de lutas dos últimos ${limiteDias} dias`;
  return null;
}
