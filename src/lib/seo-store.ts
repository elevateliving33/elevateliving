import { ensureDatabaseReady } from "./db";

/** One saved override. An empty string means "use the page's default". */
export interface SeoOverride {
  path: string;
  title: string;
  description: string;
  ogImage: string;
  canonical: string;
  noindex: boolean;
  updatedAt: string;
  updatedBy: string;
}

interface SeoRow {
  path: string;
  title: string;
  description: string;
  og_image: string;
  canonical: string;
  noindex: boolean;
  updated_at: Date | string;
  updated_by: string;
}

const mapRow = (r: SeoRow): SeoOverride => ({
  path: r.path,
  title: r.title,
  description: r.description,
  ogImage: r.og_image,
  canonical: r.canonical,
  noindex: r.noindex,
  updatedAt: (r.updated_at instanceof Date ? r.updated_at : new Date(r.updated_at)).toISOString(),
  updatedBy: r.updated_by,
});

export async function getAllSeoOverrides(): Promise<SeoOverride[]> {
  const pool = await ensureDatabaseReady();
  const result = await pool.query<SeoRow>(`SELECT * FROM page_seo ORDER BY path`);
  return result.rows.map(mapRow);
}

export type SeoInput = Pick<SeoOverride, "path" | "title" | "description" | "ogImage" | "canonical" | "noindex">;

export async function saveSeoOverride(input: SeoInput, updatedBy: string): Promise<SeoOverride> {
  const pool = await ensureDatabaseReady();
  const result = await pool.query<SeoRow>(
    `INSERT INTO page_seo (path, title, description, og_image, canonical, noindex, updated_at, updated_by)
     VALUES ($1, $2, $3, $4, $5, $6, NOW(), $7)
     ON CONFLICT (path) DO UPDATE SET
       title = EXCLUDED.title,
       description = EXCLUDED.description,
       og_image = EXCLUDED.og_image,
       canonical = EXCLUDED.canonical,
       noindex = EXCLUDED.noindex,
       updated_at = NOW(),
       updated_by = EXCLUDED.updated_by
     RETURNING *`,
    [input.path, input.title, input.description, input.ogImage, input.canonical, input.noindex, updatedBy]
  );
  return mapRow(result.rows[0]);
}

export async function deleteSeoOverride(path: string): Promise<void> {
  const pool = await ensureDatabaseReady();
  await pool.query(`DELETE FROM page_seo WHERE path = $1`, [path]);
}
