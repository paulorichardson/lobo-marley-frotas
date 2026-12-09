export type ControleFrotaSituacao = "locado_excluido" | "fora_circulacao" | "pendente";

export type GrupoRelacaoRevisada = "controle" | "fora_circulacao" | "pendente" | "baixa";

export interface VeiculoComControleRevisado {
  controle_frota_situacao: ControleFrotaSituacao | null;
}

export interface RelacaoRevisadaItem {
  empresa_id: string;
  chave: string;
  secretaria: string;
  placa: string | null;
  descricao: string;
  situacao: string;
  grupo: GrupoRelacaoRevisada;
  ordem: number;
  fonte: string;
  atualizado_em: string;
}

/** NULL e fora de circulação continuam visíveis no cadastro operacional. */
export const FILTRO_LISTA_OPERACIONAL =
  "controle_frota_situacao.is.null,controle_frota_situacao.eq.fora_circulacao";

export function veiculoVisivelNaListaOperacional(veiculo: VeiculoComControleRevisado): boolean {
  return (
    veiculo.controle_frota_situacao === null ||
    veiculo.controle_frota_situacao === "fora_circulacao"
  );
}

export function veiculoDisponivelParaNovaOperacao(veiculo: VeiculoComControleRevisado): boolean {
  return veiculo.controle_frota_situacao === null;
}

export function situacaoConsolidada(item: RelacaoRevisadaItem): string {
  return item.grupo === "fora_circulacao" ? "Fora de circulação" : item.situacao;
}

export function agruparRelacaoRevisada(registros: RelacaoRevisadaItem[]) {
  const ordenados = [...registros].sort(
    (a, b) => a.ordem - b.ordem || a.chave.localeCompare(b.chave, "pt-BR"),
  );
  const controle = ordenados.filter((item) => item.grupo === "controle");
  const foraCirculacao = ordenados.filter((item) => item.grupo === "fora_circulacao");
  const pendentes = ordenados.filter((item) => item.grupo === "pendente");
  const baixas = ordenados.filter((item) => item.grupo === "baixa");

  return {
    frota: ordenados.filter(
      (item) => item.grupo === "controle" || item.grupo === "fora_circulacao",
    ),
    controle,
    foraCirculacao,
    pendentes,
    baixas,
    contagens: {
      controle: controle.length,
      foraCirculacao: foraCirculacao.length,
      pendentes: pendentes.length,
      baixas: baixas.length,
      frota: controle.length + foraCirculacao.length,
    },
  };
}
