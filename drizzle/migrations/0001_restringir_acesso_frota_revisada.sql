REVOKE ALL ON TABLE public.frota_relacao_revisada FROM anon;
REVOKE ALL ON TABLE public.frota_relacao_revisada FROM authenticated;
GRANT SELECT ON public.frota_relacao_revisada TO authenticated;
GRANT ALL ON public.frota_relacao_revisada TO service_role;