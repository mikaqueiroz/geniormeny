import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useUnidadeStore } from '../store/useUnidadeStore';

/**
 * Resolve a unidade_id do usuário autenticado (tabela `usuarios`, vinculada a auth.users)
 * e mantém a sessão sincronizada — todo repositório precisa desse valor para
 * escopar as consultas por unidade (as políticas de RLS já fazem o mesmo no banco).
 */
export function useSessaoUnidade() {
  const definirSessao = useUnidadeStore((estado) => estado.definirSessao);
  const definirSemSessao = useUnidadeStore((estado) => estado.definirSemSessao);
  const definirCarregando = useUnidadeStore((estado) => estado.definirCarregando);
  const definirErro = useUnidadeStore((estado) => estado.definirErro);

  useEffect(() => {
    let cancelado = false;

    async function carregarUsuario(userId: string | undefined) {
      if (!userId) {
        definirSemSessao();
        return;
      }

      definirCarregando(true);
      const { data, error } = await supabase
        .from('usuarios')
        .select('unidade_id, papel')
        .eq('id', userId)
        .maybeSingle();

      if (cancelado) return;

      if (error) {
        definirErro(error.message);
        return;
      }

      if (!data) {
        definirErro('Usuário autenticado, mas sem unidade vinculada.');
        return;
      }

      definirSessao({ unidade_id: data.unidade_id, papel: data.papel });
    }

    supabase.auth.getSession().then(({ data }) => carregarUsuario(data.session?.user.id));

    const { data: assinatura } = supabase.auth.onAuthStateChange((_evento, session) => {
      carregarUsuario(session?.user.id);
    });

    return () => {
      cancelado = true;
      assinatura.subscription.unsubscribe();
    };
  }, [definirSessao, definirCarregando, definirErro]);
}
