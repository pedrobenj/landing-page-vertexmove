import { describe, expect, it } from "vitest";

import {
  areValidImageHosts,
  findDisallowedImage,
  isAllowedImageUrl,
  parseImageHosts,
} from "./image-hosts";

describe("image hosts", () => {
  it("separa por vírgula, normaliza e descarta vazios", () => {
    expect(parseImageHosts(" CDN.vertex.com.br, **.cloudfront.net ,,")).toEqual(
      ["cdn.vertex.com.br", "**.cloudfront.net"],
    );
    expect(parseImageHosts(undefined)).toEqual([]);
    expect(parseImageHosts("")).toEqual([]);
  });

  it("valida hosts e curingas de subdomínio", () => {
    expect(
      areValidImageHosts([
        "cdn.vertex.com.br",
        "*.example.com",
        "**.cloudfront.net",
      ]),
    ).toBe(true);
    expect(areValidImageHosts(["**"])).toBe(false);
    expect(areValidImageHosts(["https://cdn.vertex.com.br"])).toBe(false);
    expect(areValidImageHosts(["cdn.vertex.com.br/fotos"])).toBe(false);
    expect(areValidImageHosts([])).toBe(true);
  });
});

describe("isAllowedImageUrl", () => {
  const hosts = ["cdn.vertex.com.br", "*.uma.com", "**.varias.com"];

  it("aceita só https de host liberado (exato ou curinga do remotePatterns)", () => {
    expect(isAllowedImageUrl("https://cdn.vertex.com.br/a.jpg", hosts)).toBe(
      true,
    );
    expect(isAllowedImageUrl("https://CDN.vertex.com.br/a.jpg", hosts)).toBe(
      true,
    );
    expect(isAllowedImageUrl("https://x.uma.com/a.jpg", hosts)).toBe(true);
    expect(isAllowedImageUrl("https://a.b.varias.com/a.jpg", hosts)).toBe(true);
    expect(isAllowedImageUrl("https://x.varias.com/a.jpg", hosts)).toBe(true);
  });

  it("recusa host fora da lista, curinga fora do alcance, http e valor que não é URL", () => {
    expect(
      isAllowedImageUrl("https://media-cdn.tripadvisor.com/a.jpg", hosts),
    ).toBe(false);
    expect(isAllowedImageUrl("https://a.b.uma.com/a.jpg", hosts)).toBe(false);
    expect(isAllowedImageUrl("https://uma.com/a.jpg", hosts)).toBe(false);
    expect(
      isAllowedImageUrl("https://evilcdn.vertex.com.br/a.jpg", hosts),
    ).toBe(false);
    expect(isAllowedImageUrl("http://cdn.vertex.com.br/a.jpg", hosts)).toBe(
      false,
    );
    expect(isAllowedImageUrl("/store/a.jpg", hosts)).toBe(false);
    expect(isAllowedImageUrl("https://cdn.vertex.com.br/a.jpg", [])).toBe(
      false,
    );
  });
});

describe("findDisallowedImage", () => {
  const hosts = ["cdn.vertex.com.br"];

  it("aponta o primeiro campo com imagem de site não liberado", () => {
    expect(
      findDisallowedImage(
        [
          { path: ["fotos", 0, "url"], url: "https://cdn.vertex.com.br/a.jpg" },
          {
            path: ["fotos", 1, "url"],
            url: "https://media-cdn.tripadvisor.com/b.jpg",
          },
        ],
        hosts,
      ),
    ).toEqual({
      path: ["fotos", 1, "url"],
      message:
        "Imagens de media-cdn.tripadvisor.com não são aceitas. Use uma imagem hospedada em: cdn.vertex.com.br",
    });
  });

  it("ignora campos vazios e devolve null quando tudo está liberado", () => {
    expect(
      findDisallowedImage([{ path: ["imagemCapaUrl"], url: "" }], hosts),
    ).toBeNull();
    expect(
      findDisallowedImage(
        [{ path: ["imagemCapaUrl"], url: "https://cdn.vertex.com.br/a.jpg" }],
        hosts,
      ),
    ).toBeNull();
  });

  it("explica quando nenhum site está liberado e quando a URL não é https", () => {
    expect(
      findDisallowedImage(
        [{ path: ["imagemCapaUrl"], url: "https://cdn.vertex.com.br/a.jpg" }],
        [],
      )?.message,
    ).toBe(
      "Nenhum site de imagens está liberado. Deixe o campo vazio ou peça ao desenvolvedor para liberar o site.",
    );
    expect(
      findDisallowedImage(
        [{ path: ["imagemCapaUrl"], url: "http://cdn.vertex.com.br/a.jpg" }],
        hosts,
      )?.message,
    ).toBe("Use um endereço https:// hospedado em: cdn.vertex.com.br");
  });
});
