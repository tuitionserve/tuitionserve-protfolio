import type { BLOG_CATEGORIES } from "./blog-schema";
import type { AvailabilitySlot, TutorGenderPreference } from "./types";

export interface SeedBlogSpec {
  docId: string;
  title: string;
  category: (typeof BLOG_CATEGORIES)[number];
  tags: string[];
  excerpt: string;
  content: string;
  daysAgo: number;
}

export interface SeedVacancySpec {
  docId: string;
  studentDocId: string;
  cityKeywords: string[];
  defaultLocality: string;
  defaultExactAddress: string;
  gradeId: string;
  subjectIds: string[];
  tutorGenderPreference: TutorGenderPreference;
  monthlyFeeNpr: number | null;
  feeNegotiable: boolean;
  scheduleText: string;
  slots: AvailabilitySlot[];
  notes: string;
  daysAgo: number;
}

export const SEED_PARENT_DOC_ID = "seed-adsense-parent-01";

export const SEED_BLOG_POSTS: readonly SeedBlogSpec[] = [
  {
    docId: "seed-adsense-blog-01",
    title: "How to Choose the Right Home Tutor for Your Child in Nepal",
    category: "Parent Guide",
    tags: ["home-tuition", "parents", "nepal", "tutoring"],
    excerpt:
      "A practical checklist for parents evaluating subject knowledge, teaching temperament, schedule consistency, and curriculum familiarity before confirming a home tutor.",
    daysAgo: 12,
    content: `Finding a dependable home tutor involves much more than matching someone who scored well in school. A strong home tutor builds steady study habits, identifies foundational gaps early, and adjusts pacing to match how your child learns.

## 1. Match the Tutor to Your Child's Curriculum

Schools across Nepal follow several distinct boards—**NEB (National Curriculum)**, **CBSE**, **Cambridge International (IGCSE / AS & A-Level)**, and **IB**. Before confirming a tutor, verify that they actively teach or hold academic background in that specific syllabus. For example, IB and A-Level assessments emphasize analytical explanations and past-paper rubrics, whereas NEB Grade 10 (SEE) and +2 require strong alignment with CDC marking schemes.

## 2. Focus on Teaching Clarity Over Degrees Alone

Advanced degrees demonstrate subject mastery, yet patience and clarity matter just as much in one-on-one sessions. During your first week, look for signs that the tutor:

- Breaks difficult topics down using real-world examples instead of rushing through textbook definitions
- Encourages the student to solve problems aloud so misconceptions surface immediately
- Checks school notebooks and upcoming unit tests rather than teaching in isolation
- Leaves structured practice work that the student can complete independently between visits

## 3. Set Clear Schedule and Study Goals Early

Consistency creates momentum. Agree on realistic weekly days, session duration (commonly 60 to 90 minutes depending on grade level), and monthly milestones. When parents, students, and tutors share clear expectations—such as strengthening Class 8 algebra before final exams or building daily English reading confidence in Grade 4—progress becomes easy to measure.

## 4. Keep Communication Practical and Safe

When working with an admin-reviewed matching service like [Tuition Serve](/about), credential screening and initial fit checks happen before any home visit is arranged. Parents should still designate a quiet, well-lit study space at home, avoid frequent last-minute schedule changes, and review progress briefly with the tutor every two to three weeks.

Ready to find a vetted teacher for your child? You can review typical rates on our [Home Tuition Rate List](/rates) or [submit a tutor request](/request-tutor) anytime with no account required.`,
  },
  {
    docId: "seed-adsense-blog-02",
    title: "SEE Preparation Guide: Building a Realistic 12-Week Study Plan",
    category: "Exam Prep",
    tags: ["see-exam", "grade-10", "study-plan", "neb"],
    excerpt:
      "Turn Class 10 board exam preparation into manageable weekly milestones across Compulsory Mathematics, Science, English, and Optional subjects.",
    daysAgo: 9,
    content: `Grade 10 Secondary Education Examination (SEE) preparation often feels overwhelming when students wait until the final month to revise an entire academic year. Breaking revision into a structured **12-week plan** reduces anxiety and steadily improves mock-exam scores.

## Weeks 1 to 4: Close Foundational Gaps

Use the first four weeks to review weak chapters before jumping straight into timed model sets. Make a two-column checklist per subject: topics you can already solve accurately, and topics that cause frequent mistakes.

- **Compulsory & Optional Mathematics:** Revisit algebraic manipulation, geometry proofs, trigonometry identities, and mensuration formulas daily with 10 to 15 practice problems.
- **Science:** Focus on physics numerical problems, balanced chemical equations, and labeled biology diagrams—these carry dependable marks when practiced cleanly.
- **Languages (English & Nepali):** Practice structured essay outlines, unseen comprehension answers, and grammar transformations twice a week.

## Weeks 5 to 8: Switch to Chapter-Wise Past Questions

Once core concepts feel comfortable, solve past SEE and provincial questions sorted by chapter. Instead of merely reading solved guides, write complete step-by-step answers on paper. Checking your own work against NEB marking schemes teaches you where step marks are awarded.

### Keep an Error Notebook

Maintain one slim notebook solely for mistakes made during practice. Record why an error happened—a sign flip, a missing unit, or misreading the prompt—and review those pages every Saturday morning. Most students gain 10 to 15 percent more marks simply by eliminating repeated careless errors.

## Weeks 9 to 12: Timed Full-Length Practice

During the final month, complete at least two full three-hour past papers every week under realistic exam timing without notes nearby. Analyze time spent per section so long questions never leave easy short-answer questions unfinished.

If a student needs focused one-on-one help in Mathematics, Science, or English ahead of board exams, explore [supported subjects on Tuition Serve](/courses) or [request a dedicated SEE tutor](/request-tutor).`,
  },
  {
    docId: "seed-adsense-blog-03",
    title: "Grade 11 and 12 Study Tips: Succeeding in +2 Science and Management",
    category: "Study Tips",
    tags: ["plus-two", "grade-11", "grade-12", "neb"],
    excerpt:
      "How higher secondary students can adjust smoothly to the jump in syllabus depth across Physics, Chemistry, Accountancy, and Economics.",
    daysAgo: 7,
    content: `Many students are surprised by how quickly academic pace accelerates between Grade 10 and Grade 11 (+2). Whether you choose **Science** or **Management**, memorizing notes right before terminal exams stops working once questions test multi-step application.

## Why the +2 Transition Feels Steep

Grade 11 introduces deeper mathematical rigor, technical terminology, and larger syllabi across every subject. Falling behind in the first term makes later chapters harder because advanced lessons build directly on earlier basics—especially in calculus, stoichiometry, mechanics, and journal-to-balance-sheet accounting.

## Weekly Study Habits That Hold Up Under Pressure

### 1. Review Notes the Same Evening

Spending just 20 minutes rewriting messy classroom examples cleanly the same day keeps derivations and formulas fresh. Add short margin notes explaining *why* each step works so revision three months later takes half the time.

### 2. Balance Problem-Solving With Conceptual Reading

- **Science stream:** Pair textbook theory with numerical sets from day one. After studying kinematics or chemical equilibrium, solve five varied problems immediately rather than leaving numericals for exam week.
- **Management stream:** Practice Accountancy ledgers, cash flow statements, and ratio analysis steadily alongside conceptual writing in Economics and Business Studies.

### 3. Protect Sleep and Weekly Mock Review

Pulling late-night cram sessions harms recall speed and concentration during three-hour board exams. A steady 90-minute evening study block six days a week—paired with targeted weekend revision—consistently outperforms last-minute marathon reading.

### 4. Know When External Support Saves Time

Many Grade 11 and 12 students wait until pre-board results before asking for extra help. In reality, clearing a stumbling block in October or November—such as organic reaction mechanisms, vector calculus, or partnership adjustments—prevents weeks of frustration later. Keep a short running list of unresolved classroom questions every Friday so each home tuition session targets genuine weak points instead of re-explaining topics you already know.

When one or two subjects start slowing down overall confidence, early one-on-one coaching makes a big difference. Compare expected fee brackets on the [Tuition Serve Rate List](/rates) or reach out via [Request a Tutor](/request-tutor).`,
  },
  {
    docId: "seed-adsense-blog-04",
    title: "NEB, CBSE, IB, and Cambridge A-Level: Choosing Academic Support",
    category: "Parent Guide",
    tags: ["cbse", "ib", "a-level", "igcse", "curricula"],
    excerpt:
      "Understand how assessment styles differ across national and international school boards in Nepal so home tutoring matches what teachers expect in class.",
    daysAgo: 5,
    content: `Across Kathmandu Valley, Pokhara, and major cities in Nepal, families now choose from multiple school systems. Understanding how your child's school board tests knowledge ensures home tutoring strengthens real classroom performance rather than creating confusion.

## NEB (National Curriculum)

From basic grades through SEE and Grade 12, NEB prioritizes thorough syllabus completion, neat step-by-step derivation, and familiarity with model question formats. Strong tutors reinforce textbook fundamentals first and track term-exam pacing closely.

## CBSE Curriculum

CBSE schools follow NCERT structures with application-focused board papers in Class 10 and Class 12. Students benefit from practicing assertion-reasoning questions, case-based prompts, and concise step presentation straight from NCERT exercises.

## Cambridge International (IGCSE, AS & A-Level)

Cambridge papers emphasize command words (*state*, *explain*, *evaluate*, *derive*) and data-interpretation skills. A tutor experienced with Cambridge mark schemes helps students practice *how* examiners award points so concise, accurate answers replace vague paragraphs.

## International Baccalaureate (PYP, MYP & DP)

IB learners balance inquiry-driven coursework, Internal Assessments (IAs), and criterion-referenced grading alongside final examinations. Rather than drilling rote answers, effective IB tutors coach structured investigation, research precision, and conceptual links across topics.

## Practical Questions Parents Can Ask First

Whether your child studies under NEB, CBSE, Cambridge, or IB, asking three clear questions before starting tuition keeps everyone aligned:

- Does the tutor have prior teaching experience or university coursework in this specific curriculum and grade band?
- How will weekly sessions balance current school homework, upcoming class quizzes, and deeper conceptual gaps from earlier grades?
- Will parents receive a brief monthly summary of covered topics, homework completion, and readiness for upcoming terminal exams?

Clearly sharing your child's school board when submitting requirements helps our team match the right specialist faster. You can see full subject and level coverage on our [Courses & Curricula page](/courses) or ask our coordination team for curriculum-matched support on the [Contact page](/contact).`,
  },
  {
    docId: "seed-adsense-blog-05",
    title: "Active Recall and Spaced Revision: Practical Habits for Grades 6–12",
    category: "Study Tips",
    tags: ["active-recall", "study-techniques", "exam-prep", "students"],
    excerpt:
      "Replace passive re-reading with practical recall, self-testing, and spaced review methods that improve long-term memory across school subjects.",
    daysAgo: 3,
    content: `Re-reading highlighted textbooks feels productive because the page looks familiar, yet students often freeze when facing a blank exam sheet. Cognitive science consistently shows that **active recall** and **spaced repetition** build far stronger exam memory in less total study time.

## What Active Recall Looks Like in Daily Study

Instead of reading a chapter three times in a row, close the book after one focused pass and force your brain to retrieve what you just studied:

1. **Blank-page summary:** Write every formula, definition, or concept diagram you remember from a Science or Economics topic on a blank sheet, then check against your notes in a different pen color to spot gaps.
2. **Closed-book problem sets:** Attempt end-of-chapter Mathematics or Accountancy questions without looking at worked examples first, even if you get stuck partway.
3. **Teach it aloud:** Explain a concept simply—as if teaching a younger sibling—to uncover areas where understanding is still fuzzy.

## Spacing Review Over Weeks Instead of Days

Reviewing a topic once after **2 days**, again after **1 week**, and once more after **3 weeks** takes shorter blocks than marathon cramming while preventing forgetting before terminal exams.

### A Simple 45-Minute Study Cycle

- **First 25 minutes:** Work on one concrete topic or problem type with phones kept in another room.
- **Next 15 minutes:** Self-test using 4 to 5 mixed questions without notes.
- **Last 5 minutes:** Write down any formula or rule you hesitated on into a weekend review list.

## Tracking Real Improvement Week by Week

Students often get discouraged when scores do not jump overnight. Measure consistency instead: track how many 45-minute recall blocks you completed each week and how many items moved *out* of your weekend review list cleanly. Parents supporting younger learners in Grades 6 to 8 can encourage the same habit by asking them to summarize one key takeaway from school or tuition in two clear sentences after dinner.

Want structured guidance building disciplined daily study routines? [Browse open tuition opportunities](/vacancies) if you teach, or [request a home tutor](/request-tutor) for your family.`,
  },
  {
    docId: "seed-adsense-blog-06",
    title: "How Tutors on Tuition Serve Can Build Strong Profiles and First Lessons",
    category: "Tutor Guide",
    tags: ["tutors", "teaching-tips", "applications", "nepal"],
    excerpt:
      "Practical guidance for aspiring and experienced home tutors on presenting verified qualifications, setting realistic schedules, and running a great first week.",
    daysAgo: 1,
    content: `Parents and schools rely on clear, accurate information when Tuition Serve's coordination team selects a tutor for an open vacancy. Taking 15 extra minutes to prepare an honest, complete profile significantly improves your chances of being shortlisted.

## 1. Keep Subjects, Grades, and Availability Accurate

Only select subjects and grade levels you are confident teaching without heavy last-minute preparation. If you specialize in Grade 9–10 Compulsory & Optional Mathematics or Grade 11–12 Accountancy, highlight that focus clearly in your teaching experience summary alongside boards you know well (NEB, CBSE, IGCSE, A-Level, or IB).

## 2. Upload a Clean, Updated CV

Admins review every CV before approving profiles and recommending applicants to families. Make sure your CV highlights:

- Highest academic qualification, university/college, and ongoing study year if currently enrolled
- Any classroom, coaching-center, or one-on-one home tutoring experience with specific grade levels
- Teaching strengths such as board exam preparation, bilingual explanation, or patience with foundational learners

## 3. Apply Thoughtfully to Open Tuitions

Before applying on [Available Vacancies](/vacancies), check the visible neighborhood locality and weekly time slots carefully so you can commit reliably for an entire academic term. Punctuality and clear communication with parents during the first two weeks earn lasting trust and word-of-mouth referrals.

## 4. Structure Your First Week Well

When assigned to a new student, spend the first two classes calmly diagnosing current textbook mastery rather than rushing forward with advanced worksheets. Check school notebooks, talk through recent exam papers, and agree with parents on a simple monthly check-in routine so expectations stay transparent for everyone involved.

Ready to start teaching? Create your tutor account on the [Registration page](/register) and complete onboarding for admin verification.`,
  },
];

