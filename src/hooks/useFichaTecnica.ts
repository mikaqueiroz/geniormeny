import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getFichaTecnica, salvarFichaTecnica, type FichaTecnicaItemInput } from '../repositories/fichasTecnicas';

export function useFichaTecnica(produto_id: string | undefined) {
  return useQuery({
    queryKey: ['ficha-tecnica', produto_id],
    queryFn: () => getFichaTecnica(produto_id as string),
    enabled: !!produto_id,
  });
}

export function useSalvarFichaTecnica(produto_id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: { rendimento_porcoes: number; modo_preparo?: string | null; itens: FichaTecnicaItemInput[] }) =>
      salvarFichaTecnica(produto_id, dados),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ficha-tecnica', produto_id] }),
  });
}
