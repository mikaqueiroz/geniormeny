import { create } from 'zustand';
import type { Papel } from '../types/database';

interface UnidadeState {
  unidade_id: string | null;
  papel: Papel | null;
  /** Existe uma sessão de auth ativa (independente de já termos resolvido a unidade). */
  autenticado: boolean;
  carregando: boolean;
  erro: string | null;
  definirSessao: (dados: { unidade_id: string; papel: Papel }) => void;
  definirSemSessao: () => void;
  definirCarregando: (carregando: boolean) => void;
  definirErro: (erro: string | null) => void;
  limpar: () => void;
}

export const useUnidadeStore = create<UnidadeState>((set) => ({
  unidade_id: null,
  papel: null,
  autenticado: false,
  carregando: true,
  erro: null,
  definirSessao: (dados) =>
    set({ unidade_id: dados.unidade_id, papel: dados.papel, autenticado: true, carregando: false, erro: null }),
  definirSemSessao: () => set({ unidade_id: null, papel: null, autenticado: false, carregando: false, erro: null }),
  definirCarregando: (carregando) => set({ carregando }),
  definirErro: (erro) => set({ erro, autenticado: true, carregando: false }),
  limpar: () => set({ unidade_id: null, papel: null, autenticado: false, carregando: false, erro: null }),
}));
