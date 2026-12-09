ALTER TABLE public.veiculos
  ADD COLUMN controle_frota_situacao text NULL;

ALTER TABLE public.veiculos
  ADD CONSTRAINT veiculos_controle_frota_situacao_check
  CHECK (
    controle_frota_situacao IS NULL
    OR controle_frota_situacao IN ('locado_excluido', 'fora_circulacao', 'pendente')
  );

CREATE TABLE public.frota_relacao_revisada (
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  chave text NOT NULL,
  secretaria text NOT NULL,
  placa text NULL,
  descricao text NOT NULL,
  situacao text NOT NULL,
  grupo text NOT NULL CHECK (grupo IN ('controle', 'fora_circulacao', 'pendente', 'baixa')),
  ordem integer NOT NULL,
  fonte text NOT NULL,
  atualizado_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (empresa_id, chave)
);

GRANT SELECT ON public.frota_relacao_revisada TO authenticated;
GRANT ALL ON public.frota_relacao_revisada TO service_role;

ALTER TABLE public.frota_relacao_revisada ENABLE ROW LEVEL SECURITY;

CREATE POLICY "frota_relacao_revisada_admin_gestor_select"
ON public.frota_relacao_revisada
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  OR (
    public.has_role(auth.uid(), 'gestor_frota'::public.app_role)
    AND empresa_id = public.get_empresa_id()
  )
);

COMMENT ON COLUMN public.veiculos.controle_frota_situacao IS 'Situação complementar do controle revisado; não substitui o status operacional.';
COMMENT ON TABLE public.frota_relacao_revisada IS 'Relação oficial revisada da frota, carregada externamente por cliente.';