import { Comprovante2 } from "../../types";
import { useComprovantes } from "@/app/Contexto/ComprovanteContext";
import EditarComprovante from "../EditarComprovante/EditarComprovante";
import React, { useState } from "react";
import { LuArrowLeftRight, LuMinus } from "react-icons/lu";
import { MesSelecionadoFlutuante } from "../MesSelecionadoFlutuante/MesSelecionadoFlutuante";

interface Props {
  comprovantes: Record<string, Comprovante2[]>;
}

const ListaComprovantes = ({ comprovantes }: Props) => {
  const {
    loadingComprovantes,
    apagarComprovante,
    mesAno,
    nomeDoMes,
    anoMesSelecionado,
  } = useComprovantes();

  const [dadosComprovante, setDadosComprovante] = useState<Comprovante2 | null>(
    null,
  );

  const grupos = Object.entries(comprovantes || {}).sort(
    ([diaA], [diaB]) => Number(diaA) - Number(diaB),
  );

  if (loadingComprovantes) {
    return (
      <div className="timeline-estado">
        <p>Carregando comprovantes...</p>
      </div>
    );
  }

  if (!mesAno) {
    return (
      <div className="timeline-estado">
        Selecione o ano e o mês para exibir os comprovantes.
      </div>
    );
  }

  if (!grupos.length) {
    return (
      <div className="timeline-estado">
        Nenhum comprovante encontrado para o mês de{" "}
        <strong>{nomeDoMes(anoMesSelecionado.mes)}</strong>.
      </div>
    );
  }

  const estiloBanco = (item: Comprovante2) => {
    switch (item.cartaoComprovante) {
      case "Caixa":
        return "banco-caixa";
      case "Banestes":
        return "banco-banestes";
      case "Bradesco":
        return "banco-bradesco";
      default:
        return "banco-padrao";
    }
  };

  const valorTotalDoDia = (itens: Comprovante2[]) => {
    return itens.reduce((total, item) => total + Number(item.valorComprovante), 0);
  };

  const formatarMoeda = (valor: number) =>
    Number(valor).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  return (
    <>
      <MesSelecionadoFlutuante />

      <div className="timeline-container">
        {grupos.map(([data, itens], index) => {
          const isLast = index === grupos.length - 1;
          const diaFormatado = String(data).padStart(2, "0");
          const totalDia = valorTotalDoDia(itens);

          return (
            <div
              key={data}
              className={`timeline-linha ${isLast ? "timeline-linha--ultima" : ""}`}
            >
              <div className="timeline-trilho">
                <span className="timeline-bolinha">{diaFormatado}</span>
              </div>

              <div className="timeline-conteudo">
                <div className="timeline-topo-dia">
                  <span className="timeline-rotulo-dia">Dia {diaFormatado}</span>
                  <span className="timeline-subtotal-dia">
                    Total do dia: <strong>{formatarMoeda(totalDia)}</strong>
                  </span>
                </div>

                <div className="timeline-card-grupo">
                  {itens.map((item) => (
                    <div
                      key={item.idComprovante}
                      className={`timeline-item ${estiloBanco(item)}`}
                    >
                      <div className="timeline-item-info">
                        <p className="timeline-motivo">{item.motivoComprovante}</p>
                        <div className="timeline-meta">
                          <span>{item.usuarioComprovante}</span>
                          {item.cartaoComprovante && (
                            <>
                              <span>•</span>
                              <span>{item.cartaoComprovante}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="timeline-item-direita">
                        <span className="timeline-valor">
                          {formatarMoeda(item.valorComprovante)}
                        </span>

                        <div className="timeline-acoes">
                          <button
                            type="button"
                            title="Editar comprovante"
                            aria-label="Editar comprovante"
                            onClick={() => setDadosComprovante({ ...item })}
                            className="timeline-btn timeline-btn--editar"
                          >
                            <LuArrowLeftRight size={17} />
                          </button>

                          <button
                            type="button"
                            title="Remover comprovante"
                            aria-label="Remover comprovante"
                            onClick={() =>
                              apagarComprovante(
                                item.idComprovante,
                                item.data,
                                item.nomeArquivo,
                              )
                            }
                            className="timeline-btn timeline-btn--remover"
                          >
                            <LuMinus size={17} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        <EditarComprovante
          itemSelecionado={dadosComprovante}
          onClose={() => setDadosComprovante(null)}
        />
      </div>
    </>
  );
};

export default ListaComprovantes;