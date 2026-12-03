import React, { useState, useEffect } from "react";
import ModalDrawer from "../ModalDrawer/ModalDrawer";
import { useComprovantes } from "@/app/Contexto/ComprovanteContext";
import { Comprovante2 } from "../../types";
import { apiFetch } from "@/app/lib/apiFetch"; // ajuste o caminho se o seu apiFetch estiver em outro lugar

interface EditarComprovanteProps {
  itemSelecionado: Comprovante2 | null;
  onClose: () => void;
}

const MOTIVOS = [
  "Conta de Água",
  "Conta de Internet",
  "Conta de Luz",
  "Conta de Telefone",
  "Corte de Cabelo",
  "Email",
  "Farmácia",
  "Gás",
  "Iptu",
  "Jardim da Paz",
  "Outros",
  "Plano de Saúde",
  "Ração",
  "Supermercado",
  "Salário Gustavo",
];

const CARTOES = ["Banestes", "Caixa", "Bradesco"];

export default function EditarComprovante({
  itemSelecionado,
  onClose,
}: EditarComprovanteProps) {
  const { fetchDataComprovantes } = useComprovantes();

  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingText] = useState("Atualizando...");

  useEffect(() => {
    if (itemSelecionado) {
      const frame = requestAnimationFrame(() => {
        setIsOpen(true);
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [itemSelecionado]);

  const handleFecharAnimado = () => {
    setIsOpen(false);
    const timer = setTimeout(() => {
      onClose();
    }, 250);
    return () => clearTimeout(timer);
  };

  const handleEditarSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
    id: string | number,
  ) => {
    e.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(e.currentTarget);
    const dataComprovante = formData.get("dataComprovante") as string;

    setIsSubmitting(true);
    try {
      const response = await apiFetch(
        `/Routes/Comprovantes/EditarComprovante/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            data: {
              idComprovante: id,
              dataComprovante,
              usuarioComprovante: formData.get("usuarioComprovante"),
              cartaoComprovante: formData.get("cartaoComprovante"),
              motivoComprovante: formData.get("motivoComprovante"),
              valorComprovante: formData.get("valorComprovante"),
            },
          }),
        },
      );

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.erro || "Erro ao editar comprovante.");
      }

      if (dataComprovante) {
        const [ano, mes] = dataComprovante.split("-");
        await fetchDataComprovantes(ano, mes);
      }

      handleFecharAnimado();
    } catch (error) {
      console.error("Erro ao editar comprovante:", error);
      alert((error as Error).message || "Falha ao atualizar comprovante.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!itemSelecionado) {
    return null;
  }

  return (
    <ModalDrawer
      isOpen={isOpen}
      onClose={handleFecharAnimado}
      loading={isSubmitting}
      titulo="Editar Comprovante"
    >
      <form
        key={itemSelecionado.idComprovante}
        onSubmit={(e) => handleEditarSubmit(e, itemSelecionado.idComprovante)}
        className="drawer-form"
      >
        <div className="drawer-form-grupo">
          <label htmlFor="dataComprovante" className="drawer-form-label">
            Data
          </label>
          <input
            id="dataComprovante"
            type="date"
            name="dataComprovante"
            defaultValue={
              itemSelecionado.data ? itemSelecionado.data.slice(0, 10) : ""
            }
            required
            disabled={isSubmitting}
            className="drawer-form-input"
          />
        </div>

        <div className="drawer-form-grupo">
          <label htmlFor="usuarioComprovante" className="drawer-form-label">
            Responsável
          </label>
          <input
            id="usuarioComprovante"
            type="text"
            name="usuarioComprovante"
            placeholder="Usuário responsável"
            required
            defaultValue={itemSelecionado.usuarioComprovante}
            disabled
            className="drawer-form-input"
          />
        </div>

        <div className="drawer-form-grupo">
          <label htmlFor="cartaoComprovante" className="drawer-form-label">
            Cartão / Banco
          </label>
          <input
            id="cartaoComprovante"
            type="text"
            name="cartaoComprovante"
            placeholder="Selecione ou digite o cartão..."
            list="lista-cartoes"
            required
            defaultValue={itemSelecionado.cartaoComprovante}
            autoComplete="off"
            disabled={isSubmitting}
            onFocus={(e) => e.target.select()}
            className="drawer-form-input"
          />
          <datalist id="lista-cartoes">
            {CARTOES.map((cartao) => (
              <option key={cartao} value={cartao} />
            ))}
          </datalist>
        </div>

        <div className="drawer-form-grupo">
          <label htmlFor="motivoComprovante" className="drawer-form-label">
            Motivo / Categoria
          </label>
          <input
            id="motivoComprovante"
            type="text"
            name="motivoComprovante"
            placeholder="Selecione ou digite o motivo..."
            list="lista-motivos"
            required
            defaultValue={itemSelecionado.motivoComprovante}
            disabled={isSubmitting}
            className="drawer-form-input"
          />
          <datalist id="lista-motivos">
            {MOTIVOS.map((motivo) => (
              <option key={motivo} value={motivo} />
            ))}
          </datalist>
        </div>

        <div className="drawer-form-grupo">
          <label htmlFor="valorComprovante" className="drawer-form-label">
            Valor (R$)
          </label>
          <input
            id="valorComprovante"
            step="0.01"
            min="0"
            type="number"
            name="valorComprovante"
            placeholder="0,00"
            defaultValue={Number(itemSelecionado.valorComprovante ?? 0).toFixed(
              2,
            )}
            required
            disabled={isSubmitting}
            className="drawer-form-input drawer-form-valor"
          />
        </div>

        {itemSelecionado.linkComprovante && (
          <div className="drawer-form-link-box">
            <span className="drawer-form-label">Link atual</span>
            <a
              href={itemSelecionado.linkComprovante}
              target="_blank"
              rel="noopener noreferrer"
              className="drawer-form-link"
            >
              {itemSelecionado.linkComprovante}
            </a>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="drawer-form-submit"
        >
          {isSubmitting ? loadingText : "Finalizar editação"}
        </button>
      </form>
    </ModalDrawer>
  );
}