export const SEED_VACANCY_TEMPLATES: readonly SeedVacancySpec[] = [
  {
    docId: "seed-adsense-vac-01",
    studentDocId: "seed-adsense-student-01",
    cityKeywords: ["kathmandu", "काठमाडौँ", "काठमाण्डौ"],
    defaultLocality: "New Baneshwor",
    defaultExactAddress: "[Sample - Remove Later] Baneshwor Coordination Reference",
    gradeId: "grade-10",
    subjectIds: ["mathematics", "science"],
    tutorGenderPreference: "ANY",
    monthlyFeeNpr: 10000,
    feeNegotiable: true,
    scheduleText: "Sun, Tue & Thu · 5:30 PM – 7:00 PM",
    slots: [
      { dayOfWeek: "SUN", startTime: "17:30", endTime: "19:00" },
      { dayOfWeek: "TUE", startTime: "17:30", endTime: "19:00" },
      { dayOfWeek: "THU", startTime: "17:30", endTime: "19:00" },
    ],
    notes:
      "Looking for a patient Grade 10 (SEE / NEB) home tutor comfortable guiding both Compulsory Mathematics and Science numerical problem-solving.",
    daysAgo: 4,
  },
  {
    docId: "seed-adsense-vac-02",
    studentDocId: "seed-adsense-student-02",
    cityKeywords: ["lalitpur", "ललितपुर"],
    defaultLocality: "Jhamsikhel / Patan",
    defaultExactAddress: "[Sample - Remove Later] Lalitpur Coordination Reference",
    gradeId: "grade-12",
    subjectIds: ["accountancy", "economics"],
    tutorGenderPreference: "ANY",
    monthlyFeeNpr: 15000,
    feeNegotiable: true,
    scheduleText: "Mon, Wed & Fri · 7:00 AM – 8:30 AM (Before college)",
    slots: [
      { dayOfWeek: "MON", startTime: "07:00", endTime: "08:30" },
      { dayOfWeek: "WED", startTime: "07:00", endTime: "08:30" },
      { dayOfWeek: "FRI", startTime: "07:00", endTime: "08:30" },
    ],
    notes:
      "Morning session before college hours for Grade 12 NEB Management stream covering Accountancy ledgers and Economics concepts.",
    daysAgo: 3,
  },
  {
    docId: "seed-adsense-vac-03",
    studentDocId: "seed-adsense-student-03",
    cityKeywords: ["pokhara", "पोखरा"],
    defaultLocality: "Lakeside / Baidam",
    defaultExactAddress: "[Sample - Remove Later] Pokhara Coordination Reference",
    gradeId: "grade-7",
    subjectIds: ["all-subjects"],
    tutorGenderPreference: "FEMALE",
    monthlyFeeNpr: 7500,
    feeNegotiable: false,
    scheduleText: "Sun, Mon, Wed & Thu · 4:30 PM – 6:00 PM",
    slots: [
      { dayOfWeek: "SUN", startTime: "16:30", endTime: "18:00" },
      { dayOfWeek: "MON", startTime: "16:30", endTime: "18:00" },
      { dayOfWeek: "WED", startTime: "16:30", endTime: "18:00" },
      { dayOfWeek: "THU", startTime: "16:30", endTime: "18:00" },
    ],
    notes:
      "Evening daily homework guidance and foundation strengthening in English, Mathematics, and Science for a Grade 7 student.",
    daysAgo: 2,
  },
  {
    docId: "seed-adsense-vac-04",
    studentDocId: "seed-adsense-student-04",
    cityKeywords: ["bhaktapur", "भक्तपुर"],
    defaultLocality: "Suryabinayak",
    defaultExactAddress: "[Sample - Remove Later] Bhaktapur Coordination Reference",
    gradeId: "grade-11",
    subjectIds: ["physics", "chemistry"],
    tutorGenderPreference: "MALE",
    monthlyFeeNpr: 16000,
    feeNegotiable: true,
    scheduleText: "Sun, Tue & Fri · 6:00 PM – 7:30 PM",
    slots: [
      { dayOfWeek: "SUN", startTime: "18:00", endTime: "19:30" },
      { dayOfWeek: "TUE", startTime: "18:00", endTime: "19:30" },
      { dayOfWeek: "FRI", startTime: "18:00", endTime: "19:30" },
    ],
    notes:
      "Grade 11 Science tuition focused on mechanics derivations, numericals, and organic chemistry fundamentals.",
    daysAgo: 1,
  },
  {
    docId: "seed-adsense-vac-05",
    studentDocId: "seed-adsense-student-05",
    cityKeywords: ["kathmandu", "काठमाडौँ", "काठमाण्डौ"],
    defaultLocality: "Chabahil / Boudha",
    defaultExactAddress: "[Sample - Remove Later] Chabahil Coordination Reference",
    gradeId: "grade-8",
    subjectIds: ["mathematics", "science", "english"],
    tutorGenderPreference: "FEMALE",
    monthlyFeeNpr: 8500,
    feeNegotiable: true,
    scheduleText: "Sun, Tue & Thu · 4:30 PM – 6:00 PM",
    slots: [
      { dayOfWeek: "SUN", startTime: "16:30", endTime: "18:00" },
      { dayOfWeek: "TUE", startTime: "16:30", endTime: "18:00" },
      { dayOfWeek: "THU", startTime: "16:30", endTime: "18:00" },
    ],
    notes:
      "BLE (Grade 8) preparation covering Mathematics practice, Science concept building, and English grammar & essay writing.",
    daysAgo: 5,
  },
  {
    docId: "seed-adsense-vac-06",
    studentDocId: "seed-adsense-student-06",
    cityKeywords: ["lalitpur", "ललितपुर"],
    defaultLocality: "Satdobato / Imadol",
    defaultExactAddress: "[Sample - Remove Later] Satdobato Coordination Reference",
    gradeId: "grade-5",
    subjectIds: ["all-subjects"],
    tutorGenderPreference: "ANY",
    monthlyFeeNpr: 5500,
    feeNegotiable: false,
    scheduleText: "Sun–Thu · 4:00 PM – 5:30 PM (Weekday homework support)",
    slots: [
      { dayOfWeek: "SUN", startTime: "16:00", endTime: "17:30" },
      { dayOfWeek: "MON", startTime: "16:00", endTime: "17:30" },
      { dayOfWeek: "TUE", startTime: "16:00", endTime: "17:30" },
      { dayOfWeek: "WED", startTime: "16:00", endTime: "17:30" },
      { dayOfWeek: "THU", startTime: "16:00", endTime: "17:30" },
    ],
    notes:
      "Daily weekday homework support and reading habit coaching for a Grade 5 CBSE student.",
    daysAgo: 6,
  },
  {
    docId: "seed-adsense-vac-07",
    studentDocId: "seed-adsense-student-07",
    cityKeywords: ["biratnagar", "बिराटनगर", "विराटनगर"],
    defaultLocality: "Traffic Chowk / Biratnagar",
    defaultExactAddress: "[Sample - Remove Later] Biratnagar Coordination Reference",
    gradeId: "grade-9",
    subjectIds: ["mathematics", "computer-science"],
    tutorGenderPreference: "ANY",
    monthlyFeeNpr: 9500,
    feeNegotiable: true,
    scheduleText: "Mon, Wed & Fri · 5:00 PM – 6:30 PM",
    slots: [
      { dayOfWeek: "MON", startTime: "17:00", endTime: "18:30" },
      { dayOfWeek: "WED", startTime: "17:00", endTime: "18:30" },
      { dayOfWeek: "FRI", startTime: "17:00", endTime: "18:30" },
    ],
    notes:
      "Looking for a tutor confident in Grade 9 Compulsory & Optional Mathematics along with QBASIC/programming basics.",
    daysAgo: 7,
  },
  {
    docId: "seed-adsense-vac-08",
    studentDocId: "seed-adsense-student-08",
    cityKeywords: ["bharatpur", "भरतपुर"],
    defaultLocality: "Narayangarh / Bharatpur",
    defaultExactAddress: "[Sample - Remove Later] Bharatpur Coordination Reference",
    gradeId: "grade-10",
    subjectIds: ["english", "science"],
    tutorGenderPreference: "FEMALE",
    monthlyFeeNpr: 12000,
    feeNegotiable: true,
    scheduleText: "Sun, Tue & Thu · 6:30 AM – 8:00 AM (Morning SEE prep)",
    slots: [
      { dayOfWeek: "SUN", startTime: "06:30", endTime: "08:00" },
      { dayOfWeek: "TUE", startTime: "06:30", endTime: "08:00" },
      { dayOfWeek: "THU", startTime: "06:30", endTime: "08:00" },
    ],
    notes:
      "Morning SEE preparation session focused on Science numericals, balanced equations, and structured English comprehension.",
    daysAgo: 8,
  },
  {
    docId: "seed-adsense-vac-09",
    studentDocId: "seed-adsense-student-09",
    cityKeywords: ["butwal", "बुटवल"],
    defaultLocality: "Milanchowk / Butwal",
    defaultExactAddress: "[Sample - Remove Later] Butwal Coordination Reference",
    gradeId: "grade-12",
    subjectIds: ["biology", "chemistry"],
    tutorGenderPreference: "ANY",
    monthlyFeeNpr: 17000,
    feeNegotiable: false,
    scheduleText: "Sun, Wed & Fri · 5:30 PM – 7:00 PM",
    slots: [
      { dayOfWeek: "SUN", startTime: "17:30", endTime: "19:00" },
      { dayOfWeek: "WED", startTime: "17:30", endTime: "19:00" },
      { dayOfWeek: "FRI", startTime: "17:30", endTime: "19:00" },
    ],
    notes:
      "NEB Grade 12 Biology & Chemistry tutoring ahead of board exams with weekly past-paper review.",
    daysAgo: 9,
  },
  {
    docId: "seed-adsense-vac-10",
    studentDocId: "seed-adsense-student-10",
    cityKeywords: ["kathmandu", "काठमाडौँ", "काठमाण्डौ"],
    defaultLocality: "Kalanki / Sanepa Edge",
    defaultExactAddress: "[Sample - Remove Later] Kalanki Coordination Reference",
    gradeId: "bachelor-level",
    subjectIds: ["accountancy", "mathematics"],
    tutorGenderPreference: "MALE",
    monthlyFeeNpr: 14000,
    feeNegotiable: true,
    scheduleText: "Mon & Thu · 6:00 PM – 7:30 PM, Sat · 9:00 AM – 10:30 AM",
    slots: [
      { dayOfWeek: "MON", startTime: "18:00", endTime: "19:30" },
      { dayOfWeek: "THU", startTime: "18:00", endTime: "19:30" },
      { dayOfWeek: "SAT", startTime: "09:00", endTime: "10:30" },
    ],
    notes:
      "Undergraduate BBS/BBA financial accounting and business statistics coaching with exam problem sets.",
    daysAgo: 10,
  },
];
