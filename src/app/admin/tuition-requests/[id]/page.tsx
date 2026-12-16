import { notFound } from "next/navigation";
import { assertBranchScope, requireRole } from "@/server/auth/guards";
import { parentsCollection, studentsCollection, tuitionRequestsCollection } from "@/server/domain/collections";
import { catalogLabel, GRADES, SUBJECTS } from "@/lib/catalog";
import { formatMonthlySalaryDisplay, formatVacancySchedule } from "@/lib/rates";
import { currentCursor, parseCursorStack, type PageResult } from "@/server/domain/pagination";
import { TuitionRequestReviewActions } from "@/components/admin/tuition-requests/TuitionRequestReviewActions";
import { CancelOpenTuitionButton } from "@/components/admin/tuition-requests/CancelOpenTuitionButton";
import { ApplicantsList } from "@/components/admin/tuition-requests/ApplicantsList";
import { AssignmentReviewPanel } from "@/components/admin/tuition-requests/AssignmentReviewPanel";
import { getApplicantsForTuition, type AdminApplicantView } from "@/server/queries/admin-applicants";
import { getLatestAssignmentForTuition } from "@/server/queries/admin-assignment";
import { BackButton } from "@/components/shared/BackButton";
import { CopyLinkButton } from "@/components/shared/CopyLinkButton";
import { buildTuitionSlug } from "@/server/domain/slug";

const GENDER_PREFERENCE_LABEL: Record<string, string> = {
  MALE: "Male tutor",
  FEMALE: "Female tutor",
  ANY: "No preference",
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 py-2 border-b border-surface-variant last:border-0">
      <span className="font-label-md text-label-md text-on-surface-variant">{label}</span>
      <span className="font-body-sm text-body-sm text-on-surface text-right">{value || "—"}</span>
    </div>
  );
}

