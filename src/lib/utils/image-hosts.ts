/** Host exato (`cdn.vertex.com.br`) ou curinga de subdomínio do `remotePatterns` (`*.x.com`, `**.x.com`). */
const HOST_PATTERN =
  /^(\*{1,2}\.)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;

/**
 * Hosts de imagem separados por vírgula (`IMAGE_REMOTE_HOSTS`) → lista sem espaços nem vazios.
 * Usado pelo `next.config.ts` (images.remotePatterns) e pela validação em `src/lib/env.ts`.
 */
export function parseImageHosts(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);
}

/** Todos os hosts da lista têm formato válido para o `remotePatterns`? */
export function areValidImageHosts(hosts: string[]): boolean {
  return hosts.every((host) => HOST_PATTERN.test(host));
}

/** Hosts fictícios do mock e dos e2e, liberados fora de produção (`next.config.ts` e validação do admin). */
export const DEV_IMAGE_HOSTS = ["example.com", "**.example.com"];

/** `hostname` casa com o padrão do `remotePatterns`: exato, `*.x` (um nível) ou `**.x` (qualquer profundidade). */
function matchesHost(hostname: string, pattern: string): boolean {
  if (pattern.startsWith("**.")) return hostname.endsWith(pattern.slice(2));
  if (pattern.startsWith("*.")) {
    const base = pattern.slice(1);
    return (
      hostname.endsWith(base) && !hostname.slice(0, -base.length).includes(".")
    );
  }
  return hostname === pattern;
}

/** URL `https://` de um host liberado no `next/image` (senão a página pública quebra ao exibi-la). */
export function isAllowedImageUrl(url: string, hosts: string[]): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:") return false;
  const hostname = parsed.hostname.toLowerCase();
  return hosts.some((pattern) => matchesHost(hostname, pattern));
}

interface ImageField {
  path: PropertyKey[];
  url: string;
}

/** Primeiro campo (não vazio) com imagem fora dos hosts liberados, com a mensagem para o `setError`. */
export function findDisallowedImage(
  fields: ImageField[],
  hosts: string[],
): { path: PropertyKey[]; message: string } | null {
  const field = fields.find(
    ({ url }) => url !== "" && !isAllowedImageUrl(url, hosts),
  );
  if (!field) return null;

  const allowed = hosts.join(", ");
  if (hosts.length === 0) {
    return {
      path: field.path,
      message:
        "Nenhum site de imagens está liberado. Deixe o campo vazio ou peça ao desenvolvedor para liberar o site.",
    };
  }
  let parsed: URL | null = null;
  try {
    parsed = new URL(field.url);
  } catch {
    // tratado abaixo como "não é https"
  }
  if (parsed?.protocol !== "https:")
    return {
      path: field.path,
      message: `Use um endereço https:// hospedado em: ${allowed}`,
    };
  return {
    path: field.path,
    message: `Imagens de ${parsed.hostname} não são aceitas. Use uma imagem hospedada em: ${allowed}`,
  };
}
