/**
 * Seeds AdSense-ready educational blog posts and temporary sample open vacancies
 * into Firestore using the exact domain schemas and branch-routing invariants.
 *
 * Usage (with .env.local or Firebase Admin env vars configured):
 *   pnpm seed-adsense-content
 *   pnpm seed-adsense-content -- --blogs-only
 *   pnpm seed-adsense-content -- --refresh-vacancies
 *   pnpm seed-adsense-content -- --cleanup-vacancies
 *   pnpm seed-adsense-content -- --cleanup-all
 */
import { parseArgs } from "node:util";
import { Timestamp } from "firebase-admin/firestore";
import {
  blogPostsCollection,
  geographicLocationsCollection,
  parentsCollection,
  studentsCollection,
  tuitionRequestsCollection,
  userAccountsCollection,
} from "../src/server/domain/collections";
import { estimateReadTimeMinutes } from "../src/server/domain/blog-schema";
import { resolveBranchIdForLocation } from "../src/server/domain/branch-routing";
import { generateSequentialUid } from "../src/server/domain/ids";
import { buildBlogSlug, buildTuitionSlug } from "../src/server/domain/slug";
import { getLocationAncestry } from "../src/server/queries/location-hierarchy";
import {
  SEED_BLOG_POSTS,
  SEED_PARENT_DOC_ID,
  SEED_VACANCY_TEMPLATES,
} from "../src/server/domain/adsense-seed-data";
import type { GeographicLocation } from "../src/server/domain/types";

interface ResolvedWardContext {
  locationId: string;
  districtId: string | null;
  localGovernmentId: string | null;
  displayArea: string;
}

async function resolveActor(): Promise<{ uid: string; name: string }> {
  const adminSnap = await userAccountsCollection().where("role", "==", "SUPER_ADMIN").limit(10).get();
  const activeAdmin = adminSnap.docs.map((d) => d.data()).find((a) => a.accountStatus === "ACTIVE");

  if (activeAdmin) {
    return {
      uid: activeAdmin.id,
      name: activeAdmin.fullName?.trim() || "Tuition Serve Editorial",
    };
  }
  return { uid: "SYSTEM", name: "Tuition Serve Editorial" };
}

async function resolveWardForKeywords(
  localGovs: GeographicLocation[],
  keywords: string[],
  fallbackArea: string,
): Promise<ResolvedWardContext | null> {
  const matchedLg = localGovs.find((lg) => {
    const hay = `${lg.name} ${lg.nameEnglish ?? ""} ${lg.id}`.toLowerCase();
    return keywords.some((kw) => hay.includes(kw.toLowerCase()));
  });

  if (matchedLg) {
    const code = matchedLg.id.replace(/^lg-/, "");
    const deterministicWardId = `ward-${code}-01`;
    const detSnap = await geographicLocationsCollection().doc(deterministicWardId).get();
    let ward = detSnap.exists && detSnap.data()?.level === "WARD" ? detSnap.data()! : null;

    if (!ward) {
      const childSnap = await geographicLocationsCollection()
        .where("parentLocationId", "==", matchedLg.id)
        .limit(5)
        .get();
      ward = childSnap.docs.map((d) => d.data()).find((d) => d.level === "WARD") ?? null;
    }

    if (ward) {
      const ancestry = await getLocationAncestry(ward.id);
      return {
        locationId: ward.id,
        districtId: ancestry.find((l) => l.level === "DISTRICT")?.id ?? null,
        localGovernmentId: matchedLg.id,
        displayArea: fallbackArea,
      };
    }
  }

  const anyWardSnap = await geographicLocationsCollection().where("level", "==", "WARD").limit(1).get();
  if (anyWardSnap.empty) return null;

  const ward = anyWardSnap.docs[0]!.data();
  const ancestry = await getLocationAncestry(ward.id);
  const localGov = ancestry.find((l) => l.level === "LOCAL_GOVERNMENT");
  const areaLabel = localGov?.nameEnglish || localGov?.name || fallbackArea;
  return {
    locationId: ward.id,
    districtId: ancestry.find((l) => l.level === "DISTRICT")?.id ?? null,
    localGovernmentId: localGov?.id ?? null,
    displayArea: areaLabel,
  };
}

