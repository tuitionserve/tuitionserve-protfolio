import { describe, expect, it } from "vitest";
import { DAYS_OF_WEEK, GRADES, SUBJECTS } from "@/lib/catalog";
import { getMinimumMonthlyFeeNpr } from "@/lib/rates";
import { blogPostSchema } from "@/server/domain/blog-schema";
import { SEED_BLOG_POSTS, SEED_VACANCY_TEMPLATES } from "@/server/domain/adsense-seed-data";

describe("AdSense seed data integrity", () => {
  it("has valid, unique, substantive blog posts passing blogPostSchema", () => {
    const docIds = new Set<string>();
    const titles = new Set<string>();

    for (const spec of SEED_BLOG_POSTS) {
      expect(docIds.has(spec.docId)).toBe(false);
      expect(titles.has(spec.title)).toBe(false);
      docIds.add(spec.docId);
      titles.add(spec.title);

      const wordCount = spec.content.trim().split(/\s+/).length;
      expect(wordCount).toBeGreaterThanOrEqual(270);

      const parsed = blogPostSchema.safeParse({
        title: spec.title,
        slug: "",
        excerpt: spec.excerpt,
        content: spec.content,
        category: spec.category,
        tags: spec.tags,
        coverImageUrl: null,
        status: "PUBLISHED",
      });
      expect(parsed.success).toBe(true);
    }
  });

  it("has valid temporary vacancy templates referencing real catalog IDs", () => {
    const validGrades = new Set<string>(GRADES.map((g) => g.id));
    const validSubjects = new Set<string>(SUBJECTS.map((s) => s.id));
    const validDays = new Set<string>(DAYS_OF_WEEK.map((d) => d.id));
    const docIds = new Set<string>();

    for (const vac of SEED_VACANCY_TEMPLATES) {
      expect(docIds.has(vac.docId)).toBe(false);
      docIds.add(vac.docId);
      expect(validGrades.has(vac.gradeId)).toBe(true);
      expect(vac.subjectIds.length).toBeGreaterThanOrEqual(1);
      for (const s of vac.subjectIds) {
        expect(validSubjects.has(s)).toBe(true);
      }
      expect(vac.scheduleText.trim().length).toBeGreaterThanOrEqual(3);
      expect(vac.scheduleText.trim().length).toBeLessThanOrEqual(300);

      const minRate = getMinimumMonthlyFeeNpr([{ gradeId: vac.gradeId, subjectIds: vac.subjectIds }]);
      if (minRate !== null) {
        expect(vac.monthlyFeeNpr).not.toBeNull();
        expect(vac.monthlyFeeNpr!).toBeGreaterThanOrEqual(minRate);
      } else {
        expect(vac.monthlyFeeNpr !== null || vac.feeNegotiable).toBe(true);
      }

      expect(vac.slots.length).toBeGreaterThanOrEqual(1);
      for (const slot of vac.slots) {
        expect(validDays.has(slot.dayOfWeek)).toBe(true);
        expect(slot.startTime < slot.endTime).toBe(true);
      }
    }
  });
});
