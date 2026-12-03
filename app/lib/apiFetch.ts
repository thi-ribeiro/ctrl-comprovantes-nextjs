// src/lib/apiFetch.ts
export async function apiFetch(input: RequestInfo | URL, init?: RequestInit) {
  // 1. Repassa exatamente o que você pediu (URL, method, body, headers) para o fetch original
  const response = await fetch(input, init);

  // 2. Intercepta a resposta ANTES de devolvê-la para o seu componente
  if (response.status === 401) {
    window.location.href = "/login";
    throw new Error("Sessão expirada");
  }

  // 3. Se não for 401, devolve o objeto Response intacto (como o fetch faria)
  return response;
}

//basicamente serve para fazer um controle melhor do fetch, sem eu precisar ficar especificando o que fazer em caso de 401 em cada fetch que eu fizer, e também para poder adicionar outras funcionalidades no futuro, como log de erros, etc.