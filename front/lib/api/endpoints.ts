import { api } from './client';
import type {
  AdminImage,
  AthleteCategory,
  Chamado,
  DiaContagem,
  PerguntaCortex,
  ResultadoContagem,
  ResumoAjuda,
  ChamadoAdmin,
  ChamadoStatus,
  CategorizeResponse,
  FotoBiblioteca,
  GamificationStats,
  LutaBiblioteca,
  MetricasResumo,
  Plan,
  SportLevel,
  FaixaBelt,
  UserProfile,
  Video,
} from '@/types';

export async function getPlans(): Promise<Plan[]> {
  const { data } = await api.get<Plan[]>('/api/plans');
  return data;
}

export async function getGamificationStats(): Promise<GamificationStats> {
  const { data } = await api.get<GamificationStats>('/api/gamification/stats');
  return data;
}

export async function getAuthMe(): Promise<UserProfile> {
  const { data } = await api.get<UserProfile>('/api/auth/me');
  return data;
}

export async function getVideoFeed(): Promise<Video[]> {
  const { data } = await api.get<Video[]>('/api/videos/feed');
  return data;
}

export async function getVideo(id: string): Promise<Video> {
  const { data } = await api.get<Video>(`/api/videos/${id}`);
  return data;
}

export async function updateProfile(payload: {
  sportLevel?: SportLevel;
  avatarUrl?: string | null;
  belt?: FaixaBelt;
  degree?: number;
  weightKg?: number | null;
  academyName?: string | null;
  name?: string;
  athleteCategory?: AthleteCategory;
  guardianCpf?: string | null;
  guardianName?: string | null;
  birthDate?: string | null;
}): Promise<UserProfile> {
  const { data } = await api.post<UserProfile>('/api/users/profile', payload);
  return data;
}

export async function getProfessorBiblioteca(): Promise<LutaBiblioteca[]> {
  const { data } = await api.get<LutaBiblioteca[]>('/api/professor/biblioteca');
  return data;
}

export async function getProfessorAlunos(): Promise<UserProfile[]> {
  const { data } = await api.get<UserProfile[]>('/api/professor/alunos');
  return data;
}

export async function getProfessorAluno(alunoId: string): Promise<UserProfile> {
  const { data } = await api.get<UserProfile>(`/api/professor/alunos/${alunoId}`);
  return data;
}

export async function getAdminImages(): Promise<AdminImage[]> {
  const { data } = await api.get<AdminImage[]>('/api/admin/images');
  return data;
}

export async function getMetricasAdmin(dias = 30): Promise<MetricasResumo> {
  const { data } = await api.get<MetricasResumo>('/api/admin/metricas', { params: { dias } });
  return data;
}

/** Conta a visita da página; falha em silêncio (contar nunca atrapalha o site). */
export function registrarVisita(pagina: string): void {
  api.post('/api/metricas/visita', { pagina }).catch(() => undefined);
}

export async function categorizeImage(
  imageId: string,
  category: string
): Promise<CategorizeResponse> {
  const { data } = await api.post<CategorizeResponse>('/api/admin/categorize', {
    imageId,
    category,
  });
  return data;
}

/** Biblioteca de replays do aluno — polling enquanto houver PENDENTE/PROCESSANDO */
export async function getBiblioteca(alunoId: string): Promise<LutaBiblioteca[]> {
  const { data } = await api.get<LutaBiblioteca[]>(`/api/biblioteca/${alunoId}`);
  return data;
}

/** Fotos do aluno na biblioteca */
export async function getBibliotecaFotos(alunoId: string): Promise<FotoBiblioteca[]> {
  const { data } = await api.get<FotoBiblioteca[]>(`/api/biblioteca/${alunoId}/fotos`);
  return data;
}

/** Relatar luta que não apareceu na biblioteca */
export async function relatarLutaSumida(payload: {
  horario_aprox: string;
  tatame?: string;
  adversario?: string;
  evento?: string;
  observacao?: string;
}): Promise<{ success: boolean }> {
  const { data } = await api.post<{ success: boolean }>('/api/biblioteca/relatar-luta-sumida', payload);
  return data;
}

/* ------------------------------- chamados ------------------------------- */

export async function relatarProblema(body: { opcao: string; observacao: string; luta?: string | null }): Promise<Chamado> {
  const { data } = await api.post<Chamado>('/api/chamados/problema', body);
  return data;
}

export async function getMeusChamados(): Promise<Chamado[]> {
  const { data } = await api.get<Chamado[]>('/api/chamados/meus');
  return data;
}

export async function getChamadosAdmin(filtro: { status?: string; tipo?: string } = {}): Promise<ChamadoAdmin[]> {
  const { data } = await api.get<ChamadoAdmin[]>('/api/admin/chamados', { params: filtro });
  return data;
}

export async function atualizarChamado(
  id: string,
  body: { status?: ChamadoStatus; resposta?: string | null },
): Promise<Chamado> {
  const { data } = await api.patch<Chamado>(`/api/admin/chamados/${id}`, body);
  return data;
}

export async function getPrintDoChamado(id: string): Promise<string> {
  const { data } = await api.get<Blob>(`/api/chamados/${id}/print`, { responseType: 'blob' });
  return URL.createObjectURL(data);
}

export interface PedidoLuta {
  data: string;
  horario: string;
  tatame: string;
  adversario?: string | null;
  faltaram: number;
  observacao?: string | null;
}

export async function pedirLutaNaoEncontrada(body: PedidoLuta): Promise<Chamado> {
  const { data } = await api.post<Chamado>('/api/chamados/luta', body);
  return data;
}

/* ----------------------------- ajude a melhorar ----------------------------- */

export async function getContagem(): Promise<DiaContagem[]> {
  const { data } = await api.get<DiaContagem[]>('/api/ajuda/contagem');
  return data;
}

export async function responderContagem(body: {
  dia: string;
  encontradas: number;
  resultado: ResultadoContagem;
  quantas: number;
  horarios?: string | null;
}) {
  const { data } = await api.post('/api/ajuda/contagem', body);
  return data;
}

export async function getPerguntasCortex(): Promise<PerguntaCortex[]> {
  const { data } = await api.get<PerguntaCortex[]>('/api/ajuda/perguntas');
  return data;
}

export async function responderPerguntaCortex(id: string, opcao: string): Promise<ResumoAjuda> {
  const { data } = await api.post<ResumoAjuda>(`/api/ajuda/perguntas/${id}/resposta`, { opcao });
  return data;
}

export async function getResumoAjuda(): Promise<ResumoAjuda> {
  const { data } = await api.get<ResumoAjuda>('/api/ajuda/resumo');
  return data;
}

/** Entrega de luta vista pelo admin, com o estado de retirada (Lucas 18/12). */
export interface EntregaAdmin {
  id: number;
  atletaId: string;
  atleta: string;
  data: string;
  entregueEm: string;
  luta: string | null;
  tatame: string | null;
  titulo: string | null;
  versao: number;
  retirada: boolean;
  motivo: string | null;
  retiradaEm: string | null;
  retiradaPor: string | null;
}

export async function getEntregasAdmin(params: { retiradas: boolean; busca?: string }): Promise<EntregaAdmin[]> {
  const { data } = await api.get<EntregaAdmin[]>('/api/admin/entregas', {
    params: { retiradas: params.retiradas ? '1' : '0', ...(params.busca && { busca: params.busca }) },
  });
  return data;
}

export async function definirRetiradaEntrega(id: number, body: { retirada: boolean; motivo?: string }): Promise<void> {
  await api.patch(`/api/admin/entregas/${id}`, body);
}