export default async function AdminTuitionRequestDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ cursors?: string }>;
}) {
  const { id } = await params;
  const cursorStack = parseCursorStack((await searchParams).cursors);
  const session = await requireRole(["SUPER_ADMIN", "BRANCH_ADMIN"]);

  const requestSnap = await tuitionRequestsCollection().doc(id).get();
  if (!requestSnap.exists) notFound();
  const request = requestSnap.data()!;

  try {
    assertBranchScope(session, request.branchId);
  } catch {
    notFound();
  }

  const emptyApplicantsPage: PageResult<AdminApplicantView> = {
    items: [],
    nextCursor: null,
    hasNextPage: false,
    totalCount: 0,
  };

  const studentIds: string[] =
    Array.isArray(request.studentIds) && request.studentIds.length > 0
      ? request.studentIds
      : (request as unknown as { studentId?: string | null }).studentId
        ? [(request as unknown as { studentId: string }).studentId]
        : [];

  const [parentSnap, studentSnaps, applicants, assignment] = await Promise.all([
    parentsCollection().doc(request.parentId).get(),
    studentIds.length > 0
      ? Promise.all(studentIds.map((sid) => studentsCollection().doc(sid).get()))
      : Promise.resolve([]),
    request.status === "NEW"
      ? Promise.resolve(emptyApplicantsPage)
      : getApplicantsForTuition(id, currentCursor(cursorStack)),
    request.status === "ASSIGNED" || request.status === "CANCELLED"
      ? getLatestAssignmentForTuition(id)
      : Promise.resolve(null),
  ]);
  const parent = parentSnap.data() ?? null;
  const students = studentSnaps.map((s) => s.data()).filter((s): s is NonNullable<typeof s> => Boolean(s));
  const isSchool = request.postingType === "SCHOOL";
  const effectiveSlug =
    request.slug ||
    buildTuitionSlug({
      postingType: request.postingType,
      gradeId: request.gradeId,
      gradeIds: request.gradeIds,
      subjectIds: request.subjectIds,
      institutionName: request.institutionName,
      tutorVisibleLocality: request.tutorVisibleLocality,
      tuitionUid: request.tuitionUid,
    });
  const publicVacancyPath = `/vacancies/${effectiveSlug}`;

  return (
    <div className="max-w-2xl flex flex-col gap-lg">
      <BackButton />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span
            className={`inline-block font-label-md text-[11px] px-2 py-0.5 rounded-full mb-2 ${
              isSchool ? "bg-tertiary-container/40 text-on-tertiary-container" : "bg-secondary-container/50 text-on-secondary-container"
            }`}
          >
            {isSchool ? "School Vacancy" : "Home Tuition"}
          </span>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">
            {(isSchool ? request.institutionName : students.map((s) => s.fullName).join(", ")) || "Unnamed"} —{" "}
            {request.subjectIds.map((s) => catalogLabel(SUBJECTS, s)).join(", ")}
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            {request.tuitionUid} · <span className="font-mono text-xs">/vacancies/{effectiveSlug}</span>
          </p>
        </div>
        {request.status === "OPEN" && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <CopyLinkButton path={publicVacancyPath} label="Copy Public Vacancy Link" variant="filled" />
          </div>
        )}
      </div>

      <div className="bg-surface-container-lowest border border-surface-variant rounded-xl p-lg">
        <h2 className="font-headline-sm text-headline-sm text-on-surface mb-2">{isSchool ? "Contact Person" : "Parent"}</h2>
        <Row label="Name" value={parent?.fullName ?? ""} />
        <Row label="Phone" value={parent?.phone ?? ""} />
        <Row label="Email" value={parent?.email ?? ""} />
      </div>

      <div className="bg-surface-container-lowest border border-surface-variant rounded-xl p-lg">
        <h2 className="font-headline-sm text-headline-sm text-on-surface mb-2">
          {isSchool ? "School & Vacancy" : students.length > 1 ? "Students & Tuition" : "Student & Tuition"}
        </h2>
        {isSchool ? (
          <>
            <Row label="School" value={request.institutionName ?? ""} />
            <Row label="Grade" value={catalogLabel(GRADES, request.gradeId)} />
          </>
        ) : (
          students.map((student, idx) => (
            <div key={student.id ?? idx} className={idx > 0 ? "mt-4 pt-4 border-t border-surface-variant" : ""}>
              {students.length > 1 && (
                <div className="font-label-md text-label-md text-primary font-semibold mb-1">
                  Student {idx + 1}: {student.fullName}
                </div>
              )}
              <Row label="Student" value={student.fullName} />
              <Row label="Grade" value={catalogLabel(GRADES, student.gradeId)} />
              <Row label="School" value={student.schoolName ?? ""} />
              {(student.currentProgram || student.currentYearOrSemester) && (
                <Row
                  label="Currently studying"
                  value={[student.currentProgram, student.currentYearOrSemester].filter(Boolean).join(" · ")}
                />
              )}
            </div>
          ))
        )}
        <div className={!isSchool && students.length > 0 ? "mt-4 pt-4 border-t border-surface-variant" : ""}>
          <Row label="Subjects" value={request.subjectIds.map((s) => catalogLabel(SUBJECTS, s)).join(", ")} />
          <Row label="Tutor preference" value={GENDER_PREFERENCE_LABEL[request.tutorGenderPreference] ?? ""} />
          <Row
            label="Salary / Fees"
            value={formatMonthlySalaryDisplay({
              monthlyFeeNpr: request.monthlyFeeNpr,
              feeNegotiable: request.feeNegotiable,
              postingType: request.postingType,
              gradeId: request.gradeId,
              gradeIds: request.gradeIds,
              subjectIds: request.subjectIds,
            })}
          />
          <Row
            label="Availability / Schedule"
            value={formatVacancySchedule(request.scheduleText, request.availability)}
          />
          <Row label="Notes" value={request.notes ?? ""} />
        </div>
      </div>

      <div className="bg-surface-container-lowest border border-surface-variant rounded-xl p-lg">
        <h2 className="font-headline-sm text-headline-sm text-on-surface mb-2">Location (admin-only)</h2>
        <Row label="Area / locality" value={request.tutorVisibleLocality} />
        <Row label="Exact address" value={request.exactAddress} />
      </div>

      {request.status === "NEW" ? (
        <TuitionRequestReviewActions requestId={id} />
      ) : request.status === "ASSIGNED" && assignment ? (
        <AssignmentReviewPanel assignment={assignment} tuitionId={id} />
      ) : request.status === "REJECTED" ? (
        <div className="bg-error-container/20 border border-error rounded-xl p-lg">
          <h2 className="font-headline-sm text-headline-sm text-on-error-container mb-2">Rejected</h2>
          <p className="font-body-sm text-body-sm text-on-error-container">
            This request was rejected during review and was not published to tutors. Rejected requests remain on
            record for 30 days before cleanup.
          </p>
          {request.rejectionReason && (
            <p className="font-body-sm text-body-sm text-on-error-container mt-2">
              Reason: {request.rejectionReason}
            </p>
          )}
        </div>
      ) : request.status === "CANCELLED" ? (
        <div className="bg-error-container/20 border border-error rounded-xl p-lg">
          <h2 className="font-headline-sm text-headline-sm text-on-error-container mb-2">Cancelled</h2>
          <p className="font-body-sm text-body-sm text-on-error-container">
            {assignment?.status === "RELEASED"
              ? "This tuition was closed out after a tutor withdrew and the admin chose not to reopen it."
              : "This tuition was cancelled before a tutor was assigned."}
          </p>
          {request.rejectionReason && (
            <p className="font-body-sm text-body-sm text-on-error-container mt-2">
              Reason: {request.rejectionReason}
            </p>
          )}
        </div>
      ) : (
        <>
          {request.status === "OPEN" && <CancelOpenTuitionButton requestId={id} />}
          <ApplicantsList
            applicants={applicants.items}
            tuitionId={id}
            tuitionUid={request.tuitionUid}
            canAssign={request.status === "OPEN"}
            basePath={`/admin/tuition-requests/${id}`}
            cursorStack={cursorStack}
            nextCursor={applicants.nextCursor}
            hasNextPage={applicants.hasNextPage}
            totalCount={applicants.totalCount}
          />
        </>
      )}
    </div>
  );
}
