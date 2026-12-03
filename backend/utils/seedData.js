const Scholarship = require('../models/Scholarship');
const FinancialTip = require('../models/FinancialTip');
const BlogArticle = require('../models/BlogArticle');

const LAST_VERIFIED = new Date('2026-11-15T12:00:00+05:30');

const GENUINE_SCHOLARSHIPS = [
  {
    name: 'PM-USP Central Sector Scheme of Scholarship for College and University Students',
    organization: 'Department of Higher Education, Ministry of Education (NSP)',
    amountText: '₹12,000 – ₹20,000 / year',
    amountNumeric: 20000,
    deadline: null,
    deadlineDisplay: 'Not announced (NSP annual cycle)',
    status: 'Upcoming',
    providerType: 'Government',
    educationLevels: [
      'Graduation - 1st year',
      'Graduation - 2nd year',
      'Graduation - 3rd year',
      'Graduation - 4th year',
      'Dual Degree',
      'Postgraduate - 1st year',
      'Postgraduate - 2nd year',
    ],
    academicYears: ['1st Year', '2nd Year', '3rd Year', '4th Year'],
    courses: ['All Regular UG/PG Courses', 'Engineering', 'Science', 'Commerce', 'Arts'],
    institution: 'AICTE / UGC recognized colleges & universities',
    state: 'All India',
    country: 'India',
    description:
      'Merit-cum-means scholarship for students above the 80th percentile in Class XII pursuing regular degree courses.',
    eligibilityCriteria:
      'Students above 80th percentile in Class XII board exams, enrolled in regular degree courses (not distance/correspondence), and not availing any other scholarship.',
    incomeLimit: 'Family annual income up to ₹4,50,000',
    requiredDocuments: [
      'Aadhaar Card',
      'Class XII Marksheet',
      'Family Income Certificate',
      'Bank Passbook linked with Aadhaar',
      'Bonafide Student Certificate',
    ],
    tags: ['government', 'merit-cum-means', 'undergraduate', 'postgraduate', 'nsp'],
    officialSourceUrl: 'https://scholarships.gov.in/',
    applicationUrl: 'https://scholarships.gov.in/',
    lastVerifiedDate: LAST_VERIFIED,
  },
  {
    name: 'INSPIRE Scholarship for Higher Education (SHE)',
    organization: 'Department of Science & Technology (DST), Govt. of India',
    amountText: '₹80,000 / year',
    amountNumeric: 80000,
    deadline: null,
    deadlineDisplay: 'Not announced (Check DST INSPIRE portal)',
    status: 'Upcoming',
    providerType: 'Government',
    educationLevels: [
      'Graduation - 1st year',
      'Graduation - 2nd year',
      'Graduation - 3rd year',
      'Dual Degree',
      'Postgraduate - 1st year',
      'Postgraduate - 2nd year',
    ],
    academicYears: ['1st Year', '2nd Year', '3rd Year'],
    courses: ['B.Sc.', 'B.S.', 'Int. M.Sc.', 'Int. M.S. in Natural & Basic Sciences'],
    institution: 'Recognized universities & institutes across India',
    state: 'All India',
    country: 'India',
    description:
      'Supports top 1% Class XII performers and national rank holders pursuing undergraduate or integrated postgraduate basic and natural sciences.',
    eligibilityCriteria:
      'Top 1% in Class XII board exams (17–22 age group) or top 10,000 JEE/NEET rankers pursuing B.Sc./B.S./Int. M.Sc. in specified natural & basic science subjects.',
    incomeLimit: 'Not specified (Merit-based)',
    requiredDocuments: [
      'Class XII Marksheet & Advisory Note',
      'Class X Certificate',
      'Endorsement Form signed by Principal/Dean',
      'SBI Bank Account Details',
    ],
    tags: ['science', 'government', 'merit-based', 'undergraduate'],
    officialSourceUrl: 'https://www.online-inspire.gov.in/',
    applicationUrl: 'https://www.online-inspire.gov.in/',
    lastVerifiedDate: LAST_VERIFIED,
  },
  {
    name: 'Karnataka State Post-Matric Scholarship (SSP)',
    organization: 'Government of Karnataka — State Scholarship Portal (SSP)',
    amountText: 'Tuition & Maintenance Allowance (as per category norms)',
    amountNumeric: 25000,
    deadline: null,
    deadlineDisplay: 'Not announced (Check SSP Karnataka portal)',
    status: 'Upcoming',
    providerType: 'Government',
    educationLevels: [
      '1st PUC',
      '2nd PUC',
      'Diploma',
      'Graduation - 1st year',
      'Graduation - 2nd year',
      'Graduation - 3rd year',
      'Graduation - 4th year',
      'Postgraduate - 1st year',
      'Postgraduate - 2nd year',
      'Other courses',
    ],
    academicYears: ['1st PUC', '2nd PUC', '1st Year', '2nd Year', '3rd Year', '4th Year'],
    courses: ['PUC', 'Diploma', 'B.E./B.Tech', 'Degree', 'Postgraduate'],
    institution: 'Recognized institutions in Karnataka',
    state: 'Karnataka',
    country: 'India',
    description:
      'Unified Karnataka State Scholarship Portal for SC, ST, OBC, Minority, and EWS students studying in PUC, Diploma, UG, and PG courses.',
    eligibilityCriteria:
      'Domicile of Karnataka belonging to eligible SC/ST/OBC/Minority categories enrolled in post-matric courses with required attendance and income criteria.',
    incomeLimit: 'Varies by department (commonly ₹1,00,000 – ₹2,50,000 / year)',
    requiredDocuments: [
      'SATS ID / College Registration Number',
      'Aadhaar Card',
      'Caste & Income Certificate (RD Number)',
      'Previous Year Marks Card',
    ],
    tags: ['karnataka', 'government', 'puc', 'diploma', 'undergraduate'],
    officialSourceUrl: 'https://ssp.postmatric.karnataka.gov.in/',
    applicationUrl: 'https://ssp.postmatric.karnataka.gov.in/',
    lastVerifiedDate: LAST_VERIFIED,
  },
  {
    name: 'Vidyasiri (Food and Accommodation Assistance Scheme)',
    organization: 'Backward Classes Welfare Department, Govt. of Karnataka',
    amountText: '₹1,500 / month (10 months = ₹15,000 / year)',
    amountNumeric: 15000,
    deadline: null,
    deadlineDisplay: 'Not announced (Apply via SSP Karnataka)',
    status: 'Upcoming',
    providerType: 'Government',
    educationLevels: [
      '1st PUC',
      '2nd PUC',
      'Diploma',
      'Graduation - 1st year',
      'Graduation - 2nd year',
      'Graduation - 3rd year',
      'Graduation - 4th year',
      'Postgraduate - 1st year',
      'Postgraduate - 2nd year',
    ],
    academicYears: ['1st PUC', '2nd PUC', '1st Year', '2nd Year', '3rd Year', '4th Year'],
    courses: ['Post-Matric Courses', 'Diploma', 'Engineering', 'Degree', 'PG'],
    institution: 'Government & aided/recognized colleges in Karnataka',
    state: 'Karnataka',
    country: 'India',
    description:
      'Provides monthly food and accommodation assistance to eligible Backward Class students in Karnataka who do not receive government hostel admission.',
    eligibilityCriteria:
      'Karnataka domicile Backward Class students studying post-matric courses who stay outside government hostels and meet distance/income norms.',
    incomeLimit: 'Category-I: ₹2,50,000; Category-2A/3A/3B: ₹1,00,000',
    requiredDocuments: [
      'SSP ID',
      'Caste & Income Certificate',
      'Aadhaar Card',
      'Residence / Distance Proof',
    ],
    tags: ['karnataka', 'government', 'hostel-support', 'puc'],
    officialSourceUrl: 'https://bcwd.karnataka.gov.in/',
    applicationUrl: 'https://ssp.postmatric.karnataka.gov.in/',
    lastVerifiedDate: LAST_VERIFIED,
  },
  {
    name: 'AICTE Pragati Scholarship Scheme for Girl Students',
    organization: 'All India Council for Technical Education (AICTE / NSP)',
    amountText: '₹50,000 / year',
    amountNumeric: 50000,
    deadline: null,
    deadlineDisplay: 'Not announced (NSP annual window)',
    status: 'Upcoming',
    providerType: 'Government',
    educationLevels: ['Diploma', 'Graduation - 1st year', 'Graduation - 2nd year'],
    academicYears: ['1st Year', '2nd Year (Lateral Entry)'],
    courses: ['Technical Diploma', 'B.E.', 'B.Tech', 'B.Pharm', 'B.Arch'],
    institution: 'AICTE-approved technical institutions',
    state: 'All India',
    country: 'India',
    description:
      'Empowerment scholarship supporting up to two girl children per family admitted to 1st year (or 2nd year lateral entry) of AICTE-approved technical courses.',
    eligibilityCriteria:
      'Girl students admitted to 1st year Diploma or Degree in an AICTE-approved institution; maximum two girl children per family.',
    incomeLimit: 'Family annual income up to ₹8,00,000',
    requiredDocuments: [
      'Class X & XII / Diploma Marksheet',
      'Admission Letter',
      'Family Income Certificate',
      'Tuition Fee Receipt',
      'Bank Account Passbook',
    ],
    tags: ['government', 'women-in-tech', 'engineering', 'diploma', 'aicte'],
    officialSourceUrl: 'https://www.aicte-india.org/schemes/students-development-schemes/Pragati',
    applicationUrl: 'https://scholarships.gov.in/',
    lastVerifiedDate: LAST_VERIFIED,
  },
  {
    name: 'Narotam Sekhsaria Scholarship Programme',
    organization: 'Narotam Sekhsaria Foundation',
    amountText: 'Interest-free loan scholarship (up to ₹20,00,000)',
    amountNumeric: 2000000,
    deadline: null,
    deadlineDisplay: 'Not announced (Annual Jan–Mar window)',
    status: 'Upcoming',
    providerType: 'Private',
    educationLevels: ['Postgraduate - 1st year', 'Postgraduate - 2nd year'],
    academicYears: ['1st Year PG'],
    courses: ['Postgraduate Studies (India & Abroad)'],
    institution: 'Top-ranked Indian & international universities',
    state: 'All India',
    country: 'India',
    description:
      'Merit-based interest-free loan scholarship for Indian graduates pursuing postgraduate degrees at prestigious institutions in India or abroad.',
    eligibilityCriteria:
      'Indian nationals residing in India, under 30 years of age, graduating from an accredited Indian university and securing admission to a top PG program.',
    incomeLimit: 'Not specified (Need & merit evaluated)',
    requiredDocuments: [
      'University Admission Letter',
      'Academic Transcripts',
      'Statement of Purpose',
      'Family Income / Financial Statements',
    ],
    tags: ['postgraduate', 'abroad-study', 'loan-scholarship', 'merit-based'],
    officialSourceUrl: 'https://pg.nsfoundation.co.in/',
    applicationUrl: 'https://pg.nsfoundation.co.in/',
    lastVerifiedDate: LAST_VERIFIED,
  },
  {
    name: 'JN Tata Endowment Loan Scholarship',
    organization: 'JN Tata Endowment for the Higher Education of Indians',
    amountText: '₹1,00,000 – ₹10,00,000 (Loan scholarship + partial travel grant)',
    amountNumeric: 1000000,
    deadline: null,
    deadlineDisplay: 'Not announced (Check JN Tata portal)',
    status: 'Upcoming',
    providerType: 'Private',
    educationLevels: ['Postgraduate - 1st year', 'Postgraduate - 2nd year'],
    academicYears: ['1st Year PG / PhD'],
    courses: ['Master’s', 'Ph.D.', 'Post-doctoral Fellowships'],
    institution: 'Recognized universities abroad',
    state: 'All India',
    country: 'International',
    description:
      'Supports Indian students pursuing full-time postgraduate, doctoral, or postdoctoral studies overseas across all disciplines.',
    eligibilityCriteria:
      'Indian citizens aged up to 45 years who have completed at least one undergraduate degree from a recognized Indian university with a strong academic record.',
    incomeLimit: 'Not specified',
    requiredDocuments: [
      'Academic Marksheets',
      'Statement of Purpose',
      'Admission / Offer Letter (if available)',
      'Letter of Recommendation',
    ],
    tags: ['postgraduate', 'international', 'loan-scholarship', 'tata'],
    officialSourceUrl: 'https://jntataendowment.org/',
    applicationUrl: 'https://jntataendowment.org/',
    lastVerifiedDate: LAST_VERIFIED,
  },
  {
    name: 'Tata Scholarship for Cornell University',
    organization: 'Tata Education and Development Trust',
    amountText: 'Full Demonstrated Financial Need (varies by tuition)',
    amountNumeric: 5000000,
    deadline: null,
    deadlineDisplay: 'Follows Cornell Undergraduate Financial Aid deadlines',
    status: 'Upcoming',
    providerType: 'Private',
    educationLevels: [
      'Graduation - 1st year',
      'Graduation - 2nd year',
      'Graduation - 3rd year',
      'Graduation - 4th year',
    ],
    academicYears: ['All UG Years (Up to 8 semesters)'],
    courses: ['Undergraduate Degree Programs at Cornell University'],
    institution: 'Cornell University',
    state: 'All India',
    country: 'USA',
    description:
      'Need-based undergraduate scholarship supporting Indian citizens admitted to Cornell University across engineering, architecture, sciences, and liberal arts.',
    eligibilityCriteria:
      'Citizen of India who attended secondary school in India, offered admission to Cornell University as an undergraduate, and eligible for need-based financial aid.',
    incomeLimit: 'Based on demonstrated family financial need (CSS Profile)',
    requiredDocuments: [
      'Cornell Undergraduate Admission Application',
      'CSS Profile Financial Aid Form',
      'Family Income & Tax Documents',
    ],
    tags: ['undergraduate', 'abroad-study', 'need-based', 'cornell'],
    officialSourceUrl: 'https://admissions.cornell.edu/apply/international-students/tata-scholarship',
    applicationUrl: 'https://admissions.cornell.edu/apply/international-students/tata-scholarship',
    lastVerifiedDate: LAST_VERIFIED,
  },
  {
    name: 'Aditya Birla Scholarship Programme',
    organization: 'Aditya Birla Group',
    amountText: '₹1,75,000 – ₹2,00,000 / year (varies by institute)',
    amountNumeric: 200000,
    deadline: null,
    deadlineDisplay: 'Not announced (Nomination via partner institutes)',
    status: 'Upcoming',
    providerType: 'Private',
    educationLevels: ['Graduation - 1st year', 'Postgraduate - 1st year'],
    academicYears: ['1st Year'],
    courses: ['Engineering (B.Tech)', 'Law', 'Management (MBA)'],
    institution: 'Select IITs, BITS Pilani, IIMs, XLRI & premier Law Universities',
    state: 'All India',
    country: 'India',
    description:
      'Merit scholarship for top-performing first-year students admitted to partner IITs, BITS Pilani, IIMs, XLRI, and premier National Law Universities.',
    eligibilityCriteria:
      'Top rankers at admission in participating IITs, BITS Pilani, IIMs, XLRI, and NLUs nominated through their respective Deans.',
    incomeLimit: 'Not specified (Merit & Leadership selection)',
    requiredDocuments: [
      'Institute Admission & Rank Proof',
      'Dean Nomination',
      'Essays & Interview Portfolio',
    ],
    tags: ['engineering', 'management', 'law', 'merit-based', 'private'],
    officialSourceUrl: 'https://www.adityabirlascholars.net/',
    applicationUrl: 'https://www.adityabirlascholars.net/',
    lastVerifiedDate: LAST_VERIFIED,
  },
  {
    name: 'HDFC Bank Parivartan’s ECSS Programme',
    organization: 'HDFC Bank',
    amountText: '₹15,000 – ₹75,000',
    amountNumeric: 75000,
    deadline: null,
    deadlineDisplay: 'Not announced (Check Buddy4Study / HDFC Parivartan)',
    status: 'Upcoming',
    providerType: 'Private',
    educationLevels: [
      '1st PUC',
      '2nd PUC',
      'Diploma',
      'Graduation - 1st year',
      'Graduation - 2nd year',
      'Graduation - 3rd year',
      'Graduation - 4th year',
      'Postgraduate - 1st year',
      'Postgraduate - 2nd year',
    ],
    academicYears: ['All Eligible Years'],
    courses: ['Class 1–12', 'Diploma', 'ITI', 'Undergraduate', 'Postgraduate'],
    institution: 'Recognized schools, colleges & universities in India',
    state: 'All India',
    country: 'India',
    description:
      'Supports meritorious and underprivileged students facing personal or family financial crises to continue their school, diploma, UG, or PG education.',
    eligibilityCriteria:
      'Indian nationals enrolled in recognized institutions with at least 55% in previous qualifying exam and facing financial hardship.',
    incomeLimit: 'Annual family income up to ₹2,50,000',
    requiredDocuments: [
      'Previous Year Marksheet',
      'Identity Proof (Aadhaar/Passport)',
      'Current Year Admission / Fee Receipt',
      'Family Income & Crisis Proof',
    ],
    tags: ['need-based', 'crisis-support', 'puc', 'undergraduate', 'postgraduate'],
    officialSourceUrl: 'https://www.hdfcbank.com/personal/about-us/corporate-social-responsibility/parivartan',
    applicationUrl: 'https://www.buddy4study.com/page/hdfc-bank-parivartans-ecss-programme',
    lastVerifiedDate: LAST_VERIFIED,
  },
  {
    name: 'Reliance Foundation Undergraduate Scholarships',
    organization: 'Reliance Foundation',
    amountText: 'Up to ₹2,00,000 (over degree duration)',
    amountNumeric: 200000,
    deadline: null,
    deadlineDisplay: 'Not announced (Annual cycle)',
    status: 'Upcoming',
    providerType: 'Private',
    educationLevels: ['Graduation - 1st year'],
    academicYears: ['1st Year'],
    courses: ['Any Full-time Undergraduate Stream'],
    institution: 'Recognized Indian colleges & universities',
    state: 'All India',
    country: 'India',
    description:
      'Merit-cum-means scholarship awarding 5,000 first-year undergraduate students across India based on aptitude test performance and family income.',
    eligibilityCriteria:
      'Resident Indian citizen enrolled in 1st year of a full-time UG degree with minimum 60% in Class XII; requires online aptitude test.',
    incomeLimit: 'Household income below ₹15,00,000 (preference < ₹2,50,000)',
    requiredDocuments: [
      'Class XII Marksheet',
      'College Bonafide / Admission Proof',
      'Family Income Proof',
      'Disability Certificate (if applicable)',
    ],
    tags: ['undergraduate', 'merit-cum-means', 'private', 'all-streams'],
    officialSourceUrl: 'https://www.scholarships.reliancefoundation.org/',
    applicationUrl: 'https://www.scholarships.reliancefoundation.org/',
    lastVerifiedDate: LAST_VERIFIED,
  },
  {
    name: 'Sitaram Jindal Foundation Scholarship',
    organization: 'Sitaram Jindal Foundation',
    amountText: '₹6,000 – ₹38,400 / year (varies by course)',
    amountNumeric: 38400,
    deadline: null,
    deadlineDisplay: 'Open year-round (Rolling applications)',
    status: 'Open',
    providerType: 'Private',
    educationLevels: [
      '1st PUC',
      '2nd PUC',
      'Diploma',
      'Graduation - 1st year',
      'Graduation - 2nd year',
      'Graduation - 3rd year',
      'Graduation - 4th year',
      'Postgraduate - 1st year',
      'Postgraduate - 2nd year',
    ],
    academicYears: ['All Eligible Years'],
    courses: ['PUC (11–12)', 'ITI', 'Diploma', 'UG', 'Engineering', 'Medical', 'PG'],
    institution: 'Government & recognized private institutions in India',
    state: 'All India',
    country: 'India',
    description:
      'Merit-cum-means scholarship for students from economically weaker families across Class 11/12 (PUC), ITI, Diploma, Degree, Engineering, and PG courses.',
    eligibilityCriteria:
      'Minimum marks criteria by category/course (generally 60–75% depending on gender/category & course) and family income within prescribed limits.',
    incomeLimit: 'Up to ₹2,50,000/year (₹4,00,000 for employed parents)',
    requiredDocuments: [
      'Downloaded Application Form',
      'Previous Marksheets',
      'Income Certificate',
      'Fee Receipt & Hostel Certificate (if applicable)',
    ],
    tags: ['puc', 'diploma', 'engineering', 'undergraduate', 'need-based'],
    officialSourceUrl: 'https://www.sitaramjindalfoundation.org/scholarships-for-students-in-india.php',
    applicationUrl: 'https://www.sitaramjindalfoundation.org/scholarships-for-students-in-india.php',
    lastVerifiedDate: LAST_VERIFIED,
  },
];

