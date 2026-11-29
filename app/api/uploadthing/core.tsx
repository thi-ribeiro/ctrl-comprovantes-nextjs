import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UTFiles } from "uploadthing/server";

const f = createUploadthing();

export const ourFileRouter = {
  comprovanteUploader: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
    pdf: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(async ({ files }) => {
      const agora = new Date();
      const ano = agora.getFullYear();
      const mes = String(agora.getMonth() + 1).padStart(2, "0");

      const overrides = files.map((file) => {
        // Pega a extensão original (ex: .pdf, .png, .jpg)
        const ext = file.name.includes(".")
          ? file.name.slice(file.name.lastIndexOf("."))
          : "";

        return {
          ...file,
          name: `comprovante_${ano}-${mes}_${Date.now()}${ext}`,
          // Opcional: se quiser um customId único
          // customId: `comp-${ano}-${mes}-${crypto.randomUUID()}`,
        };
      });

      return {
        ano,
        mes,
        [UTFiles]: overrides,
      };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      // metadata traz { ano, mes } definidos no middleware
      console.log(
        `Arquivo ${file.name} do período ${metadata.ano}/${metadata.mes} enviado:`,
        file.ufsUrl,
      );

      return {
        fileUrl: file.ufsUrl,
        fileName: file.name,
        ano: metadata.ano,
        mes: metadata.mes,
      };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
