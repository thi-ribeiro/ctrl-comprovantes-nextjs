import React, { useEffect, useState } from "react";
import { useComprovantes } from "@/app/Contexto/ComprovanteContext";
import { LuSearch } from "react-icons/lu";

const BarraMesAno = () => {
  const {
    mesAno,
    fetchDataMesesAnos,
    fetchDataComprovantes,
    selecionarAnoMes,
    anoMesSelecionado,
  } = useComprovantes();

  const [anoEscolha, setAnoEscolha] = useState<string>(anoMesSelecionado.ano);

  useEffect(() => {
    fetchDataMesesAnos();

    //console.log("anoMesSelecionado:", anoMesSelecionado);
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anoMesSelecionado.ano]);

  const mesesDoAnoAtual =
    anoEscolha && mesAno && mesAno[anoEscolha] ? mesAno[anoEscolha] : [];

  // Mês ativo derivado (contexto ou o último do ano atual como fallback)
  const mesAtivo =
    anoMesSelecionado.mes ||
    (mesesDoAnoAtual.length > 0
      ? mesesDoAnoAtual[mesesDoAnoAtual.length - 1].num.toString()
      : "");

  const handleAnoChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setAnoEscolha(event.target.value);
  };

  const handleMesChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    selecionarAnoMes(anoMesSelecionado.ano, event.target.value);
    //VERIFICAR DEPOIIS!
  };

  const handleBuscarClick = () => {
    if (!anoEscolha || !mesAtivo) return;
    fetchDataComprovantes(anoEscolha, mesAtivo);
    selecionarAnoMes(anoEscolha, mesAtivo ?? anoMesSelecionado.mes);
  };

  if (!mesAno) {
    return (
      <div className="barra-mes-ano-estado">
        <p>Carregando listagem de anos / meses ...</p>
      </div>
    );
  }

  return (
    <header className="barra-mes-ano-header">
      <div className="barra-mes-ano-conteudo">
        <div className="barra-mes-ano-pilula">
          <select
            id="ano"
            aria-label="Selecione o ano"
            value={anoEscolha}
            onChange={handleAnoChange}
            className="barra-mes-ano-select barra-mes-ano-select--ano"
          >
            <option value="" disabled>
              Ano
            </option>
            {Object.entries(mesAno).map(([ano]) => (
              <option key={ano} value={ano}>
                {ano}
              </option>
            ))}
          </select>

          {anoEscolha && mesAno[anoEscolha] && (
            <select
              id="mes"
              aria-label="Selecione o mês"
              value={mesAtivo}
              onChange={handleMesChange}
              className="barra-mes-ano-select barra-mes-ano-select--mes"
            >
              {mesAno[anoEscolha].map((mes) => (
                <option key={mes.num} value={mes.num}>
                  {mes.nome}
                </option>
              ))}
            </select>
          )}
        </div>

        {anoEscolha && mesAno[anoEscolha] && (
          <button
            type="button"
            title="Buscar comprovantes"
            aria-label="Buscar comprovantes"
            onClick={handleBuscarClick}
            className="barra-mes-ano-buscar"
          >
            <LuSearch size={18} />
          </button>
        )}
      </div>
    </header>
  );
};

export default BarraMesAno;