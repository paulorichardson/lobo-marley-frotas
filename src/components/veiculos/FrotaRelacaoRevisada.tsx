import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  agruparRelacaoRevisada,
  situacaoConsolidada,
  type RelacaoRevisadaItem,
} from "@/lib/frota-revisada";

interface Props {
  registros: RelacaoRevisadaItem[];
}

export function FrotaRelacaoRevisada({ registros }: Props) {
  const [grupo, setGrupo] = useState("frota");
  const [busca, setBusca] = useState("");
  const [secretaria, setSecretaria] = useState("todas");
  const grupos = useMemo(() => agruparRelacaoRevisada(registros), [registros]);
  const secretarias = useMemo(
    () =>
      Array.from(new Set(registros.map((item) => item.secretaria))).sort((a, b) =>
        a.localeCompare(b, "pt-BR"),
      ),
    [registros],
  );

  const filtrar = (items: RelacaoRevisadaItem[]) => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    return items.filter((item) => {
      if (secretaria !== "todas" && item.secretaria !== secretaria) return false;
      if (!termo) return true;
      return `${item.placa ?? ""} ${item.descricao} ${item.situacao}`
        .toLocaleLowerCase("pt-BR")
        .includes(termo);
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Relação revisada da frota</h2>
        <p className="text-sm text-muted-foreground">
          Visão oficial por secretaria, separada do cadastro operacional.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <ResumoGrupo titulo="No controle" quantidade={grupos.contagens.controle} />
        <ResumoGrupo
          titulo="Fora de circulação"
          quantidade={grupos.contagens.foraCirculacao}
          destaque
        />
        <ResumoGrupo titulo="Pendentes para conferir" quantidade={grupos.contagens.pendentes} />
        <ResumoGrupo titulo="Baixas" quantidade={grupos.contagens.baixas} />
      </div>

      <Card className="p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por placa, veículo ou situação"
            className="pl-9"
          />
        </div>
        <Select value={secretaria} onValueChange={setSecretaria}>
          <SelectTrigger className="md:w-72">
            <SelectValue placeholder="Todas as secretarias" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas as secretarias</SelectItem>
            {secretarias.map((nome) => (
              <SelectItem key={nome} value={nome}>
                {nome}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Card>

      <Tabs value={grupo} onValueChange={setGrupo} className="space-y-4">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="frota">Frota ({grupos.contagens.frota})</TabsTrigger>
          <TabsTrigger value="pendentes">
            Pendentes para conferir ({grupos.contagens.pendentes})
          </TabsTrigger>
          <TabsTrigger value="baixas">Baixas ({grupos.contagens.baixas})</TabsTrigger>
        </TabsList>
        <TabsContent value="frota">
          <TabelaRelacao
            items={filtrar(grupos.frota)}
            descricaoVazia="Nenhum veículo da frota corresponde aos filtros."
          />
        </TabsContent>
        <TabsContent value="pendentes">
          <TabelaRelacao
            items={filtrar(grupos.pendentes)}
            descricaoVazia="Nenhuma pendência corresponde aos filtros."
          />
        </TabsContent>
        <TabsContent value="baixas">
          <TabelaRelacao
            items={filtrar(grupos.baixas)}
            descricaoVazia="Nenhuma baixa corresponde aos filtros."
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ResumoGrupo({
  titulo,
  quantidade,
  destaque = false,
}: {
  titulo: string;
  quantidade: number;
  destaque?: boolean;
}) {
  return (
    <Card className="p-3">
      <p className="text-xs text-muted-foreground">{titulo}</p>
      <p className={destaque ? "text-2xl font-bold text-destructive" : "text-2xl font-bold"}>
        {quantidade}
      </p>
    </Card>
  );
}

function TabelaRelacao({
  items,
  descricaoVazia,
}: {
  items: RelacaoRevisadaItem[];
  descricaoVazia: string;
}) {
  if (items.length === 0) {
    return <Card className="p-8 text-center text-sm text-muted-foreground">{descricaoVazia}</Card>;
  }

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-48">Secretaria</TableHead>
            <TableHead className="min-w-32">Placa</TableHead>
            <TableHead className="min-w-64">Detalhamento do veículo</TableHead>
            <TableHead className="min-w-44">Situação consolidada</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const fora = item.grupo === "fora_circulacao";
            return (
              <TableRow key={item.chave} className={fora ? "bg-destructive/5" : undefined}>
                <TableCell>{item.secretaria}</TableCell>
                <TableCell className="font-mono font-semibold">{item.placa || "—"}</TableCell>
                <TableCell>{item.descricao}</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={fora ? "border-destructive/40 text-destructive" : undefined}
                  >
                    {situacaoConsolidada(item)}
                  </Badge>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
