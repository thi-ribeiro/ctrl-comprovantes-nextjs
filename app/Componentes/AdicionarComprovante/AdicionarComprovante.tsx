"use client";
import { useSession } from "next-auth/react";
import React, { useState } from "react";
import { HiOutlinePlus } from "react-icons/hi";
import ModalDrawer from "../ModalDrawer/ModalDrawer";
import { useComprovantes } from "@/app/Contexto/ComprovanteContext";
import { uploadFiles } from "@/app/utils/uploadthing";
import { apiFetch } from "@/app/lib/apiFetch";

interface AdicionarComprovanteProps {
  loadingEnd?: boolean;
}

const CARTOES = ["Banestes", "Caixa", "Bradesco"];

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

export default function AdicionarComprovante({
  loadingEnd = false,
}: AdicionarComprovanteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingText, setLoadingText] = useState("Adicionar");

  const {
    fetchDataComprovantes,
    fetchDataMesesAnos,
    selecionarAnoMes,
    anoMesCarregado,
  } = useComprovantes();

  const { data: session } = useSession();
  const nomeUsuario = session?.user?.name ?? "";

  const handleAdicionarSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    const formElement = e.currentTarget;
    const formData = new FormData(formElement);

    const dataComprovanteStr = formData.get("dataComprovante") as string;
    const usuarioComprovante = nomeUsuario;
    const cartaoComprovante = formData.get("cartaoComprovante") as string;
    const motivoComprovante = formData.get("motivoComprovante") as string;
    const valorComprovante = formData.get("valorComprovante") as string;
    const file = formData.get("arquivoComprovante") as File | null;

    if (!file || file.size === 0) {
      alert("Por favor, selecione um arquivo de comprovante.");
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Salva o arquivo no Servidor Local Express (Obrigatório)
      setLoadingText("Copiando para o servidor local...");
      const formDataLocal = new FormData();
      formDataLocal.append("data", dataComprovanteStr);
      formDataLocal.append("comprovante", file);

      const resLocal = await apiFetch(
        "http://192.168.1.14:666/salvar-arquivo",
        {
          method: "POST",
          body: formDataLocal,
        },
      );

      if (!resLocal.ok) {
        throw new Error(
          "Não foi possível salvar no servidor local. Upload cancelado.",
        );
      }

      const jsonLocal = await resLocal.json();
      const nomeArquivoLocal = jsonLocal.nomeArquivo || "";

      console.log(
        "Cópia salva com sucesso no servidor local:",
        nomeArquivoLocal,
      );

      // 2. Backup na Nuvem (Uploadthing)
      setLoadingText("Enviando backup para a nuvem...");
      const uploadRes = await uploadFiles("comprovanteUploader", {
        files: [file],
      });

      if (!uploadRes || uploadRes.length === 0) {
        throw new Error("Falha ao fazer upload de backup para a nuvem.");
      }

      const linkComprovante = uploadRes[0].url;

      // 3. Registo na Base de Dados SQL
      setLoadingText("Salvando no banco SQL...");
      const response = await apiFetch(
        "/Routes/Comprovantes/AdicionarComprovante",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            dataComprovante: dataComprovanteStr,
            usuarioComprovante,
            cartaoComprovante,
            motivoComprovante,
            valorComprovante,
            linkComprovante,
            nomeArquivo: nomeArquivoLocal,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.erro || "Erro ao adicionar comprovante no banco.",
        );
      }

      console.log("Resultado do banco:", result);

      // 4. Atualização do Estado
      if (dataComprovanteStr) {
        const [ano, mes] = dataComprovanteStr.split("-");

        await fetchDataMesesAnos();
        await selecionarAnoMes(ano, mes);
        await fetchDataComprovantes(ano, mes);
      }

      formElement.reset();
      setIsOpen(false);
    } catch (error) {
      console.error("Erro no processo de salvamento:", error);
      alert((error as Error).message || "Falha ao salvar comprovante.");
    } finally {
      setIsSubmitting(false);
      setLoadingText("Adicionar");
    }
  };

  if (!loadingEnd || !anoMesCarregado.ano || !anoMesCarregado.mes) {
    return null;
  }

  return (
    <>
      <div className="adicionar-comprovante" onClick={() => setIsOpen(true)}>
        <HiOutlinePlus />
      </div>

      <ModalDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        loading={isSubmitting}
        titulo="Adicionar Comprovante"
      >
        <form onSubmit={handleAdicionarSubmit} className="drawer-form">
          <div className="drawer-form-grupo">
            <label htmlFor="dataComprovante" className="drawer-form-label">
              Data do Comprovante
            </label>
            <input
              id="dataComprovante"
              type="date"
              name="dataComprovante"
              defaultValue={new Date().toISOString().split("T")[0]}
              disabled={isSubmitting}
              required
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
              disabled
              value={nomeUsuario}
              className="drawer-form-input"
            />
          </div>

          <div className="drawer-form-grupo">
            <label htmlFor="cartaoComprovante" className="drawer-form-label">
              Cartão / Banco
            </label>
            <input
              type="text"
              name="cartaoComprovante"
              id="cartaoComprovante"
              placeholder="Selecione ou digite o cartão..."
              list="lista-cartoes"
              autoComplete="off"
              disabled={isSubmitting}
              required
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
              type="text"
              name="motivoComprovante"
              id="motivoComprovante"
              placeholder="Selecione ou digite o motivo..."
              list="lista-motivos"
              autoComplete="off"
              disabled={isSubmitting}
              required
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
              step="0.01"
              min="0"
              id="valorComprovante"
              placeholder="0,00"
              type="number"
              name="valorComprovante"
              disabled={isSubmitting}
              required
              className="drawer-form-input drawer-form-valor"
            />
          </div>

          <div className="drawer-form-grupo">
            <label htmlFor="arquivoComprovante" className="drawer-form-label">
              Arquivo (PDF, JPG, PNG)
            </label>
            <input
              id="arquivoComprovante"
              type="file"
              name="arquivoComprovante"
              accept=".pdf,.jpg,.jpeg,.png"
              disabled={isSubmitting}
              required
              className="drawer-form-input file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-slate-100 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="drawer-form-submit"
          >
            {isSubmitting ? loadingText : "Adicionar"}
          </button>
        </form>
      </ModalDrawer>
    </>
  );
}