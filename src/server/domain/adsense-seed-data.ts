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
  {
    docId: "seed-adsense-blog-07",
    title: "BLE Grade 8 Exam Guide: Building Maths and Science Habits Before SEE",
    category: "Exam Prep",
    tags: ["ble", "grade-8", "mathematics", "science", "nepal"],
    excerpt:
      "Why Class 8 Basic Level Examination concepts decide Grade 9 and 10 confidence, and how parents can structure practical weekly revision at home.",
    daysAgo: 2,
    content: `Grade 8 is the quiet turning point in school mathematics and science across Nepal. Students who scrape through the Basic Level Examination (BLE) by memorizing model answers almost always struggle when Grade 9 introduces quadratic proofs, physics equations of motion, and chemical balancing.

## Why Class 8 Concepts Carry Into Class 9 and 10

About 70 percent of early Grade 9 Compulsory Mathematics and Science builds straight on Grade 8 chapters:

- **Algebraic expressions and linear equations:** Factorizing cleanly, transposing terms across an equals sign, and reading word problems accurately without guessing formulas.
- **Euclidean geometry foundations:** Writing proper given/to-prove/statement/reason columns on parallel lines and triangles instead of eyeballing diagrams.
- **Matter, density, and energy transfer:** Relating SI units, calculating velocity or work, and drawing accurate ray and circuit sketches.

When these skills feel mechanical in Grade 8, students enter SEE preparation calmly instead of needing rescue tuition a year later.

## A Weekly Grade 8 Home Routine (Four Days Is Enough)

Most Class 8 learners do not need seven-day coaching. Four focused 75-minute sessions per week alongside regular school homework cover the entire year cleanly:

1. **Sunday & Tuesday (Mathematics):** Spend 20 minutes checking school exercise errors, then work through 8–10 mixed textbook problems with full step layout.
2. **Wednesday (Science):** Draw and label one chapter diagram from memory and solve 5 numerical or equation-balancing questions without looking at the solution guide.
3. **Thursday (English & Nepali Composition):** Write one structured paragraph, letter, or comprehension passage with explicit teacher feedback on tense consistency and vocabulary.

## Keeping Budget and Expectations Clear

Standard Grade 8 home tuition in Kathmandu Valley typically ranges between **Rs. 8,000 and Rs. 9,000 per month** depending on subject count and weekly frequency. Reviewing the [Home Tuition Rate List](/rates) upfront keeps parent and tutor expectations clear from day one.

Need reliable one-on-one BLE coaching in your neighborhood? Submit your preferred schedule on [Request a Tutor](/request-tutor) or review [Courses & Curricula](/courses).`,
  },
  {
    docId: "seed-adsense-blog-08",
    title: "What Home Tuition Costs in Nepal: Understanding Rates Across Grades and Boards",
    category: "Parent Guide",
    tags: ["tuition-fees", "rates", "nepal", "kathmandu", "parents"],
    excerpt:
      "A clear breakdown of typical monthly home tuition salaries in Nepal by grade level, international curriculum depth, teacher experience, and seasonal timing.",
    daysAgo: 4,
    content: `Parents often hesitate before requesting a home tutor because informal tuition quotes vary wildly from one street to the next. Setting a realistic monthly salary early attracts stronger teachers quickly and avoids awkward renegotiations mid-term.

## Baseline Monthly Brackets by Grade Level

In Kathmandu Valley and major municipal cities, full-academic-year home tuition budgets generally scale with syllabus complexity and travel commitment:

- **Pre-Primary & Grades 1–5:** **Rs. 5,000–6,000/month** for patient foundation guidance, handwriting, reading fluency, and daily school homework support.
- **Grade 6 to Grade 9:** Starts around **Rs. 6,000/month** in Grade 6 and rises roughly Rs. 1,000 per grade level up to **Rs. 9,000–10,000/month** in Grade 9 as Optional Mathematics and quantitative science intensify.
- **Grade 10 (SEE):** Starts around **Rs. 10,000/month** when hired for the full academic year, **Rs. 12,000 onwards** for urgent post-Kartik board preparation, and up to **Rs. 15,000/month** for veteran SEE specialists.
- **Grade 11 & 12 (+2):** Ranges from **Rs. 12,000–15,000/month** for a single core paper (such as Physics, Accountancy, or Mathematics) up to **Rs. 20,000+/month** when covering full multi-subject Science or Management loads.

## What Pushes Rates Higher (and Why)

### 1. International School Curricula
Boards such as **CBSE**, **Cambridge IGCSE / AS / A-Level**, and **IB (PYP, MYP, DP)** require past-paper rubric familiarity, extended coursework guidance, and English technical precision. Families typically budget **Rs. 2,000–5,000** above equivalent national-curriculum rates, or hourly rates for specialized A-Level/IB papers.

### 2. Short Pre-Exam Timeframes
Wait until Mangsir or Poush to hire for March/April exams, and the tutor must compress nine months of missed foundations into three months—requiring daily availability and intensive mock grading.

### 3. Single-Gender or Niche Subject Constraints
Specialized subject combinations (for example Grade 12 Chemistry + Organic Mechanisms plus Mathematics in remote wards) shrink the candidate pool, making fair compensation crucial.

## Confirm Your Budget and Placement Protections

You can check full tier tables on the [Tuition Serve Rate List](/rates), confirm transparent 7-day placement protections in our [Charges & Refund Policy](/charges-refund), and submit requirements anytime at [Find a Tutor](/request-tutor).`,
  },
  {
    docId: "seed-adsense-blog-09",
    title: "Helping Primary Students (Grades 1–5) Build Independent Homework Habits",
    category: "Parent Guide",
    tags: ["primary", "grade-1-to-5", "homework", "reading", "parents"],
    excerpt:
      "Simple 45-minute evening study routines for Grades 1 to 5 that strengthen reading, mental arithmetic, and neat writing without exhausting young children.",
    daysAgo: 6,
    content: `At Grades 1 to 5, the real goal of after-school tuition is not finishing an extra worksheet faster—it is helping a child focus independently, read accurately without skipping lines, and explain small maths steps out loud.

## Why Overly Long Tuition Sessions Backfire for Young Kids

Scheduling two full hours after an eight-hour school day leaves a seven- or nine-year-old restless and resistant to books. Research and classroom practice consistently favor **45 to 60 focused minutes** five days a week, scheduled after a snack and short rest rather than immediately off the school bus.

## Three Anchors for Every Grade 1–5 Session

### 1. Ten Minutes of Reading Aloud (English & Nepali)
Ask the student to read one short paragraph aloud at a calm pace while pointing with a pencil only when needed. Pause to ask two real questions: *"What happened first?"* and *"Why did the character do that?"* Reading aloud improves spelling, sentence rhythm, and oral confidence simultaneously.

### 2. Hands-On Number Sense Over Endless Copying
Before rushing through three pages of sums, confirm core place-value, multiplication tables, and fraction pictures using everyday examples—coins, clock faces, or folded paper strips. Five carefully checked word problems teach more than thirty rushed rows of repetitive addition.

### 3. Clean School-Bag Reset
Use the final five minutes to check the next day's diary, verify every homework page is neat and dated, and pack sharpened pencils cleanly. Teaching children to own that small closing ritual builds pride and independence.

## What Parents Should Observe During the First Two Weeks

Watch whether your child looks calmer approaching difficult words and whether the tutor adapts explanations instead of raising their voice when a child forgets yesterday's table. Patience, warmth, and clear boundaries matter far more than strict lecturing in early schooling.

Looking for an experienced primary home tutor near you? Review [Courses Supported](/courses) or share your family's schedule on [Request a Tutor](/request-tutor).`,
  },
  {
    docId: "seed-adsense-blog-10",
    title: "Cambridge IGCSE and A-Level Exam Technique: Avoiding Common Mark-Scheme Traps",
    category: "Exam Prep",
    tags: ["igcse", "a-level", "cambridge", "past-papers", "exam-tips"],
    excerpt:
      "Even top students lose easy marks on Cambridge papers by ignoring command words, rounding intermediate steps, or misreading practical error bars.",
    daysAgo: 8,
    content: `Strong conceptual understanding alone rarely secures an **A or A*** in **Cambridge International IGCSE, AS, or A-Level** exams. Each June and November sitting, thousands of prepared candidates drop one grade boundary strictly because their written answers miss examiner mark-scheme conventions.

## 1. Treat Every Command Word Literally

Cambridge syllabi assign exact scoring rules to each prompt verb:

- **State / Name:** Give a short fact or value—writing a half-page explanation wastes precious exam minutes and earns zero extra points.
- **Describe vs. Explain:** *Describe* asks *what happens* (trends from a graph or experiment); *Explain* requires *why* using underlying scientific or economic mechanisms. Answers that describe when asked to explain receive at most partial credit.
- **Evaluate / Assess:** Always weigh both sides with concrete evidence from the stimulus data and finish with a justified final judgment.

## 2. Protect Significant Figures and Units in Calculation Papers

In Mathematics (9709), Physics (9702), and Chemistry (9701), premature rounding is one of the fastest ways to forfeit accuracy marks:

1. Keep at least **two extra significant figures** during intermediate calculation steps and round only your final boxed value to the precision matching the least accurate input (usually 2 or 3 significant figures).
2. Write clear units on every axis label, table column header (*quantity / unit*), and final answer line.
3. For practical Paper 3 tables, record raw burette or micrometer readings to consistent decimal places matching instrument precision (for instance \`24.10 cm³\`, not \`24.1\`).

## 3. Grade Your Own Timed Papers With Real Mark Schemes

Solve one full paper strictly under exam conditions, then print the official examiner report alongside the mark scheme. Underline exact **underlined/bold key phrases** required for each mark point—this single habit trains concise precision faster than re-reading textbooks.

If you need specialized guidance on Cambridge IGCSE, AS, or A-Level syllabi, reach out through [Request a Tutor](/request-tutor) or explore [Courses & Boards](/courses).`,
  },
  {
    docId: "seed-adsense-blog-11",
    title: "Setting Clear Tuition Schedules, Privacy Boundaries, and 7-Day Demo Expectations",
    category: "Tutor Guide",
    tags: ["tutors", "parents", "policies", "privacy", "coordination"],
    excerpt:
      "How parents, verified tutors, and Tuition Serve branch coordinators keep matching fair, protect home privacy, and prevent first-month misunderstandings.",
    daysAgo: 10,
    content: `Clear agreements before classes start prevent almost every conflict in home tutoring. Whether a family is booking their first primary tutor or an experienced educator is joining a Class 12 placement, alignment on schedule, locality privacy, and placement terms keeps both sides confident.

## Agree on Fixed Weekly Timing Before Week One

Last-minute text cancellations hurt learning rhythm and waste daily commute time across city traffic. Before confirming an assignment:

- **Fix exact weekly days and duration** (for example Sunday, Tuesday, and Thursday from 5:30 PM to 7:00 PM) rather than leaving timings "whenever free."
- **Clarify holiday and school-exam rules early:** Decide ahead of time whether public holidays are off or swapped to Saturday, and whether extra classes before board exams carry additional per-session fees.

## Why Exact Addresses Stay Hidden Until Assignment

On Tuition Serve, public listings on [Available Vacancies](/vacancies) and inside the tutor opportunity portal show only the general neighborhood or municipality (such as *New Baneshwor* or *Lakeside*), along with grade, subjects, offered fee, and schedule. Exact house numbers, landmarks, and parent phone numbers are shared strictly after an admin verifies and assigns one selected candidate—protecting family safety while giving tutors enough commute context to apply sensibly.

## Transparent Placement Terms and 7-Day Protection

Tuition Serve operates as an admin-coordinated intermediary rather than an anonymous directory. Tutors apply only after their profile and CV are verified, and standard coordination fee terms—including our **7-day refund policy** if a placement does not work out after joining—are documented clearly on the [Charges & Refund Policy](/charges-refund) page. Parents never pay registration fees to submit a tuition inquiry, and tutors keep clear written expectations from their first visit.

Ready to join as a verified educator? Review [Open Vacancies](/vacancies) or create your account on [Become a Tutor](/register).`,
  },
  {
    docId: "seed-adsense-blog-12",
    title: "Science vs. Management After SEE: Choosing Grade 11 Subjects With Clear Eyes",
    category: "Study Tips",
    tags: ["after-see", "grade-11", "science", "management", "career"],
    excerpt:
      "Compare NEB Grade 11–12 Science, Management, and A-Level demands honestly—daily study hours, mathematics load, and university entrance requirements in Nepal.",
    daysAgo: 14,
    content: `Right after SEE results arrive, students face intense social pressure to pick **+2 Science** automatically—even when their genuine strengths lean toward commerce, finance, law, or computing. Choosing based on honest workload and university goals beats following peer pressure every time.

## What +2 Science Actually Demands Daily

Under NEB, taking **Physics, Chemistry, Mathematics**, and either **Biology** or **Computer Science** means memorizing multi-step derivations, heavy laboratory write-ups, and fast-moving calculus. Expect to spend **2.5 to 3.5 focused hours daily** outside college classes just keeping numericals current—otherwise pre-board backlogs snowball rapidly.

Science remains essential if you plan to sit medical (**CEE**), engineering (**IOE**), pharmacy, forestry, or pure-science university entrances. However, joining Science solely "to keep options open" without interest in Physics and Chemistry numericals often lowers GPA needed for competitive scholarships later.

## Where +2 Management Shines (Including Maths & Computer Options)

Modern NEB **Management** paired with **Business Mathematics / Computer Science** alongside **Accountancy** and **Economics** opens direct pathways into **BBA, BBS, Chartered Accountancy (CA), ACCA, BIM, and even BCA/IT programs** across Nepali universities. Strong Accountancy students treat ledgers and ratio adjustments just as analytically as physics problems—with better margin for internships, skill courses, or language preparation.

## Quick Three-Question Decision Checklist

Before enrolling in Grade 11 or Cambridge A-Levels:

1. **Check your Grade 9–10 consistency:** Were Physics numericals and Optional Maths enjoyable problem puzzles or weekly dread?
2. **Verify your actual target Bachelor's degree rules:** Several IT degrees in Nepal (**BCA**, **BIM**) accept Management with Maths/Computer, while **B.E.** and **MBBS** strictly require Science combinations.
3. **Plan academic support early:** Whatever stream you select, catching early conceptual gaps in the first 60 days saves stress all year—compare subject-wise support options on [Courses & Boards](/courses) or [request a tutor](/request-tutor).`,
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
