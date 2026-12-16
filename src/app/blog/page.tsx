import type { Metadata } from "next";
import Link from "next/link";
import { BLOG_CATEGORIES } from "@/server/domain/blog-schema";
import { getPublishedBlogs } from "@/server/queries/blogs";
import { currentCursor, parseCursorStack } from "@/server/domain/pagination";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";
import { PaginationBar } from "@/components/shared/PaginationBar";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { AdBanner } from "@/components/ads/AdBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import { AD_SLOTS } from "@/lib/ads";
import { breadcrumbJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog & Learning Guides",
  description:
    "Study tips, parent hiring guides, tutor best practices, and education insights from Tuition Serve Nepal.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog & Learning Guides — Tuition Serve",
    description:
      "Study tips, parent hiring guides, tutor best practices, and education insights from Tuition Serve Nepal.",
    type: "website",
  },
};

function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const BLOG_PAGE_SIZE = 9;

export default async function PublicBlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; cursors?: string }>;
}) {
  const params = await searchParams;
  const selectedCategory = BLOG_CATEGORIES.includes(params.category as (typeof BLOG_CATEGORIES)[number])
    ? params.category
    : undefined;
  const cursorStack = parseCursorStack(params.cursors);

  const page = await getPublishedBlogs({
    category: selectedCategory,
    cursor: currentCursor(cursorStack),
    pageSize: BLOG_PAGE_SIZE,
  });

  const isFirstUnfilteredPage = !selectedCategory && cursorStack.length === 0;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ])}
      />
      <PublicHeader active="blog" />
      <main className="flex-1 w-full bg-surface">
        <section className="w-full px-margin-mobile md:px-margin-desktop pt-xl pb-lg max-w-max-width mx-auto">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 font-label-md text-label-md text-primary bg-primary-container/12 px-3 py-1 rounded-full mb-3">
              <MaterialIcon name="auto_stories" className="text-[16px]" />
              Tuition Serve Editorial
            </span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              Insights, Study Guides &amp; Education Updates
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-2">
              Practical resources for parents choosing home tutors, teachers growing their craft, and students
              preparing for board and entrance exams across Nepal.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 mt-6">
            <Link
              href="/blog"
              className={`font-label-md text-label-md px-4 py-2 rounded-full border transition-colors ${
                !selectedCategory
                  ? "bg-primary-container text-on-primary border-primary-container"
                  : "bg-surface-container-lowest text-on-surface-variant border-surface-variant hover:border-primary-container"
              }`}
            >
              All Articles
            </Link>
            {BLOG_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <Link
                  key={category}
                  href={`/blog?category=${encodeURIComponent(category)}`}
                  className={`font-label-md text-label-md px-4 py-2 rounded-full border transition-colors ${
                    active
                      ? "bg-primary-container text-on-primary border-primary-container"
                      : "bg-surface-container-lowest text-on-surface-variant border-surface-variant hover:border-primary-container"
                  }`}
                >
                  {category}
                </Link>
              );
            })}
          </div>
        </section>

        <section className="w-full px-margin-mobile md:px-margin-desktop pb-xxl max-w-max-width mx-auto flex flex-col gap-xl">
          <AdBanner slotId={AD_SLOTS.blogTop} />
          {page.items.length === 0 ? (
            <div className="bg-surface-container-lowest border border-surface-variant rounded-2xl p-xl text-center flex flex-col items-center gap-3">
              <MaterialIcon name="menu_book" className="text-4xl text-on-surface-variant" />
              <h2 className="font-headline-sm text-headline-sm text-on-surface">No articles published yet</h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant max-w-[30rem]">
                {selectedCategory
                  ? `There are no articles in "${selectedCategory}" yet. Try viewing all categories.`
                  : "Our editorial team is preparing helpful guides for parents and tutors. Check back soon."}
              </p>
              {selectedCategory && (
                <Link
                  href="/blog"
                  className="mt-1 font-label-md text-label-md bg-primary-container text-on-primary px-4 py-2 rounded-lg"
                >
                  View All Articles
                </Link>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {page.items.map((post, index) => {
                const isLatestPost = isFirstUnfilteredPage && index === 0;
                const coverImageUrl = post.coverImageUrl?.trim() || null;

                return (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className={`group bg-surface-container-lowest border border-surface-variant rounded-2xl overflow-hidden hover:border-primary-container hover:shadow-md transition-all ${
                      coverImageUrl ? "grid grid-cols-1 md:grid-cols-12" : "block"
                    }`}
                  >
                    {coverImageUrl && (
                      <div className="md:col-span-5 lg:col-span-4 bg-surface-container aspect-[16/10] md:aspect-auto md:min-h-[14rem] md:max-h-[19rem] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={coverImageUrl}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </div>
                    )}

                    <div
                      className={`p-lg md:p-xl flex flex-col justify-between gap-4 ${
                        coverImageUrl ? "md:col-span-7 lg:col-span-8" : ""
                      }`}
                    >
                      <div className="flex flex-col gap-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          {isLatestPost && (
                            <span className="font-label-md text-[11px] bg-primary-container/15 text-primary px-2.5 py-0.5 rounded-full">
                              Latest
                            </span>
                          )}
                          <span className="font-label-md text-[11px] bg-surface-container text-on-surface-variant px-2.5 py-0.5 rounded-full">
                            {post.category}
                          </span>
                          <span className="font-body-sm text-xs text-on-surface-variant">
                            {post.readTimeMinutes} min read
                          </span>
                        </div>
                        <h2
                          className={`${
                            isLatestPost
                              ? "font-headline-md md:font-headline-lg text-headline-md md:text-headline-lg"
                              : "font-headline-sm text-headline-sm"
                          } text-on-surface group-hover:text-primary transition-colors`}
                        >
                          {post.title}
                        </h2>
                        <p className="font-body-md text-body-md text-on-surface-variant line-clamp-3 max-w-3xl">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-surface-variant">
                        <div className="font-body-sm text-body-sm text-on-surface-variant">
                          <span className="font-medium text-on-surface">{post.authorName}</span>
                          {post.publishedAtIso && ` · ${formatDate(post.publishedAtIso)}`}
                        </div>
                        <span className="font-label-md text-label-md text-primary-container inline-flex items-center gap-1 shrink-0">
                          Read article
                          <MaterialIcon name="arrow_forward" className="text-[16px]" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          <PaginationBar
            basePath="/blog"
            cursorParamName="cursors"
            cursorStack={cursorStack}
            nextCursor={page.nextCursor}
            hasNextPage={page.hasNextPage}
            itemsCount={page.items.length}
            totalCount={page.totalCount}
            pageSize={BLOG_PAGE_SIZE}
            extraParams={selectedCategory ? { category: selectedCategory } : undefined}
          />
        </section>
      </main>
      <PublicFooter />
    </>
  );
}
