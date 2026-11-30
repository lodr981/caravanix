// Kolekce obsahu. Texty leží mimo aplikaci v content/<jazyk>/ (jazyk se přidá novou kolekcí a profilem země).
import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const lekceCs = defineCollection({
  loader: glob({ pattern: "*.md", base: "../../content/cs/lekce" }),
  schema: z.object({
    titulek: z.string(),
    seoTitulek: z.string(),
    popis: z.string(),
    mytus: z.string().optional(),
    zasada: z.string(),
    karty: z.array(z.string()),
    kalkulacka: z.string().optional(),
    poradi: z.number(),
    /** Ilustrace nad textem: složka v public/obrazky a soubor varianty (např. scena-zima/v2). */
    obrazek: z.object({ cesta: z.string(), alt: z.string() }).optional(),
    /** Téma příručky: elektřina (výchozí) nebo stavba vozu (vlna 2, docs/design/STAVBA.md). */
    tema: z.enum(["elektrina", "stavba"]).default("elektrina"),
    /** Komiks nad textem: klíč v content/cs/komiksy.json. */
    komiks: z.string().optional(),
  }),
});

export const collections = { lekceCs };
