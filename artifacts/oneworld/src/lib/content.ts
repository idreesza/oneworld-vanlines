// Static blog + FAQ data access. Replaces the old API client: the data comes
// from JSON files generated at build time (scripts/gen-content.mjs) and served
// as plain static files, so no server or database is involved.
//
// The hook names, query keys and option shapes mirror the previous generated
// API hooks so pages and the prerender cache seeding (entry-server.tsx) work
// unchanged: the prerender step seeds the cache under these same keys.
import { useQuery, type QueryKey, type UseQueryOptions, type UseQueryResult } from "@tanstack/react-query";

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  featuredImage?: string | null;
  isFeatured: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BlogCategory {
  name: string;
  slug: string;
  postCount: number;
}

export interface Faq {
  id: number;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  createdAt: string;
}

export type ListBlogPostsParams = {
  category?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
  search?: string;
};

export type ListBlogPosts200 = {
  posts: BlogPost[];
  total: number;
  page: number;
  limit: number;
};

export type ListFaqsParams = {
  category?: string;
};

type QueryOpts<T> = { query?: Partial<UseQueryOptions<T, Error, T>> };

const contentUrl = (p: string) => `${import.meta.env.BASE_URL}content/${p}`;

async function getJson<T>(p: string): Promise<T> {
  const res = await fetch(contentUrl(p));
  if (!res.ok) throw new Error(`Failed to load ${p} (${res.status})`);
  return (await res.json()) as T;
}

let blogIndexPromise: Promise<BlogPost[]> | null = null;
function loadBlogIndex(): Promise<BlogPost[]> {
  blogIndexPromise ??= getJson<BlogPost[]>("blog/index.json").catch((err) => {
    blogIndexPromise = null;
    throw err;
  });
  return blogIndexPromise;
}

function categoryToSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

// ── Query keys (also used by entry-server.tsx to seed the prerender cache) ──
export const getListBlogPostsQueryKey = (params?: ListBlogPostsParams) =>
  ["content/blog/posts", ...(params ? [params] : [])] as const;
export const getGetBlogPostQueryKey = (slug: string) => [`content/blog/posts/${slug}`] as const;
export const getListBlogCategoriesQueryKey = () => ["content/blog/categories"] as const;
export const getListFaqsQueryKey = (params?: ListFaqsParams) =>
  ["content/faqs", ...(params ? [params] : [])] as const;

// ── Fetchers ──
async function listBlogPosts(params: ListBlogPostsParams = {}): Promise<ListBlogPosts200> {
  let posts = await loadBlogIndex();
  if (params.category) posts = posts.filter((p) => p.category === params.category);
  if (params.featured !== undefined) posts = posts.filter((p) => p.isFeatured === params.featured);
  if (params.search) {
    const q = params.search.toLowerCase();
    posts = posts.filter((p) => p.title.toLowerCase().includes(q));
  }
  const page = params.page ?? 1;
  const limit = params.limit ?? 12;
  return { posts: posts.slice((page - 1) * limit, page * limit), total: posts.length, page, limit };
}

async function listBlogCategories(): Promise<BlogCategory[]> {
  const posts = await loadBlogIndex();
  const map = new Map<string, BlogCategory>();
  for (const p of posts) {
    const cat = map.get(p.category) ?? { name: p.category, slug: categoryToSlug(p.category), postCount: 0 };
    cat.postCount++;
    map.set(p.category, cat);
  }
  return Array.from(map.values()).sort((a, b) => b.postCount - a.postCount);
}

async function listFaqs(params: ListFaqsParams = {}): Promise<Faq[]> {
  const faqs = await getJson<Faq[]>("faqs.json");
  return params.category ? faqs.filter((f) => f.category === params.category) : faqs;
}

// ── Hooks ──
function useStaticQuery<T>(
  defaultKey: QueryKey,
  queryFn: () => Promise<T>,
  options?: QueryOpts<T>,
): UseQueryResult<T, Error> {
  return useQuery<T, Error, T>({
    staleTime: Infinity,
    ...options?.query,
    queryKey: options?.query?.queryKey ?? defaultKey,
    queryFn,
  });
}

export function useListBlogPosts(params?: ListBlogPostsParams, options?: QueryOpts<ListBlogPosts200>) {
  return useStaticQuery(getListBlogPostsQueryKey(params), () => listBlogPosts(params), options);
}

export function useGetBlogPost(slug: string, options?: QueryOpts<BlogPost>) {
  return useStaticQuery(
    getGetBlogPostQueryKey(slug),
    () => getJson<BlogPost>(`blog/posts/${encodeURIComponent(slug)}.json`),
    options,
  );
}

export function useListBlogCategories(options?: QueryOpts<BlogCategory[]>) {
  return useStaticQuery(getListBlogCategoriesQueryKey(), listBlogCategories, options);
}

export function useListFaqs(params?: ListFaqsParams, options?: QueryOpts<Faq[]>) {
  return useStaticQuery(getListFaqsQueryKey(params), () => listFaqs(params), options);
}
