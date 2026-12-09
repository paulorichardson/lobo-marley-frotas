import { describe, expect, it } from "vitest";
import {
  agruparRelacaoRevisada,
  situacaoConsolidada,
  veiculoDisponivelParaNovaOperacao,
  veiculoVisivelNaListaOperacional,
  type RelacaoRevisadaItem,
} from "./frota-revisada";

function item(
  chave: string,
  grupo: RelacaoRevisadaItem["grupo"],
  ordem: number,
): RelacaoRevisadaItem {
  return {
    empresa_id: "00000000-0000-0000-0000-000000000001",
    chave,
    secretaria: "Secretaria de teste",
    placa: `TESTE${ordem}`,
    descricao: `Veículo fictício ${ordem}`,
    situacao: grupo === "pendente" ? "Pendente de conferência" : "Em circulação",
    grupo,
    ordem,
    fonte: "dados sintéticos de teste",
    atualizado_em: "2026-01-01T00:00:00Z",
  };
}

describe("separação da relação revisada", () => {
  it("mantém as 14 pendências fora da Frota e em seção própria", () => {
    const registros = [
      item("controle-1", "controle", 1),
      item("fora-1", "fora_circulacao", 2),
      ...Array.from({ length: 14 }, (_, indice) =>
        item(`pendente-${indice + 1}`, "pendente", indice + 3),
      ),
      item("baixa-1", "baixa", 17),
    ];

    const grupos = agruparRelacaoRevisada(registros);

    expect(grupos.contagens).toEqual({
      controle: 1,
      foraCirculacao: 1,
      pendentes: 14,
      baixas: 1,
      frota: 2,
    });
    expect(grupos.frota.map((registro) => registro.chave)).toEqual(["controle-1", "fora-1"]);
    expect(grupos.pendentes).toHaveLength(14);
    expect(grupos.frota.some((registro) => registro.grupo === "pendente")).toBe(false);
    expect(grupos.baixas.map((registro) => registro.chave)).toEqual(["baixa-1"]);
  });

  it("mantém a ordem externa ao reunir controle e fora de circulação na Frota", () => {
    const grupos = agruparRelacaoRevisada([
      item("controle-2", "controle", 2),
      item("fora-1", "fora_circulacao", 1),
      item("controle-3", "controle", 3),
    ]);

    expect(grupos.frota.map((registro) => registro.chave)).toEqual([
      "fora-1",
      "controle-2",
      "controle-3",
    ]);
  });

  it("consolida somente o grupo fora_circulacao como Fora de circulação", () => {
    expect(situacaoConsolidada(item("fora", "fora_circulacao", 1))).toBe("Fora de circulação");
    expect(situacaoConsolidada(item("controle", "controle", 2))).toBe("Em circulação");
  });
});

describe("exclusão do controle revisado nas operações", () => {
  it("esconde locado_excluido e pendente da lista operacional, sem confundir outros Inativos", () => {
    expect(veiculoVisivelNaListaOperacional({ controle_frota_situacao: "locado_excluido" })).toBe(
      false,
    );
    expect(veiculoVisivelNaListaOperacional({ controle_frota_situacao: "pendente" })).toBe(false);
    expect(veiculoVisivelNaListaOperacional({ controle_frota_situacao: "fora_circulacao" })).toBe(
      true,
    );
    expect(veiculoVisivelNaListaOperacional({ controle_frota_situacao: null })).toBe(true);
  });

  it("não oferece locado, pendente ou fora de circulação para nova operação", () => {
    expect(veiculoDisponivelParaNovaOperacao({ controle_frota_situacao: "locado_excluido" })).toBe(
      false,
    );
    expect(veiculoDisponivelParaNovaOperacao({ controle_frota_situacao: "pendente" })).toBe(false);
    expect(veiculoDisponivelParaNovaOperacao({ controle_frota_situacao: "fora_circulacao" })).toBe(
      false,
    );
    expect(veiculoDisponivelParaNovaOperacao({ controle_frota_situacao: null })).toBe(true);
  });
});
