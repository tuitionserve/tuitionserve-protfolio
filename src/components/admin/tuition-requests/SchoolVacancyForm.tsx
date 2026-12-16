"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { GRADES, SUBJECTS } from "@/lib/catalog";
import { validateSalaryAndScheduleInput } from "@/lib/rates";
import { submitSchoolVacancyAsAdmin } from "@/server/actions/school-vacancy";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import {
  errorTextClass,
  fieldWrapClass,
  inputClass,
  labelClass,
  sectionClass,
} from "@/components/public/tuition-request/formStyles";
import { LocationCascadeSelect, type LocationNodeLite } from "@/components/shared/LocationCascadeSelect";
import { SalaryAndScheduleFields } from "@/components/shared/SalaryAndScheduleFields";
import { CopyLinkButton } from "@/components/shared/CopyLinkButton";

export function SchoolVacancyForm({ provinces }: { provinces: LocationNodeLite[] }) {
  const [institutionName, setInstitutionName] = useState("");
  const [contactPersonName, setContactPersonName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [gradeId, setGradeId] = useState("");
  const [locationId, setLocationId] = useState<string | null>(null);
  const [tutorVisibleLocality, setTutorVisibleLocality] = useState("");
  const [exactAddress, setExactAddress] = useState("");
  const [monthlyFeeInput, setMonthlyFeeInput] = useState("");
  const [feeNegotiable, setFeeNegotiable] = useState(false);
  const [scheduleText, setScheduleText] = useState("");
  const [notes, setNotes] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const [submittedResult, setSubmittedResult] = useState<{ uid: string; slug: string } | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    if (!locationId) {
      const msg = "Select the school's province, district, municipality, and ward.";
      setError(msg);
      setFieldErrors({ locationId: msg });
      return;
    }
    const feeScheduleCheck = validateSalaryAndScheduleInput({
      monthlyFeeInput,
      feeNegotiable,
      scheduleText,
      minRateNpr: null,
    });
    if (!feeScheduleCheck.ok) {
      setError(feeScheduleCheck.error);
      setFieldErrors(feeScheduleCheck.fieldErrors);
      return;
    }

    const formData = new FormData();
    formData.set("institutionName", institutionName);
    formData.set("contactPersonName", contactPersonName);
    formData.set("contactPhone", contactPhone);
    formData.set("contactEmail", contactEmail);
    formData.set("subjectId", subjectId);
    formData.set("gradeId", gradeId);
    formData.set("locationId", locationId);
    formData.set("tutorVisibleLocality", tutorVisibleLocality);
    formData.set("exactAddress", exactAddress);
    formData.set("monthlyFeeNpr", monthlyFeeInput.trim());
    formData.set("feeNegotiable", String(feeNegotiable));
    formData.set("scheduleText", scheduleText.trim());
    formData.set("slotsJson", "[]");
    formData.set("notes", notes);

    startTransition(async () => {
      const result = await submitSchoolVacancyAsAdmin(formData);
      if (result.ok) {
        setSubmittedResult({ uid: result.tuitionUid, slug: result.slug });
      } else {
        setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
      }
    });
  }

  if (submittedResult) {
    const publicPath = `/vacancies/${submittedResult.slug}`;
    return (
      <div className={sectionClass}>
        <div className="flex items-center gap-3">
          <MaterialIcon name="check_circle" filled className="text-primary-container text-3xl" />
          <h2 className="font-headline-md text-headline-md text-on-surface">Vacancy published</h2>
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Vacancy <strong>{submittedResult.uid}</strong> is now live in Open Tuitions and visible on the public
          Vacancies page for tutors to discover and apply.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <CopyLinkButton path={publicPath} label="Copy Shareable Vacancy Link" variant="filled" />
          <Link
            href={publicPath}
            className="font-label-md text-label-md border border-outline-variant px-3.5 py-2 rounded-lg text-on-surface hover:border-primary-container"
          >
            View Public Vacancy
          </Link>
          <Link href="/admin/tuition-requests/open" className="font-label-md text-label-md text-primary-container px-2 py-2">
            View Open Tuitions
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className={sectionClass}>
        <h2 className="font-headline-md text-headline-md text-on-surface">School</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className={fieldWrapClass}>
            <label className={labelClass} htmlFor="institutionName">School / institution name</label>
            <input id="institutionName" className={inputClass} value={institutionName} onChange={(e) => setInstitutionName(e.target.value)} required />
            {fieldErrors.institutionName && <p className={errorTextClass}>{fieldErrors.institutionName}</p>}
          </div>
          <div className={fieldWrapClass}>
            <label className={labelClass} htmlFor="contactPersonName">Contact person</label>
            <input id="contactPersonName" className={inputClass} value={contactPersonName} onChange={(e) => setContactPersonName(e.target.value)} required />
            {fieldErrors.contactPersonName && <p className={errorTextClass}>{fieldErrors.contactPersonName}</p>}
          </div>
          <div className={fieldWrapClass}>
            <label className={labelClass} htmlFor="contactPhone">Contact phone</label>
            <input id="contactPhone" className={inputClass} value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} required />
            {fieldErrors.contactPhone && <p className={errorTextClass}>{fieldErrors.contactPhone}</p>}
          </div>
          <div className={fieldWrapClass}>
            <label className={labelClass} htmlFor="contactEmail">Contact email (optional)</label>
            <input id="contactEmail" type="email" className={inputClass} value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
            {fieldErrors.contactEmail && <p className={errorTextClass}>{fieldErrors.contactEmail}</p>}
          </div>
        </div>
      </div>

      <div className={sectionClass}>
        <h2 className="font-headline-md text-headline-md text-on-surface">Vacancy</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className={fieldWrapClass}>
            <label className={labelClass} htmlFor="subjectId">Subject</label>
            <select id="subjectId" className={inputClass} value={subjectId} onChange={(e) => setSubjectId(e.target.value)} required>
              <option value="" disabled>Select subject</option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
            {fieldErrors.subjectId && <p className={errorTextClass}>{fieldErrors.subjectId}</p>}
          </div>
          <div className={fieldWrapClass}>
            <label className={labelClass} htmlFor="gradeId">Grade</label>
            <select id="gradeId" className={inputClass} value={gradeId} onChange={(e) => setGradeId(e.target.value)} required>
              <option value="" disabled>Select grade</option>
              {GRADES.map((g) => (
                <option key={g.id} value={g.id}>{g.label}</option>
              ))}
            </select>
            {fieldErrors.gradeId && <p className={errorTextClass}>{fieldErrors.gradeId}</p>}
          </div>
        </div>
      </div>

      <div className={sectionClass}>
        <h2 className="font-headline-md text-headline-md text-on-surface">Location</h2>
        <LocationCascadeSelect provinces={provinces} onChange={(id) => setLocationId(id)} />
        {fieldErrors.locationId && <p className={errorTextClass}>{fieldErrors.locationId}</p>}
        <div className={fieldWrapClass}>
          <label className={labelClass} htmlFor="tutorVisibleLocality">Area / locality</label>
          <input
            id="tutorVisibleLocality"
            className={inputClass}
            value={tutorVisibleLocality}
            onChange={(e) => setTutorVisibleLocality(e.target.value)}
            placeholder="e.g. New Baneshwor"
            required
          />
          {fieldErrors.tutorVisibleLocality && <p className={errorTextClass}>{fieldErrors.tutorVisibleLocality}</p>}
        </div>
        <div className={fieldWrapClass}>
          <label className={labelClass} htmlFor="exactAddress">Exact address (private)</label>
          <textarea id="exactAddress" className={inputClass} rows={2} value={exactAddress} onChange={(e) => setExactAddress(e.target.value)} required />
          {fieldErrors.exactAddress && <p className={errorTextClass}>{fieldErrors.exactAddress}</p>}
        </div>
      </div>

      <SalaryAndScheduleFields
        minRateNpr={null}
        monthlyFeeInput={monthlyFeeInput}
        onMonthlyFeeChange={(value) => {
          setMonthlyFeeInput(value);
          setError(null);
          setFieldErrors((prev) => {
            if (!prev.monthlyFeeNpr) return prev;
            const next = { ...prev };
            delete next.monthlyFeeNpr;
            return next;
          });
        }}
        feeNegotiable={feeNegotiable}
        onFeeNegotiableChange={(checked) => {
          setFeeNegotiable(checked);
          setError(null);
          setFieldErrors((prev) => {
            if (!prev.monthlyFeeNpr) return prev;
            const next = { ...prev };
            delete next.monthlyFeeNpr;
            return next;
          });
        }}
        scheduleText={scheduleText}
        onScheduleTextChange={(value) => {
          setScheduleText(value);
          setError(null);
          setFieldErrors((prev) => {
            if (!prev.scheduleText) return prev;
            const next = { ...prev };
            delete next.scheduleText;
            return next;
          });
        }}
        feeError={fieldErrors.monthlyFeeNpr}
        scheduleError={fieldErrors.scheduleText}
        feeHint="Enter the monthly salary offered by the school in NPR, or mark it as negotiable."
        schedulePlaceholder="e.g. Sunday to Friday, 9:00 AM – 3:00 PM"
      />

      <div className={sectionClass}>
        <h2 className="font-headline-md text-headline-md text-on-surface">Notes (optional)</h2>
        <textarea className={inputClass} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything tutors should know?" />
      </div>

      {error && <p role="alert" className={errorTextClass}>{error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="self-end bg-primary-container text-on-primary font-label-md text-label-md rounded-lg px-6 py-3 shadow-sm hover:shadow-md transition-all disabled:opacity-60"
      >
        {pending ? "Posting..." : "Post Vacancy"}
      </button>
    </form>
  );
}