async function cleanupVacancies() {
  for (const vac of SEED_VACANCY_TEMPLATES) {
    await tuitionRequestsCollection().doc(vac.docId).delete();
    await studentsCollection().doc(vac.studentDocId).delete();
  }
  await parentsCollection().doc(SEED_PARENT_DOC_ID).delete();
  console.log(`Removed ${SEED_VACANCY_TEMPLATES.length} seeded sample vacancies and placeholder parent/students.`);
}

async function cleanupBlogs() {
  for (const post of SEED_BLOG_POSTS) {
    await blogPostsCollection().doc(post.docId).delete();
  }
  console.log(`Removed ${SEED_BLOG_POSTS.length} seeded blog posts.`);
}

async function seedBlogs(actor: { uid: string; name: string }) {
  let created = 0;
  for (const spec of SEED_BLOG_POSTS) {
    const ref = blogPostsCollection().doc(spec.docId);
    const existing = await ref.get();
    if (existing.exists) {
      console.log(`Skipped existing blog ${spec.docId} (${spec.title})`);
      continue;
    }

    const blogUid = await generateSequentialUid("blog");
    let slug = buildBlogSlug(spec.title);
    const slugConflict = await blogPostsCollection().where("slug", "==", slug).limit(1).get();
    if (!slugConflict.empty) {
      slug = `${slug}-${blogUid.toLowerCase()}`;
    }

    const ts = Timestamp.fromMillis(Date.now() - spec.daysAgo * 24 * 60 * 60 * 1000);
    await ref.set({
      id: ref.id,
      blogUid,
      title: spec.title,
      slug,
      excerpt: spec.excerpt,
      content: spec.content,
      category: spec.category,
      tags: spec.tags,
      coverImageUrl: null,
      status: "PUBLISHED",
      authorUserId: actor.uid,
      authorName: actor.name,
      readTimeMinutes: estimateReadTimeMinutes(spec.content),
      publishedAt: ts,
      createdAt: ts,
      updatedAt: ts,
    });
    created++;
    console.log(`Published blog ${blogUid}: /blog/${slug}`);
  }
  console.log(`Seeded ${created} new published blog posts.`);
}

