import { expect, test } from "@playwright/test";
import { IDIOMAS } from "@/lib/i18n/config";
import { IDS_RUTAS, enlace } from "@/lib/i18n/rutas";
import { casos } from "@/content/data/casos";
import { preparar } from "./support/contacto";

/**
 * El HTML del servidor debe coincidir con el primer render del navegador en cualquier ancho.
 * Si un componente lee window al renderizar, React descarta el HTML y repinta (error #418).
 */
const paginas = IDS_RUTAS.flatMap((id) =>
  IDIOMAS.flatMap((idioma) => {
    const params: Record<string, string> = id === "caso" ? { slug: casos[0].slug } : {};
    return enlace(id, idioma, params) ?? [];
  }),
);

for (const path of paginas) {
  test(`sin errores de React al cargar ${path} en celular, tableta y escritorio`, async ({ page }) => {
    await preparar(page);
    const errores: string[] = [];
    let width = 0;
    page.on("pageerror", (e) => errores.push(`${width} px: ${e.message}`));
    for (width of [375, 800, 1280]) {
      await page.setViewportSize({ width, height: 812 });
      await page.goto(path);
      await page.waitForLoadState("networkidle");
    }
    expect(errores).toEqual([]);
  });
}

test("carrusel de productos: un punto por posición según el ancho", async ({ page }) => {
  for (const [width, puntos] of [[375, 4], [800, 3], [1280, 2]]) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/");
    await expect(page.getByRole("button", { name: /^Ir al producto \d$/ })).toHaveCount(puntos);
  }
});