const FINANCIAL_TIPS = [
  {
    title: 'Build an emergency fund with at least 3 months of expenses',
    description:
      'Keep 3 months of essential hostel, food, and travel costs in a separate savings account so unexpected expenses do not derail your semester.',
    topic: 'Emergency funds',
  },
  {
    title: 'Start Saving Before Spending',
    description:
      'Save a small portion of your pocket money or stipend—even 10% to 20%—as soon as you receive it, before spending on wants.',
    topic: 'Saving money',
  },
  {
    title: 'Follow the Student 50-30-20 Budget Rule',
    description:
      'Allocate roughly 50% of your monthly allowance to needs (mess, rent, travel, books), 30% to wants, and 20% to savings or emergency funds.',
    topic: 'Budgeting',
  },
  {
    title: 'Use a Zero-Balance or Student Savings Account Wisely',
    description:
      'Keep your daily UPI spending account separate from your savings account so you avoid accidental overspending.',
    topic: 'Banking',
  },
  {
    title: 'Compare Fixed Deposit (FD) Tenures Before Locking Money',
    description:
      'Fixed Deposits offer predictable returns for short-term goals like next year’s exam or laptop purchase, but check premature withdrawal penalties first.',
    topic: 'Fixed deposits',
  },
  {
    title: 'Understand Compound Interest Early',
    description:
      'Starting small in your college years gives compound interest more years to work, turning modest consistent savings into meaningful long-term wealth.',
    topic: 'Compound interest',
  },
  {
    title: 'Learn What a Mutual Fund Is Before Investing',
    description:
      'A mutual fund pools money from many investors into diversified stocks or bonds managed by professionals, reducing single-company risk.',
    topic: 'Mutual funds',
  },
  {
    title: 'Use SIPs for Disciplined Long-Term Investing',
    description:
      'A Systematic Investment Plan (SIP) lets you invest a fixed amount regularly—such as ₹500/month—helping average out market ups and downs.',
    topic: 'SIP',
  },
  {
    title: 'Stocks Carry Market Risk — Never Invest Emergency Cash',
    description:
      'Equity stocks can rise or fall sharply in the short term. Only invest money you do not need for upcoming tuition, rent, or daily expenses.',
    topic: 'Stocks',
  },
  {
    title: 'Check Risk & Lock-In Periods Before Any Investment',
    description:
      'Every investment balances risk, return, and liquidity. Always verify whether an option has a lock-in period or market risk before committing.',
    topic: 'Investment risks',
  },
  {
    title: 'Spot Financial & Scholarship Scams Immediately',
    description:
      'Genuine scholarships and banks never ask for UPI PINs, OTPs, or upfront "processing fees" to release award money.',
    topic: 'Financial scams',
  },
  {
    title: 'Buy Second-Hand Textbooks Before Full-Price Copies',
    description:
      'Using peer marketplaces for semester textbooks, calculators, and notes can cut your academic material costs by 40%–70%.',
    topic: 'Student financial planning',
  },
];