async function seedVacancies(actor: { uid: string; name: string }, refreshExisting: boolean) {
  const lgSnap = await geographicLocationsCollection().where("level", "==", "LOCAL_GOVERNMENT").get();
  const localGovs = lgSnap.docs.map((d) => d.data());

  const firstProbe = await resolveWardForKeywords(localGovs, SEED_VACANCY_TEMPLATES[0]!.cityKeywords, "Kathmandu");
  if (!firstProbe) {
    console.warn("No WARD documents found in geographicLocations. Run `pnpm import-locations` first to seed vacancies.");
    return;
  }

  const parentRef = parentsCollection().doc(SEED_PARENT_DOC_ID);
  const parentSnap = await parentRef.get();
  const baseTs = Timestamp.now();
  if (!parentSnap.exists) {
    const parentUid = await generateSequentialUid("parent");
    await parentRef.set({
      id: parentRef.id,
      parentUid,
      fullName: "[Sample - Remove Later] Tuition Serve Office Contact",
      phone: "+977-9765269150",
      email: "tuitionserve@gmail.com",
      createdAt: baseTs,
      updatedAt: baseTs,
    });
  }

  let created = 0;
  let updated = 0;
  for (const spec of SEED_VACANCY_TEMPLATES) {
    const reqRef = tuitionRequestsCollection().doc(spec.docId);
    const existing = await reqRef.get();
    if (existing.exists) {
      if (!refreshExisting) {
        console.log(`Skipped existing sample vacancy ${spec.docId}`);
        continue;
      }
      await reqRef.update({
        subjectIds: spec.subjectIds,
        gradeId: spec.gradeId,
        gradeIds: [spec.gradeId],
        tutorGenderPreference: spec.tutorGenderPreference,
        availability: spec.slots,
        scheduleText: spec.scheduleText,
        monthlyFeeNpr: spec.monthlyFeeNpr,
        feeNegotiable: spec.feeNegotiable,
        notes: spec.notes,
        status: "OPEN",
        updatedAt: Timestamp.now(),
      });
      updated++;
      console.log(`Updated sample vacancy ${spec.docId} with rate-sheet fee and schedule`);
      continue;
    }

    const wardCtx = await resolveWardForKeywords(localGovs, spec.cityKeywords, spec.defaultLocality);
    if (!wardCtx) continue;

    const studentRef = studentsCollection().doc(spec.studentDocId);
    const studentTs = Timestamp.fromMillis(Date.now() - spec.daysAgo * 24 * 60 * 60 * 1000);
    if (!(await studentRef.get()).exists) {
      await studentRef.set({
        id: studentRef.id,
        parentId: parentRef.id,
        fullName: `[Sample - Remove Later] Student (${spec.gradeId})`,
        gradeId: spec.gradeId,
        schoolName: null,
        currentProgram: null,
        currentYearOrSemester: null,
        createdAt: studentTs,
      });
    }

    const branchId = await resolveBranchIdForLocation(wardCtx.locationId);
    const tuitionUid = await generateSequentialUid("tuition");
    const slug = buildTuitionSlug({
      postingType: "HOME_TUITION",
      gradeId: spec.gradeId,
      gradeIds: [spec.gradeId],
      subjectIds: spec.subjectIds,
      institutionName: null,
      tutorVisibleLocality: wardCtx.displayArea,
      tuitionUid,
    });

    await reqRef.set({
      id: reqRef.id,
      tuitionUid,
      slug,
      branchId,
      postingType: "HOME_TUITION",
      parentId: parentRef.id,
      studentIds: [studentRef.id],
      institutionName: null,
      status: "OPEN",
      subjectIds: spec.subjectIds,
      gradeId: spec.gradeId,
      gradeIds: [spec.gradeId],
      exactAddress: spec.defaultExactAddress,
      locationId: wardCtx.locationId,
      districtId: wardCtx.districtId,
      localGovernmentId: wardCtx.localGovernmentId,
      tutorVisibleLocality: wardCtx.displayArea,
      tutorGenderPreference: spec.tutorGenderPreference,
      availability: spec.slots,
      scheduleText: spec.scheduleText,
      monthlyFeeNpr: spec.monthlyFeeNpr,
      feeNegotiable: spec.feeNegotiable,
      notes: spec.notes,
      rejectionReason: null,
      confirmedAt: studentTs,
      rejectedAt: null,
      reviewedBy: actor.uid,
      assignedApplicationId: null,
      createdAt: studentTs,
      updatedAt: studentTs,
    });
    created++;
    console.log(`Opened sample vacancy ${tuitionUid}: /vacancies/${slug}`);
  }
  console.log(`Seeded ${created} new open sample vacancies (updated ${updated} existing).`);
}

async function main() {
  const { values } = parseArgs({
    args: process.argv.slice(2).filter((arg) => arg !== "--"),
    options: {
      "blogs-only": { type: "boolean", default: false },
      "refresh-vacancies": { type: "boolean", default: false },
      "cleanup-vacancies": { type: "boolean", default: false },
      "cleanup-all": { type: "boolean", default: false },
    },
  });

  if (values["cleanup-all"]) {
    await cleanupVacancies();
    await cleanupBlogs();
    return;
  }

  if (values["cleanup-vacancies"]) {
    await cleanupVacancies();
    return;
  }

  const actor = await resolveActor();
  await seedBlogs(actor);

  if (!values["blogs-only"]) {
    await seedVacancies(actor, values["refresh-vacancies"]);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
