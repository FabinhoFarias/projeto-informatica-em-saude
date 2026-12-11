import Link from "next/link";

const availability = [
  {
    item: "Cadastro de imóveis atribuídos",
    status: "Disponível",
    detail:
      "A lista inclui imóveis com visita e imóveis ainda sem registro de visita.",
  },
  {
    item: "Fichas de visita da demonstração",
    status: "Disponível",
    detail: "Há registros fictícios entre 17 e 22 de novembro de 2026.",
  },
  {
    item: "Imóveis sem visita no ciclo",
    status: "Disponível",
    detail:
      "São apresentados como “Sem visita” na listagem operacional do ACE.",
  },
  {
    item: "Relatórios de outros períodos",
    status: "Pode não haver registros",
    detail:
      "Os relatórios são derivados das fichas disponíveis; períodos sem fichas retornam sem movimento.",
  },
  {
    item: "Banco de dados permanente",
    status: "Ainda não integrado",
    detail:
      "A demonstração usa dados mockados servidos pela API. Alterações podem não persistir após reiniciar o serviço.",
  },
];

export default function PublicDocsPage() {
  return (
    <main className="min-h-screen bg-background-color px-4 py-10 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="text-sm font-semibold text-emerald-800 hover:underline"
        >
          ← Início do VIGIA+
        </Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">
          Documentação pública · demonstração
        </p>
        <h1 className="mt-2 text-3xl font-bold">Disponibilidade dos dados</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
          Esta página explica quais informações estão representadas no ambiente
          de demonstração e onde podem ser consultadas. Ela não exibe fichas,
          nomes de usuários nem dados pessoais.
        </p>

        <section className="mt-8 overflow-hidden border border-slate-200 bg-white">
          <h2 className="border-b border-slate-200 px-5 py-4 text-lg font-semibold">
            Fontes e cobertura da demonstração
          </h2>
          <ul className="divide-y divide-slate-200">
            {availability.map((entry) => (
              <li
                key={entry.item}
                className="grid gap-2 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_12rem] sm:items-start"
              >
                <div>
                  <h3 className="font-semibold">{entry.item}</h3>
                  <p className="mt-1 text-sm leading-5 text-slate-600">
                    {entry.detail}
                  </p>
                </div>
                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${entry.status === "Disponível" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}
                >
                  {entry.status}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-5 text-xs leading-5 text-slate-500">
          Os dados demonstrativos não representam registros reais de moradores
          ou ações da prefeitura. O acesso às fichas operacionais continua
          protegido por autenticação.
        </p>
        <Link
          href="/docs/api"
          className="mt-6 inline-flex min-h-11 items-center border border-emerald-800 px-5 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
        >
          Explorar documentação da API
        </Link>
        <Link
          href="/login"
          className="ml-3 mt-6 inline-flex min-h-11 items-center bg-emerald-800 px-5 text-sm font-semibold text-white hover:bg-emerald-900"
        >
          Entrar na plataforma
        </Link>
      </div>
    </main>
  );
}