const BLOG_ARTICLES = [
  {
    title: '10 Smart Budgeting Tips for College Students in India',
    slug: '10-smart-budgeting-tips-for-college-students',
    image: '/insights/budgeting.svg',
    category: 'Budgeting',
    shortDescription:
      'Learn how to manage your monthly pocket money, mess bills, and travel expenses without running broke mid-month.',
    readTime: '5 min read',
    publishedAt: new Date('2026-10-12T10:00:00+05:30'),
    content: `Managing money in college does not require complex spreadsheets—it starts with knowing where your rupees go every week.

1. Track every UPI payment: Small ₹40–₹100 snacks and rides add up faster than large purchases. Logging them in EduSave Transactions makes patterns visible immediately.
2. Pay yourself first: Move 15%–20% of your monthly pocket money or part-time earnings into savings on day one.
3. Separate needs from wants: Hostel/mess fees, bus passes, and textbooks come before weekend outings and impulse online shopping.
4. Set a weekly cap: Divide your discretionary budget by 4 weeks instead of trying to stretch a lump sum across 30 days.
5. Plan for semester spikes: Exam fees, project prints, and fest contributions happen every semester—keep a small buffer ready.
6. Cook or share meals smartly: Limiting food-delivery app orders to special occasions can easily save ₹1,500–₹3,000 a month.
7. Use student discounts: Always check student pricing on software, transit passes, and museum/library memberships.
8. Audit subscriptions: Cancel streaming or app trials you rarely open.
9. Buy & sell used books: Turn last semester’s textbooks into cash on the EduSave Marketplace.
10. Review your Monthly Spending chart: Check your category totals every Sunday night for 5 minutes.`,
  },
  {
    title: 'How to Find Genuine Scholarships You Actually Qualify For',
    slug: 'how-to-find-genuine-scholarships-you-actually-qualify-for',
    image: '/insights/scholarships.svg',
    category: 'Scholarships',
    shortDescription:
      'Stop wasting hours on expired links or spam portals. Here is a structured way to shortlist official government and foundation scholarships.',
    readTime: '6 min read',
    publishedAt: new Date('2026-10-20T10:00:00+05:30'),
    content: `Millions of rupees in legitimate scholarships go under-utilized simply because students miss eligibility filters or application windows.

1. Start with Official Portals: Always verify government schemes directly on the National Scholarship Portal (scholarships.gov.in) or your State Scholarship Portal (such as Karnataka SSP).
2. Match Your Exact Academic Stage: Filter by whether you are in PUC, Diploma, Graduation (1st–4th year), or Postgraduate studies—many awards strictly require first-year enrollment.
3. Prepare Documents Early: Keep scanned copies of Aadhaar, previous marksheets, valid income/caste certificates, bonafide certificates, and an Aadhaar-seeded bank passbook ready.
4. Watch Income & Academic Thresholds: Read both merit cutoffs and annual family income ceilings carefully before applying.
5. Bookmark & Set Reminders: Save matching scholarships in EduSave and add deadline reminders at least 10 days before the closing date so you are never rushed.
6. Never Pay Application Agents: Official scholarships do not ask for processing fees via personal UPI IDs.`,
  },
  {
    title: 'The Student Guide to Buying & Selling Used Textbooks Safely',
    slug: 'student-guide-to-buying-and-selling-used-textbooks',
    image: '/insights/marketplace.svg',
    category: 'Marketplace',
    shortDescription:
      'Save thousands every semester by buying pre-loved textbooks, lab coats, and calculators—and recover cash when your semester ends.',
    readTime: '4 min read',
    publishedAt: new Date('2026-10-28T10:00:00+05:30'),
    content: `Engineering, degree, and PUC textbooks often cost ₹500 to ₹1,500 per subject—and you may only need them for four months.

For Buyers:
• Verify the edition and syllabus match your university curriculum.
• Inspect the condition (binding, missing pages, or helpful handwritten margin notes) before confirming payment.
• Meet in well-lit campus common areas like the library or canteen.

For Sellers:
• Clean the book, click clear photos, and mention the exact author, edition, and condition (New or Used).
• Price fairly—40% to 60% of MRP sells quickly while giving strong value to juniors.
• Confirm payment receipt only after verifying the UPI credit or cash handover, so your EduSave Budget Tracker updates accurately.`,
  },
  {
    title: 'Banking Basics & Fixed Deposits for Indian Students',
    slug: 'banking-basics-and-fixed-deposits-for-students',
    image: '/insights/banking.svg',
    category: 'Banking',
    shortDescription:
      'Understand savings accounts, Aadhaar seeding, UPI safety, and how Fixed Deposits work for short-term student goals.',
    readTime: '5 min read',
    publishedAt: new Date('2026-11-03T10:00:00+05:30'),
    content: `Having your own bank account is essential for receiving scholarships, stipends, and managing digital payments responsibly.

• Savings Account & Aadhaar Seeding: Most government scholarships transfer funds via Direct Benefit Transfer (DBT). Make sure your bank account is active and Aadhaar-seeded.
• Separate Spending & Savings: Using one account for daily UPI scans and another (or an FD) for saved money protects your savings from impulse taps.
• What is a Fixed Deposit (FD)? An FD lets you lock a lump sum (for example ₹5,000 saved from internships or gifts) for a chosen tenure at a fixed interest rate stated upfront by the bank.
• Liquidity Note: Breaking an FD before maturity may incur a small interest penalty, so keep your emergency fund in an easily accessible savings account.`,
  },
  {
    title: 'Investment Basics: Mutual Funds, SIP & Compound Interest Explained',
    slug: 'investment-basics-mutual-funds-sip-compound-interest',
    image: '/insights/investments.svg',
    category: 'Investments',
    shortDescription:
      'A jargon-free introduction to how compounding works, what SIPs and mutual funds are, and why risk awareness matters.',
    readTime: '7 min read',
    publishedAt: new Date('2026-11-10T10:00:00+05:30'),
    content: `You do not need a huge salary to start learning how investing works—understanding the core concepts during college gives you a massive head start.

• Compound Interest: Compounding means earning returns not only on your initial money, but also on the returns accumulated over previous years. Time is your biggest advantage as a student.
• Mutual Funds: Instead of picking individual company stocks yourself, a mutual fund pools funds from many investors and spreads them across multiple securities managed by a fund manager.
• SIP (Systematic Investment Plan): A SIP lets you invest a fixed amount (for instance ₹500) every month automatically. It builds discipline and averages purchase prices across market highs and lows.
• Understanding Investment Risk: Equity mutual funds and stocks fluctuate in value—returns are never guaranteed. Always build an emergency fund first, learn thoroughly, and never invest borrowed money or tuition funds.`,
  },
  {
    title: 'How to Spot & Avoid Student Financial and Scholarship Scams',
    slug: 'how-to-spot-and-avoid-student-financial-scams',
    image: '/insights/scams.svg',
    category: 'Financial Awareness',
    shortDescription:
      'Protect your UPI ID, bank account, and personal documents from fake scholarship links, internship fee traps, and phishing calls.',
    readTime: '5 min read',
    publishedAt: new Date('2026-11-18T10:00:00+05:30'),
    content: `College students are frequently targeted by online scams promising easy money, guaranteed scholarships, or paid internships.

Red Flags to Watch For:
1. "Enter your UPI PIN to receive money": You NEVER need to enter a UPI PIN or scan a QR code to RECEIVE money—PINs are only for sending money.
2. Fake Scholarship Messages: Unofficial WhatsApp forwards asking for ₹200–₹500 "registration fees" to unlock a government grant are scams. Always check official .gov.in or verified foundation domains.
3. Screen-Sharing & OTP Requests: Never share OTPs, ATM CVVs, or install remote-access apps for "KYC verification".
4. Guaranteed High-Return Schemes: Any message promising "double your money in 7 days" or guaranteed stock profits is fraudulent.

When in doubt, pause, verify the official website independently, and never share banking credentials.`,
  },
];

async function seedDatabaseIfEmpty() {
  for (const sch of GENUINE_SCHOLARSHIPS) {
    await Scholarship.findOneAndUpdate(
      { name: sch.name },
      { $setOnInsert: sch },
      { upsert: true, new: true }
    );
  }

  for (const tip of FINANCIAL_TIPS) {
    await FinancialTip.findOneAndUpdate(
      { title: tip.title },
      { $setOnInsert: tip },
      { upsert: true, new: true }
    );
  }

  for (const article of BLOG_ARTICLES) {
    await BlogArticle.findOneAndUpdate(
      { slug: article.slug },
      { $setOnInsert: article },
      { upsert: true, new: true }
    );
  }
}

module.exports = {
  seedDatabaseIfEmpty,
  GENUINE_SCHOLARSHIPS,
  FINANCIAL_TIPS,
  BLOG_ARTICLES,
};
