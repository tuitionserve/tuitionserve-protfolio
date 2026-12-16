import type { Metadata } from "next";
import { StaticPageLayout } from "@/components/public/StaticPageLayout";

export const metadata: Metadata = {
  title: "Charges & Refund Policy",
  description:
    "Tuition Serve's service charges, placement commissions, prepayment requirements, refund conditions, cancellation rules, and teacher responsibilities.",
  alternates: { canonical: "/charges-refund" },
};

const EFFECTIVE_DATE = "December 16, 2026";

export default function ChargesAndRefundsPage() {
  return (
    <StaticPageLayout
      title="Charges & Refund Policy"
      subtitle={`Effective date: ${EFFECTIVE_DATE}`}
    >
      <p>
        This Charges &amp; Refund Policy (&ldquo;Policy&rdquo;) explains the
        service charges, placement commissions, payment arrangements, refund
        conditions, cancellation procedures, and professional responsibilities
        applicable to users of Tuition Serve (&ldquo;Tuition Serve,&rdquo;
        &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;).
      </p>
      <p>
        This Policy applies primarily to Tutors using our tuition placement
        services. Parents and guardians (&ldquo;Parents&rdquo;) are also
        expected to follow the applicable communication and service
        responsibilities described below. By accepting a tuition opportunity,
        making a service payment, or proceeding with a placement, you agree
        to the applicable provisions of this Policy.
      </p>

      <h2>1. Service Charges and Placement Commission</h2>
      <p>
        Tuition Serve charges a one-time service commission for connecting
        Tutors with tuition opportunities. The applicable commission depends
        on the location and type of tuition.
      </p>

      <h3>1.1 Long-Term Tuition</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              <th className="border-b p-2">Location</th>
              <th className="border-b p-2">Service commission</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-b p-2">Kathmandu Valley</td>
              <td className="border-b p-2">20%–30%</td>
            </tr>
            <tr>
              <td className="border-b p-2">Outside Kathmandu Valley</td>
              <td className="border-b p-2">20%–30%</td>
            </tr>
            <tr>
              <td className="border-b p-2">Janakpur</td>
              <td className="border-b p-2">20%</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>1.2 Short-Term Tuition</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              <th className="border-b p-2">Location</th>
              <th className="border-b p-2">Service commission</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border-b p-2">Kathmandu Valley</td>
              <td className="border-b p-2">10%–20%</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        The exact commission applicable to an opportunity will be communicated
        before the Tutor proceeds with payment or placement. Tutors must
        confirm the applicable percentage before accepting the opportunity.
      </p>
      <p>
        Unless otherwise communicated, the commission is a one-time placement
        service charge and is not a recurring monthly commission.
      </p>

      <h2>2. Prepayment and Payment Arrangements</h2>
      <h3>2.1 Regular Tuition Vacancies</h3>
      <p>
        Most tuition opportunities published by Tuition Serve operate under a
        prepayment arrangement. Tutors accepting such opportunities must pay
        the communicated service charge in advance, according to the
        instructions provided by our administration team.
      </p>
      <h3>2.2 Special Vacancy Series: 800 and 3000</h3>
      <p>
        Tuition vacancies identified under the 800 series and 3000 series
        generally follow a different payment arrangement:
      </p>
      <ul>
        <li>Advance commission payment is generally not required.</li>
        <li>
          The applicable commission may be settled after the tuition is
          successfully fixed.
        </li>
        <li>
          Where agreed, payment may be made after the Tutor receives the first
          tuition salary.
        </li>
        <li>
          The agreed commission remains payable even when payment is deferred.
        </li>
      </ul>
      <p>
        The payment arrangement specifically communicated for an individual
        vacancy takes priority over the general payment procedure.
      </p>

      <h2>3. Demo Class Policy</h2>
      <p>
        Tuition Serve generally allows a maximum period of two days for the
        demo class process, unless a different arrangement is approved by the
        administration.
      </p>
      <ul>
        <li> Tutors must attend agreed demo classes at the scheduled time.</li>
        <li> Tutors must communicate professionally with Parents.</li>
        <li>
          Parents may evaluate the Tutor&apos;s teaching ability,
          communication, and suitability.
        </li>
        <li> Parents may accept or reject a Tutor after the demo class.</li>
        <li>
          If the Parent rejects the Tutor after the demo, the Tutor is eligible
          for a full refund of the service payment.
        </li>
        <li>
          Tutors must not demand unauthorized additional payments for demo
          classes.
        </li>
        <li>
          The demo period must not be extended without agreement from the
          Parent and, where applicable, Tuition Serve.
        </li>
      </ul>

      <h2>4. Full Refund Conditions</h2>
      <p>
        A Tutor is eligible for a 100% refund of the service payment in the
        following circumstances:
      </p>
      <h3>4.1 Cancellation by Parent Before Classes Start</h3>
      <p>
        If a Parent cancels the tuition before regular classes begin, the Tutor
        will receive a full refund of the applicable service payment.
      </p>
      <h3>4.2 Rejection After Demo Class</h3>
      <p>
        If the Tutor attends the agreed demo process but the Parent decides not
        to continue with that Tutor, a full refund will be provided.
      </p>
      <h3>4.3 Significant Change in Requirements</h3>
      <p>
        If a Parent significantly changes the previously agreed tuition
        requirements, including location, timing, subjects, or other essential
        conditions, and the Tutor cannot reasonably accept the revised
        arrangement, the Tutor may request a full refund.
      </p>
      <h3>4.4 Failure to Provide the Agreed Placement</h3>
      <p>
        If Tuition Serve receives payment but fails to provide the agreed
        placement service, the Tutor will be eligible for a full refund.
      </p>
      <h3>4.5 Cancellation by Tuition Serve</h3>
      <p>
        If Tuition Serve cancels a confirmed placement due to an issue
        attributable to us and cannot provide a suitable replacement, the
        Tutor will receive a full refund.
      </p>
      <h3>4.6 Refund Requests Within 7 Days of Joining</h3>
      <p>
        If a confirmed placement does not work out after starting, a Tutor may
        request a review and refund within <strong>seven (7) days</strong> of
        joining the tuition. Eligibility is assessed under Sections 4 and 5
        based on whether cancellation resulted from Parent requirements,
        compatibility issues reported promptly, or Tutor-side cancellation.
      </p>

      <h2>5. Cancellation by Tutors and NPR 300 Deduction</h2>
      <p>
        Tutors are responsible for checking the tuition location, timing,
        subjects, salary, duration, and personal availability before accepting
        an opportunity.
      </p>
      <p>
        If a Tutor accepts a tuition and subsequently cancels it for personal
        or avoidable reasons attributable to the Tutor, NPR 300 will be
        deducted from the service payment and the remaining balance will be
        refunded.
      </p>
      <p>Examples include:</p>
      <ul>
        <li> Cancelling because the location is too far after acceptance.</li>
        <li> Becoming unavailable at the agreed tuition time.</li>
        <li> Changing their mind after accepting the opportunity.</li>
        <li>
          Accepting another tuition and abandoning the previously accepted
          assignment.
        </li>
        <li>
          Refusing to proceed for reasons that could reasonably have been
          checked before acceptance.
        </li>
      </ul>
      <p>
        <strong>Example:</strong> If a Tutor has paid NPR 3,000 and cancels
        under the conditions described above, NPR 300 will be deducted and
        NPR 2,700 will be refunded.
      </p>
      <p>
        The deduction does not automatically apply when cancellation is
        attributable to the Parent or Tuition Serve, or when the Tutor has a
        valid reason outside their reasonable control.
      </p>

      <h2>6. Failure to Contact Parents or Attend Classes</h2>
      <p>
        Tutors must contact Parents using the agreed communication method and
        attend scheduled demo classes or tuition sessions.
      </p>
      <p>
        If a Tutor does not contact the Parent, fails to attend an agreed
        appointment, and the Parent subsequently cancels because of that
        failure, NPR 300 will be deducted from the Tutor&apos;s service
        payment and the remaining balance will be refunded.
      </p>
      <p>
        Tutors must inform Tuition Serve immediately if they cannot contact a
        Parent or attend an agreed appointment. Repeated unexplained
        non-attendance or communication failures may result in suspension from
        future tuition opportunities.
      </p>

      <h2>7. Parent Communication and Placement Status Updates</h2>
      <p>
        Tutors must keep Tuition Serve informed about the status of every
        placement, particularly where a vacancy requires prepayment. Timely
        reporting is necessary so that our administration team can follow up
        with Parents and accurately determine whether a placement has been
        confirmed.
      </p>
      <h3>7.1 Parents Do Not Respond</h3>
      <ul>
        <li>
          If a Parent does not answer calls or messages, the Tutor must inform
          Tuition Serve without unnecessary delay.
        </li>
        <li>
          Tutors should make reasonable attempts to contact the Parent through
          the agreed communication method.
        </li>
        <li>
          Tutors must not wait several days without updating the administration.
        </li>
        <li>
          If the Parent remains unreachable, the Tutor must report the situation
          so that Tuition Serve can follow up.
        </li>
      </ul>
      <h3>7.2 Parents Request More Time or a Later Joining Date</h3>
      <p>
        If a Parent says that they will confirm later, asks the Tutor to wait,
        requests a demo on another date, or asks the Tutor to start the
        following week, the Tutor must promptly report that response to
        Tuition Serve.
      </p>
      <h3>7.3 Delayed Confirmation Example</h3>
      <p>
        For example, a Tutor receives a prepayment vacancy and contacts the
        Parent. Two days later, the Parent responds and asks the Tutor to come
        the following week. The Tutor agrees but does not inform Tuition Serve.
        After a week, the Tutor reports that the tuition was not fixed and
        requests a refund.
      </p>
      <p>
        This is a failure to report a material placement update. The Tutor was
        required to inform Tuition Serve when the Parent responded and
        requested a later joining date. A Tutor must not keep an assignment
        pending without updating the administration and later report it as an
        unsuccessful placement.
      </p>
      <h3>7.4 Updates That Must Be Reported</h3>
      <p>Tutors must promptly report:</p>
      <ul>
        <li>Parents not answering calls or messages.</li>
        <li>Parents requesting a later joining date.</li>
        <li>Parents confirming or rejecting the tuition.</li>
        <li>Parents requesting or postponing a demo class.</li>
        <li>Parents asking for additional time to decide.</li>
        <li>Changes in location, timing, salary, subjects, or requirements.</li>
        <li>Any other development that affects the placement status.</li>
      </ul>
      <p>
        Important updates must preferably be reported on the same day they are
        received. Failure to report an update may affect refund eligibility
        where it prevents timely verification or results in a misleading
        cancellation claim. Refund decisions will be based on the available
        evidence and the circumstances of the case.
      </p>

      <h2>8. Attendance, Leave, and Punctuality</h2>
      <h3>8.1 Leave and Absence</h3>
      <ul>
        <li>
          Tutors who need leave must inform the Parent directly in advance.
        </li>
        <li>
          Leave must be communicated to the Parent, not only to the student.
          Informing only the student does not satisfy this requirement.
        </li>
        <li>
          For planned leave, Tutors should provide at least 24 hours&apos;
          notice whenever reasonably possible.
        </li>
        <li>
          In case of illness or an emergency, Tutors must inform the Parent as
          soon as reasonably possible.
        </li>
        <li>
          Tutors must also notify Tuition Serve when an absence affects the
          agreed tuition schedule or continuation.
        </li>
        <li>
          Tutors should coordinate compensation classes with the Parent.
        </li>
      </ul>

      <h3>8.2 Late Arrival</h3>
      <ul>
        <li> Tutors must arrive at the agreed location on time.</li>
        <li>
          If a Tutor expects to be late, the Parent must be informed beforehand.
        </li>
        <li>
          Tutors should clearly communicate their expected arrival time.
        </li>
        <li>
          Tutors must not keep Parents or students waiting without an update.
        </li>
        <li>
          Repeated unexplained lateness may result in a warning or removal from
          the placement.
        </li>
      </ul>

      <h3>8.3 Class Cancellation and Schedule Changes</h3>
      <ul>
        <li>
          Tutors should not cancel scheduled classes without a valid reason.
        </li>
        <li>
          Whenever reasonably possible, at least 24 hours&apos; notice should
          be given before cancelling a class.
        </li>
        <li>
          Emergency cancellations must be communicated as soon as possible.
        </li>
        <li>
          Missed classes and replacement classes must be discussed with the
          Parent.
        </li>
        <li>
          Changes to class timing or duration require the Parent&apos;s
          agreement.
        </li>
        <li>
          Permanent changes in availability must be communicated to the Parent
          and Tuition Serve in advance.
        </li>
      </ul>

      <h2>9. Monthly Attendance and Missed Classes</h2>
      <ul>
        <li> Tutors should maintain an accurate record of classes conducted.</li>
        <li> Missed classes must be communicated to Parents.</li>
        <li>
          Tutors and Parents should mutually agree on compensation classes.
        </li>
        <li>
          Tutors must not report classes as completed when they were not
          conducted.
        </li>
        <li>
          Tutors must not charge for classes that were not conducted unless a
          different arrangement was agreed beforehand.
        </li>
        <li>
          Attendance and salary disputes should be reported to Tuition Serve
          where our assistance is requested.
        </li>
      </ul>

      <h2>10. Professional Conduct and Teaching Responsibilities</h2>
      <p>All Tutors must:</p>
      <ul>
        <li> Treat Parents and students respectfully.</li>
        <li> Maintain appropriate professional boundaries.</li>
        <li> Avoid threatening behaviour, harassment, or inappropriate language.</li>
        <li> Never physically punish, threaten, or harass a student.</li>
        <li> Avoid unrelated personal activities during tuition time.</li>
        <li> Not use students for personal errands.</li>
        <li> Respect the family&apos;s privacy and property.</li>
        <li>
          Not share students&apos; photographs, videos, or personal information
          without appropriate permission.
        </li>
        <li>
          Not bring another person to the tuition without the Parent&apos;s
          permission.
        </li>
        <li>
          Provide teaching in accordance with the agreed subjects and academic
          requirements.
        </li>
        <li>
          Provide accurate information about qualifications, experience, and
          teaching ability.
        </li>
      </ul>

      <h2>11. Communication with Parents</h2>
      <ul>
        <li>
          Important matters concerning attendance, leave, timing, salary, and
          tuition continuation must be communicated directly to Parents.
        </li>
        <li>
          Tutors must not rely on students to deliver important administrative
          messages.
        </li>
        <li>
          Tutors should respond to reasonable Parent queries in a timely manner.
        </li>
        <li>
          Serious problems, misunderstandings, or complaints should be reported
          to Tuition Serve.
        </li>
        <li>
          All communication must remain respectful and professional.
        </li>
      </ul>

      <h2>12. Salary and Payment Responsibilities</h2>
      <ul>
        <li>
          Tutors must follow the salary agreed with the Parent before starting
          tuition.
        </li>
        <li>
          Any salary revision must be discussed and agreed with the Parent in
          advance.
        </li>
        <li>
          Tutors must not demand unauthorized additional payments.
        </li>
        <li>
          Tutors must not misrepresent the agreed salary, class duration, or
          schedule.
        </li>
        <li>
          Tuition Serve&apos;s placement commission is separate from the
          tutoring salary paid by the Parent.
        </li>
        <li>
          Payment disputes should be handled professionally and reported to
          Tuition Serve where appropriate.
        </li>
      </ul>

      <h2>13. Discontinuation of Tuition</h2>
      <ul>
        <li>
          Tutors who wish to discontinue tuition must inform the Parent
          directly.
        </li>
        <li>
          Tutors should provide at least seven days&apos; notice whenever
          reasonably possible.
        </li>
        <li>
          Tutors must also inform Tuition Serve about their decision.
        </li>
        <li>
          Tutors should not suddenly stop attending classes without
          communication, except where an emergency makes prior notice
          impracticable.
        </li>
        <li>
          Tutors should cooperate with Parents and Tuition Serve to arrange a
          reasonable transition or replacement.
        </li>
      </ul>

      <h2>14. Replacement Tutor Policy</h2>
      <ul>
        <li>
          Tutors must not independently send another person to teach in their
          place.
        </li>
        <li>
          Any replacement Tutor requires the Parent&apos;s approval.
        </li>
        <li>
          Tuition Serve should be informed before a replacement arrangement is
          made.
        </li>
        <li>
          A replacement Tutor must meet the Parent&apos;s relevant academic
          requirements.
        </li>
        <li>
          Unauthorized substitution may result in removal from the placement.
        </li>
      </ul>

      <h2>15. Commission Evasion and Direct Placement</h2>
      <p>
        Tutors must not intentionally bypass Tuition Serve to avoid a
        commission agreed for a placement introduced through our services.
        The agreed commission remains payable where the Tutor and Parent
        subsequently communicate directly about the same placement.
      </p>
      <p>
        Tutors must not provide false information about placement status,
        misuse Parent contact details, or misrepresent whether a tuition was
        successfully fixed. Any disagreement about commission must be reported
        to the administration for review.
      </p>

      <h2>16. Parent and Student Responsibilities</h2>
      <p>Parents and students are expected to:</p>
      <ul>
        <li> Provide accurate tuition requirements.</li>
        <li> Communicate respectfully with Tutors.</li>
        <li> Inform Tuition Serve if they wish to cancel a tuition request.</li>
        <li> Attend or arrange the agreed demo class.</li>
        <li>
          Report Tutor absence, misconduct, or placement-related problems to
          Tuition Serve.
        </li>
        <li>
          Discuss changes to agreed tuition conditions with the Tutor.
        </li>
        <li> Provide a safe and appropriate teaching environment.</li>
      </ul>

      <h2>17. Refund Request Procedure</h2>
      <p>
        Tutors requesting a refund must contact Tuition Serve and provide the
        following information:
      </p>
      <ul>
        <li> Full name and registered mobile number.</li>
        <li> Tuition vacancy ID.</li>
        <li> Payment amount and payment date.</li>
        <li> Transaction ID or payment screenshot.</li>
        <li> Reason for cancellation or refund request.</li>
        <li> Relevant communication or supporting evidence, if available.</li>
      </ul>
      <p>
        Refund requests will be reviewed by the administration. We may examine
        payment records, vacancy details, Parent communications, attendance
        information, and other relevant evidence before making a decision.
      </p>
      <p>
        Approved refunds will be returned through an appropriate payment
        method. Processing time may depend on the payment provider and banking
        system. Any applicable third-party transaction charges will be handled
        according to the payment provider&apos;s rules and any terms disclosed
        before payment.
      </p>

      <h2>18. Violations and Administrative Action</h2>
      <p>
        Depending on the seriousness, frequency, and circumstances of a
        violation, Tuition Serve may:
      </p>
      <ul>
        <li> Issue a warning or request an explanation.</li>
        <li> Temporarily restrict access to new tuition opportunities.</li>
        <li> Remove a Tutor from a particular placement.</li>
        <li> Suspend or terminate a Tutor account.</li>
        <li>
          Apply the relevant refund or cancellation provisions of this Policy.
        </li>
      </ul>
      <p>
        Serious misconduct, harassment, fraud, deliberate misrepresentation,
        or conduct that may endanger a student may result in immediate
        suspension while the matter is reviewed.
      </p>
      <p>
        Any deduction or refund decision must be based on the applicable
        conditions in this Policy and the circumstances of the case.
      </p>

      <h2>19. No Guarantee of Continued Tuition</h2>
      <p>
        Tuition Serve facilitates introductions and placement coordination.
        The continuation of a tutoring arrangement depends on mutual
        agreement, teaching performance, availability, and the requirements
        of the Parent and Tutor. We do not guarantee that every placement will
        continue for a particular duration.
      </p>

      <h2>20. Policy Updates</h2>
      <p>
        Tuition Serve may revise this Policy when necessary. The effective
        date above will reflect the latest revision. Updated terms will be
        published on our website. Changes to service charges will be
        communicated before they apply to new placements.
      </p>

      <h2>21. Contact</h2>
      <p>
        Questions about service charges, payments, cancellations, or refunds
        may be directed to Tuition Serve through our official contact channels:
      </p>
      <ul>
        <li>WhatsApp / Phone: +977 976-526-9150</li>
        <li>Email: tuitionserve@gmail.com</li>
        <li>
          Website:{" "}
          <a href="https://www.tuitionserve.com">www.tuitionserve.com</a>
        </li>
      </ul>
      <p>
        <strong>Tuition Serve – We Serve Best</strong>
        <br />
        Powered by Next Aspire
      </p>
    </StaticPageLayout>
  );
}
