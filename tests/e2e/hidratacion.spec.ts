import { expect, test } from "@playwright/test";
import { IDIOMAS } from "@/lib/i18n/config";
import { IDS_RUTAS, enlace } from "@/lib/i18n/rutas";
import { casos } from "@/content/data/casos";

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

for (const width of [375, 800, 1280]) {
  test(`sin errores de React al cargar a ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    const errores: string[] = [];
    page.on("pageerror", (e) => errores.push(`${new URL(page.url()).pathname}: ${e.message}`));
    for (const path of paginas) {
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
