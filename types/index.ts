// types/index.ts
export type Project = {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  client_name: string | null;
  year_completed: string | null;
  role: string | null;
  hero_image_url: string | null;
  gallery_images: string[] | null;
  content_html: string | null;
  category_id: number | null;
  is_featured: boolean;
};