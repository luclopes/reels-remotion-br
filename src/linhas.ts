// Divide o texto em linhas de largura parecida, para o quadro abraçar o texto e nenhuma palavra ficar sozinha.

/** Entre todas as divisões em `quantas` linhas, a que tem a linha mais comprida mais curta. `medir` devolve a largura. */
export function equilibrar(texto: string, quantas: number, medir: (t: string) => number): string[] {
  const palavras = texto.split(/\s+/).filter(Boolean);
  const maiorDe = (linhas: string[]) => Math.max(...linhas.map(medir));
  const dividir = (resto: string[], n: number): string[] => {
    if (n <= 1 || resto.length <= 1) return [resto.join(' ')];
    let melhor: string[] | null = null;
    for (let i = 1; i <= resto.length - n + 1; i++) {
      const tentativa = [resto.slice(0, i).join(' '), ...dividir(resto.slice(i), n - 1)];
      if (!melhor || maiorDe(tentativa) < maiorDe(melhor)) melhor = tentativa;
    }
    return melhor ?? [resto.join(' ')];
  };
  return dividir(palavras, Math.min(quantas, palavras.length));
}
