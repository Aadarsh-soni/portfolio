/* All site content lives here. Edit text, links and images in this file. */
const W = 'assets/work/';
const PH = 'assets/photos/';

const SITE = {
  name: 'Aadarsh Soni',
  email: 'aadarshsoni.dev@gmail.com',
  phone: '+91 78694 99899',
  phoneHref: 'tel:+917869499899',
  linkedin: 'https://www.linkedin.com/in/aadarshsoni/',
  github: 'https://github.com/Aadarsh-soni',
  resume: 'assets/Aadarsh_Soni_Resume.pdf',
};

/* Each stop on the trail: id must match a <section id> in index.html */
const STOPS = [
  { id: 'trailhead', label: 'Trailhead', sub: 'Start here', year: '2026' },
  { id: 'basecamp', label: 'Base Camp', sub: 'Who I am', year: 'Now' },
  { id: 'foothills', label: 'Foothills', sub: 'School', year: '2008' },
  { id: 'forest', label: 'Forest Trail', sub: 'College', year: '2022' },
  { id: 'camp1', label: 'Camp 1', sub: 'Ainrion', year: '2024' },
  { id: 'camp2', label: 'Camp 2', sub: 'Bridge Healthcare', year: '2024' },
  { id: 'camp3', label: 'Camp 3', sub: 'Roadlyne', year: '2024' },
  { id: 'camp4', label: 'Camp 4', sub: 'Thanima', year: '2024' },
  { id: 'camp5', label: 'Camp 5', sub: 'Binimise Labs', year: '2025' },
  { id: 'camp6', label: 'Camp 6', sub: 'BlueDot', year: '2025' },
  { id: 'camp7', label: 'Camp 7', sub: 'Amplied Tech', year: '2026' },
  { id: 'solo', label: 'Solo Climbs', sub: 'Personal projects', year: '2023-25' },
  { id: 'gear', label: 'Gear Check', sub: 'Skills', year: 'Packed' },
  { id: 'weather', label: 'Rough Weather', sub: 'What went wrong', year: 'Storm' },
  { id: 'trails', label: 'Side Trails', sub: 'Off the clock', year: 'Weekends' },
  { id: 'viewpoint', label: 'Viewpoint', sub: 'Proof', year: '2023-24' },
  { id: 'summit', label: 'Summit', sub: "Let's talk", year: 'Next' },
];

const CAMPS = [
  {
    id: 'camp1', company: 'Ainrion', role: 'UI/UX Designer · Contract',
    when: 'Apr 2024 – Jun 2024', where: 'Delhi · Remote',
    line: 'My first paid climb: a full website and brand identity, from blank Figma file to a production-ready site.',
    points: [
      'Designed and prototyped the complete Ainrion website and brand identity in Figma.',
      'Built a scalable design system and high-fidelity prototypes.',
      'Gathered requirements with product managers and developers and delivered a site that matched the brand.',
    ],
    stats: [['1', 'website shipped'], ['1', 'brand identity'], ['3', 'months']],
    shape: 'wide', images: [W + 'ainrion-1.jpg', W + 'ainrion-2.jpg', W + 'ainrion-4.jpg'],
    study: 'ainrion',
  },
  {
    id: 'camp2', company: 'Bridge Healthcare', role: 'UI/UX Designer · Intern',
    when: 'May 2024 – Jul 2024', where: 'Bengaluru · Remote',
    line: 'Design that people use standing up, in a hurry, on a railway platform.',
    points: [
      'Designed the interface for an ATM-style health-screening kiosk, from wireframes to high-fidelity prototypes.',
      'The kiosk is deployed and live at Varanasi Railway Station.',
      'Designed the complete responsive UI for the TradeGospel website on a reusable design system.',
      'Ran usability testing and design reviews while staying inside medical compliance standards.',
    ],
    stats: [['Live', 'at Varanasi Railway Station'], ['2', 'products designed']],
    shape: 'stack', images: [W + 'bridge-1.jpg', W + 'bridge-2.jpg', W + 'bridge-4.jpg'],
    study: 'bridge',
  },
  {
    id: 'camp3', company: 'Roadlyne', role: 'UI/UX Designer · Contract',
    when: 'Aug 2024 – Nov 2024', where: 'Bilaspur · Remote',
    line: 'A fleet and transport platform for truck owners and drivers, now live on Google Play and the App Store.',
    points: [
      'Designed the complete website and mobile app.',
      'Created role-based experiences for fleet owners and drivers, including a real-time GPS vehicle-tracking dashboard.',
      'Ran user research, stakeholder interviews and iterative usability testing.',
      'Built a component library so developer handoff stayed fast.',
    ],
    stats: [['500+', 'downloads on Google Play'], ['4.3★', 'Play Store rating'], ['2', 'user roles']],
    shape: 'phones', images: [W + 'roadlyne-play-1.jpg', W + 'roadlyne-play-2.jpg', W + 'roadlyne-play-3.jpg'],
    study: 'roadlyne',
  },
  {
    id: 'camp4', company: 'Thanima', role: 'UI/UX Designer · Contract',
    when: 'Nov 2024 – Feb 2025', where: 'Kerala · Remote',
    line: 'One resort, four kinds of people, one system that had to make sense to all of them.',
    points: [
      'Designed the mobile app and website for a large resort-management system in Kerala.',
      'Mapped separate journeys for Admin, Manager, Staff and Guests.',
      'Delivered wireframes, interactive prototypes, high-fidelity mockups and a production-ready design system and UI kit.',
    ],
    stats: [['4', 'user roles'], ['2', 'platforms: app and web']],
    shape: 'wide', images: [W + 'thanima-1.jpg', W + 'thanima-2.jpg', W + 'thanima-4.jpg'],
    study: 'thanima',
  },
  {
    id: 'camp5', company: 'Binimise Labs', role: 'UI/UX Designer · Intern',
    when: 'Nov 2024 – Oct 2025', where: 'Bengaluru · Remote',
    line: 'The long haul: a year on Teams Tracker, a workforce app with face-recognition attendance and live location.',
    points: [
      'Designed six HRMS modules: Payroll, Leave, Tasks, Projects, Expenses and Assets.',
      'Covered admin, manager and employee roles across mobile and web.',
      'Co-built the full design system and reusable component library.',
      'Turned designs into responsive Next.js and TypeScript components alongside the engineers.',
    ],
    stats: [['6', 'HRMS modules'], ['3', 'user roles'], ['12', 'months']],
    shape: 'wide', images: [W + 'teams-3.jpg', W + 'teams-4.jpg', W + 'teams-5.jpg'],
    study: 'teams',
  },
  {
    id: 'camp6', company: 'BlueDot', role: 'UI/UX Design Lead · Contract',
    when: 'Jun 2025 – Jul 2025', where: 'Dublin, Ireland · Remote',
    line: 'Leading design for an Irish fintech in sustainable bonds. Discovery to production-ready UI in two months.',
    points: [
      'Led end-to-end UX and UI for a complete loan-management platform.',
      'Turned complex loan-lifecycle workflows into clear, role-based dashboards.',
      'Ran stakeholder workshops, feedback sessions and usability tests with real users.',
      'Delivered the design system and coordinated handoff with product managers and engineers.',
    ],
    stats: [['2', 'months, start to finish'], ['Lead', 'first time leading design']],
    shape: 'wide', images: [W + 'bluedot-1.jpg', W + 'bluedot-2.jpg', W + 'bluedot-3.jpg'],
    study: 'bluedot',
  },
  {
    id: 'camp7', company: 'Amplied Tech', role: 'Product Designer & Flutter Developer',
    when: 'Nov 2025 – Present', where: 'Gurugram',
    line: 'Where I am now. I design Astrowain and I ship it in Flutter, so nothing is lost between the file and the phone.',
    points: [
      'Own end-to-end product design for Astrowain, a consumer mobile app.',
      'Designed and built onboarding, payment-gateway checkout and auto-read OTP verification.',
      'Maintain a Figma design system mirrored one to one in a Flutter widget library.',
      'Work with backend engineers on API integration and release QA.',
    ],
    stats: [['5K+', 'downloads on Google Play'], ['4.8★', 'from 80 ratings'], ['1:1', 'Figma to Flutter']],
    shape: 'phones', images: [W + 'astrowain-play-2.jpg', W + 'astrowain-play-3.jpg', W + 'astrowain-play-5.jpg'],
    study: 'astrowain',
  },
];

const SOLO = [
  { study: 'groomo', title: 'Groomo!', tag: 'Salon booking app · UI/UX · 2025', img: W + 'groomo-1.jpg',
    line: 'Services, stylist, slot, payment. A four-step booking squeezed into as few taps as possible.' },
  { study: 'emirates', title: 'Emirates Bottle Water', tag: 'UI/UX redesign · 2025', img: W + 'emirates-1.jpg',
    line: 'A cluttered ordering experience rebuilt around clear hierarchy and simple navigation.' },
  { study: 'blocro', title: 'Blocro Design', tag: 'Brand identity and website · 2025', img: W + 'blocro-1.jpg',
    line: 'Glass effects on a blocky grid, for a studio that did not want to look like every other agency.' },
  { study: 'stock', title: 'Stock Management App', tag: 'Next.js 15 · Prisma · PostgreSQL', img: null,
    line: 'A full-stack inventory system I designed and built: suppliers, sales, transfers and low-stock alerts.' },
  { study: 'alumni', title: 'Alumni Association System', tag: 'Figma · React · Node.js · MongoDB', img: W + 'alumni-1.jpg',
    line: 'A networking platform for alumni, students and admins, designed in Figma and built end to end.' },
  { study: 'techlearner', title: 'Tech Learner', tag: 'Android · AI/ML · SIH 2023', img: null,
    line: 'An AI-based training app for IT employees. The idea that took us to the Smart India Hackathon finale.' },
];

/* Case studies, opened in the full-screen sheet */
const STUDIES = {
  ainrion: {
    title: 'Ainrion', meta: ['Website and brand identity', 'Apr – Jun 2024', 'Figma'],
    problem: 'Ainrion had no consistent online presence. The existing site did not explain what the company did or why a client should trust it, and it broke on smaller screens.',
    did: ['Defined the brand identity: colour, type and a visual language that could stretch across the site.', 'Restructured the content so services and proof come first.', 'Designed responsive layouts and high-fidelity prototypes on a reusable design system.', 'Worked with product managers and developers through to launch.'],
    result: 'A production-ready website and brand that Ainrion launched with. For me, the first project where I owned everything from the first call to handoff.',
    images: [1, 2, 3, 4, 5, 6].map(n => W + `ainrion-${n}.jpg`),
  },
  bridge: {
    title: 'Bridge Healthcare', meta: ['Health kiosk and TradeGospel website', 'May – Jul 2024', 'Figma'],
    problem: 'A body-scan health kiosk is used by people who have never seen it before, who are standing, and who may be waiting for a train. The interface has to be understood in seconds and still meet medical compliance standards.',
    did: ['Designed the kiosk interface from wireframes to high-fidelity prototypes.', 'Simplified multi-step screening interactions through usability testing and design reviews.', 'Designed the complete responsive UI for the TradeGospel website on a reusable design system.'],
    result: 'The kiosk is deployed and live at Varanasi Railway Station.',
    images: [W + 'bridge-4.jpg', W + 'bridge-2.jpg', W + 'bridge-3.jpg', W + 'bridge-1.jpg'],
    credit: 'Kiosk photos and product visuals: Bridge Healthcare, bridgehealth.care',
  },
  roadlyne: {
    title: 'Roadlyne', meta: ['Fleet and transport platform', 'Aug – Nov 2024', 'Website and mobile app'],
    problem: 'Fleet owners need to know where every truck is, and drivers need an app they can use on the road. One product had to serve both without becoming two confusing apps.',
    did: ['Ran user research and stakeholder interviews with the people who run fleets.', 'Designed role-based experiences for fleet owners and drivers.', 'Designed the real-time GPS vehicle-tracking dashboard.', 'Tested and iterated, then built a component library for fast handoff.'],
    result: 'Roadlyne is live on Google Play and the App Store. On Google Play it has 500+ downloads and a 4.3 rating.',
    link: ['Open on Google Play', 'https://play.google.com/store/apps/details?id=com.roadlyne.fleet'],
    images: [1, 2, 3, 4, 5].map(n => W + `roadlyne-play-${n}.jpg`).concat([1, 2, 3, 4].map(n => W + `roadlyne-${n}.jpg`)),
  },
  thanima: {
    title: 'Thanima Resort Management', meta: ['Mobile app and website', 'Nov 2024 – Feb 2025', 'Figma'],
    problem: 'A large resort in Kerala ran on phone bookings, paper records and disconnected tools. Staff could not coordinate and guests waited.',
    did: ['Mapped tailored journeys for four roles: Admin, Manager, Staff and Guests.', 'Designed the mobile app and the website as one connected system.', 'Delivered wireframes, prototypes, high-fidelity mockups and a design system with a UI kit.'],
    result: 'A production-ready design system and UI kit the developers could build from on every platform.',
    images: [1, 2, 3, 4, 5, 6].map(n => W + `thanima-${n}.jpg`),
  },
  teams: {
    title: 'Teams Tracker', meta: ['Workforce management · HRMS', 'Nov 2024 – Oct 2025', 'Mobile and web'],
    problem: 'Teams Tracker was growing from an attendance app into a full HRMS. Every new module risked looking and behaving like a different product.',
    did: ['Designed six modules: Payroll, Leave Management, Task Management, Project Management, Expense Tracking and Asset Management.', 'Designed each module for admin, manager and employee roles.', 'Co-built the design system and component library behind the product.', 'Built responsive Next.js and TypeScript components with the engineers.', 'Ran design reviews and usability fixes as the product scaled.'],
    result: 'A workforce-management app with face-recognition attendance and live location tracking, live on Google Play and the App Store. It is published on Google Play as Ama Swachh Sathi.',
    link: ['Open on Google Play', 'https://play.google.com/store/apps/details?id=com.binimise.staff.smartStaff'],
    images: [1, 2, 3, 4, 5].map(n => W + `teams-${n}.jpg`).concat([1, 2, 3, 4, 5].map(n => W + `swachh-play-${n}.jpg`)),
  },
  bluedot: {
    title: 'BlueDot', meta: ['Loan-management platform', 'Jun – Jul 2025', 'Design lead'],
    problem: 'An Irish fintech specialising in sustainable (green) bonds needed a complete loan-management platform. The loan lifecycle is full of financial steps that are hard to follow even for people who work with them every day.',
    did: ['Led discovery with stakeholder workshops.', 'Broke the loan lifecycle into clear, role-based dashboards and flows.', 'Validated the flows with real users through feedback sessions and usability tests.', 'Delivered a scalable design system, wireframes, prototypes and high-fidelity UI.', 'Coordinated handoff with product managers and engineers.'],
    result: 'Discovery to production-ready UI in two months, delivered on time.',
    images: [1, 2, 3, 4].map(n => W + `bluedot-${n}.jpg`),
  },
  astrowain: {
    title: 'Astrowain', meta: ['Consumer mobile app', 'Nov 2025 – Present', 'Design and Flutter'],
    problem: 'A consumer app lives or dies in its first few minutes: sign-up, verification and the first payment. Any friction there and people leave.',
    did: ['Own the product design end to end: user flows, wireframes, prototypes and high-fidelity UI.', 'Designed and implemented onboarding, secure payment-gateway checkout and auto-read OTP verification.', 'Built a Figma design system (tokens, type, colour, components) mirrored one to one in a Flutter widget library.', 'Implement the screens in Flutter and work with backend engineers on API integration and release QA.'],
    result: 'Astrowain is live on Google Play with 5K+ downloads and a 4.8 rating from 80 ratings.',
    link: ['Open on Google Play', 'https://play.google.com/store/apps/details?id=com.astrowain'],
    images: [1, 2, 3, 4, 5, 6, 7, 8].map(n => W + `astrowain-play-${n}.jpg`),
  },
  groomo: {
    title: 'Groomo!', meta: ['Salon booking app', '2025', 'UI/UX · Figma'],
    problem: 'Many salons still take appointments by phone. Customers wait or call around, and owners deal with clashes and no-shows.',
    did: ['Designed the full booking flow: services, stylist, time slot and payment.', 'Cut the flow down to the fewest possible steps.', 'Kept visual hierarchy clear and cognitive load low on a consistent design system.'],
    result: 'A booking a user can finish in seconds.',
    images: [1, 2, 3, 4, 5, 6, 7, 8].map(n => W + `groomo-${n}.jpg`),
  },
  emirates: {
    title: 'Emirates Bottle Water', meta: ['UI/UX redesign', '2025', 'Figma'],
    problem: 'The product worked, but the interface was cluttered. Navigation was unclear, screens were overcrowded and important actions were hard to find.',
    did: ['Audited the existing experience screen by screen.', 'Rebuilt the information hierarchy and simplified navigation.', 'Removed visual clutter and made the main actions obvious.'],
    result: 'A cleaner, more consistent experience that keeps every original feature.',
    images: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => W + `emirates-${n}.jpg`),
  },
  blocro: {
    title: 'Blocro Design', meta: ['Brand identity and website', '2025', 'For Hooman Digitals'],
    problem: 'Hooman Digitals wanted a site that did not look like a typical agency template, without losing usability.',
    did: ['Explored and refined the brand direction over several rounds.', 'Landed on glassmorphism over a blocky, structured layout.', 'Balanced the glass effects against readability, performance and responsive behaviour.'],
    result: 'A distinct, cohesive brand and website.',
    images: [1, 2, 3].map(n => W + `blocro-${n}.jpg`),
  },
  stock: {
    title: 'Stock Management App', meta: ['Full-stack inventory system', 'Personal project', 'Next.js 15 · TypeScript · Prisma · PostgreSQL'],
    problem: 'I wanted to prove to myself that I could take a product from the first sketch to a deployed, working system on my own.',
    did: ['Built JWT authentication, product and supplier management, and purchase and sales tracking.', 'Added warehouse transfers and real-time low-stock alerts.', 'Designed a responsive dashboard with shadcn/ui.', 'Deployed on Vercel and Supabase.'],
    result: 'A working inventory platform, designed and coded by one person.',
    images: [],
  },
  alumni: {
    title: 'Alumni Association System', meta: ['Networking platform', 'College project', 'Figma · React · Node.js · Express · MongoDB'],
    problem: 'After graduation, colleges and their alumni drift apart. Contact lives in scattered social groups and old spreadsheets.',
    did: ['Designed an accessible, responsive UI in Figma.', 'Built the full-stack platform: networking, events, announcements and profiles.', 'Added authentication and role-based access.'],
    result: '100% uptime after deployment.',
    images: [1, 2, 3, 4, 5, 6].map(n => W + `alumni-${n}.jpg`),
  },
  techlearner: {
    title: 'Tech Learner', meta: ['AI-based IT training system', 'Smart India Hackathon 2023', 'Android · AI/ML · Figma'],
    problem: 'IT employees need to keep learning, but generic training ignores what each person already knows.',
    did: ['Designed an Android app and a companion website.', 'Planned AI/ML-driven personalised learning paths and adaptive recommendations.', 'Designed real-time progress tracking.'],
    result: 'Selected for the Smart India Hackathon 2023 grand finale in Ongole, Andhra Pradesh.',
    images: [PH + 'sih23-frame.jpg', PH + 'sih23-team.jpg'],
  },
};

const SKILLS = [
  { pocket: 'Design & prototyping', items: ['Figma', 'Framer', 'Adobe Photoshop', 'Miro', 'Wireframing', 'Interactive prototyping', 'High-fidelity UI', 'Design systems', 'Component libraries', 'Interaction design', 'Visual design', 'Brand identity'] },
  { pocket: 'UX & research', items: ['User research', 'Stakeholder interviews', 'Competitor analysis', 'Usability testing', 'Heuristic evaluation', 'Information architecture', 'User flows', 'Journey mapping', 'Role-based UX'] },
  { pocket: 'Platforms & standards', items: ['Mobile-first design', 'Material Design', 'Apple HIG', 'Accessibility (WCAG)', 'Design-to-code handoff', 'Agile / Scrum'] },
  { pocket: 'Development', items: ['Flutter (Android)', 'Dart', 'Next.js', 'React', 'TypeScript', 'HTML / CSS', 'Tailwind CSS', 'shadcn/ui', 'Node.js', 'Python', 'PostgreSQL / Prisma', 'Git'] },
  { pocket: 'Data & visualisation', items: ['Plotly', 'Plotly Dash', 'Interactive dashboards', 'Data-driven UI'] },
  { pocket: 'Learning next', items: ['SAP Fiori', 'SAPUI5', 'SAP ABAP fundamentals'] },
];

const STORMS = [
  { n: '01', title: 'Two finales, no trophy.',
    body: 'Smart India Hackathon 2023 took us to Ongole in Andhra Pradesh. SIH 2024 took us to IIT Gandhinagar in Gujarat. Both times we reached the national finale. Both times we came home without the win.',
    learned: 'Getting to the finale twice taught me more than one win would have. I learned to explain an idea quickly, and to keep working after the result goes the other way.' },
  { n: '02', title: 'The quiet kid in the client call.',
    body: 'I am an introvert. In school I had a few close friends and not much to say in a crowd. My first stakeholder calls were hard, because a designer who stays silent ends up designing guesses.',
    learned: 'I stopped trying to be loud and started preparing better questions. Listening turned out to be most of user research.' },
  { n: '03', title: 'Too many ropes at once.',
    body: 'Through 2024 and 2025 I was a full-time engineering student and usually on two or three contracts at the same time. Thanima, Binimise and college all overlapped.',
    learned: 'Design systems are how I survived it. Reusable components meant I could move between products without starting from zero.' },
];

const TRAILS = [
  { icon: '🏔️', title: 'mountains', note: 'the reason this site looks like this', photos: [[PH + 'hill-sunset.jpg', 'Sunset from the top'], [PH + 'trek-group.jpg', 'Trail day'], [PH + 'hill-friends.jpg', 'Hill stop'], [PH + 'viewpoint-sea.jpg', 'Where the hill meets the sea']],
    text: 'Anything with a climb and a view at the end. I think better at altitude.' },
  { icon: '🚲', title: 'cycling', note: 'weekend kilometres', photos: [[PH + 'cycling-2.jpg', 'Group ride'], [PH + 'cycling-1.jpg', 'Ride day']],
    text: 'Slow enough to notice things, fast enough to get somewhere.' },
  { icon: '🧭', title: 'new places', note: 'ghats, forts, beaches', photos: [[PH + 'varanasi.jpg', 'Varanasi'], [PH + 'ayodhya.jpg', 'Ayodhya'], [PH + 'delhi.jpg', 'Delhi'], [PH + 'steps.jpg', 'Old steps'], [PH + 'mural.jpg', 'Wall art, Varanasi'], [PH + 'beach.jpg', 'Beach day']],
    text: 'I like arriving somewhere I have never been and working out how it fits together.' },
  { icon: '📚', title: 'reading', note: 'shelf coming soon', soon: true, photos: [],
    text: 'Reading list on its way.' },
  { icon: '🛠️', title: 'tinkering', note: 'drones and wires', photos: [[PH + 'drone.jpg', 'Building the drone, Dec 2022']],
    text: 'The drone I built in first year went on to win the Tech-Lab Working Model award at OP Jindal University.' },
];

const BADGES = [
  { big: 'Finalist', title: 'Smart India Hackathon 2024', by: 'AICTE & MHRD · IIT Gandhinagar', when: 'Nov 2024' },
  { big: 'Finalist', title: 'Young Innovators Challenge', by: 'AICTE & MHRD', when: 'Oct 2024' },
  { big: 'Finalist', title: 'Smart India Hackathon 2023', by: 'AICTE & MHRD · Ongole, Andhra Pradesh', when: 'Nov 2023' },
  { big: 'Winner', title: 'Tech-Lab Working Model', by: 'OP Jindal University', when: 'Mar 2023' },
];

/* Testimonials: quotes are intentionally empty until each person approves their words.
   Fill in `quote` and `role`, and the "awaiting sign-off" label disappears for that card. */
const VOICES = [
  { name: 'Naveen Goswami', role: '', quote: '' },
  { name: 'Anup Chauhan', role: '', quote: '' },
  { name: 'Avinash Shrivastav', role: '', quote: '' },
  { name: 'Dinesh Yadav', role: '', quote: '' },
  { name: 'Kapil Sharma', role: '', quote: '' },
  { name: 'Shreyansh Vyas', role: '', quote: '' },
  { name: 'Anand', role: '', quote: '' },
  { name: 'Yash Gupta', role: '', quote: '' },
];

/* Sky, mountain and weather for each stop */
const SCENES = {
  trailhead: { skyTop: '#bfe3f2', skyBot: '#fdeccb', far: '#a9c4cf', mid: '#7fa695', near: '#4f7f5c', ground: '#3d6a45', sun: [78, 62], sunCol: '#ffd27a', fog: 0.15, tree: 1, cloud: 0.7, sea: 0, fx: 'motes', jacket: '#e8622c', lean: 0 },
  basecamp:  { skyTop: '#a8d8f0', skyBot: '#f7efd9', far: '#a3bfcc', mid: '#7aa391', near: '#4a7b58', ground: '#3a6742', sun: [72, 44], sunCol: '#ffe08f', fog: 0.1, tree: 1, cloud: 0.6, sea: 0, fx: 'motes', jacket: '#e8622c', lean: 0 },
  foothills: { skyTop: '#9fd3ee', skyBot: '#eef4d8', far: '#9fbccb', mid: '#86ab7f', near: '#5b8f4f', ground: '#4b7c3f', sun: [66, 30], sunCol: '#fff0a8', fog: 0.05, tree: 0.8, cloud: 0.5, sea: 0, fx: 'motes', jacket: '#e8622c', lean: 0 },
  forest:    { skyTop: '#a9cfd6', skyBot: '#dfe9d2', far: '#93b0b8', mid: '#5f8a70', near: '#2f5d47', ground: '#27503b', sun: [58, 24], sunCol: '#f4f1c4', fog: 0.45, tree: 1, cloud: 0.4, sea: 0, fx: 'leaves', jacket: '#e8622c', lean: 0 },
  camp1:     { skyTop: '#9cc7e0', skyBot: '#e6eedf', far: '#97b1c0', mid: '#6f8f80', near: '#4a6b55', ground: '#4d5f48', sun: [52, 20], sunCol: '#fff3c0', fog: 0.2, tree: 0.6, cloud: 0.5, sea: 0, fx: 'motes', jacket: '#e8622c', lean: 0 },
  camp2:     { skyTop: '#96c2de', skyBot: '#e9ecdf', far: '#9ab2c2', mid: '#7d9085', near: '#63705d', ground: '#66634f', sun: [48, 18], sunCol: '#fff3c0', fog: 0.15, tree: 0.35, cloud: 0.55, sea: 0, fx: 'motes', jacket: '#e8622c', lean: 0 },
  camp3:     { skyTop: '#8fbcdc', skyBot: '#ece9df', far: '#9fb4c4', mid: '#8a8f86', near: '#7a7266', ground: '#7a6f5d', sun: [44, 17], sunCol: '#fff6cf', fog: 0.12, tree: 0.15, cloud: 0.6, sea: 0, fx: 'none', jacket: '#e8622c', lean: 0 },
  camp4:     { skyTop: '#8ab6d8', skyBot: '#ebe8e2', far: '#a6b8c7', mid: '#93948f', near: '#857c72', ground: '#8a8074', sun: [40, 17], sunCol: '#fff6cf', fog: 0.15, tree: 0, cloud: 0.7, sea: 0, fx: 'none', jacket: '#d9522a', lean: 0 },
  camp5:     { skyTop: '#86b1d6', skyBot: '#e9ebee', far: '#a3b6c8', mid: '#a3a8ab', near: '#9a9a9c', ground: '#a8a9ab', sun: [36, 18], sunCol: '#fffbe0', fog: 0.2, tree: 0, cloud: 0.7, sea: 0, fx: 'snow', jacket: '#2b6cb0', lean: 0 },
  camp6:     { skyTop: '#82add6', skyBot: '#eef1f5', far: '#a9bccd', mid: '#bcc6cf', near: '#cfd6dc', ground: '#dfe5ea', sun: [33, 20], sunCol: '#fffbe0', fog: 0.22, tree: 0, cloud: 0.6, sea: 0, fx: 'snow', jacket: '#2b6cb0', lean: 0 },
  camp7:     { skyTop: '#79a8d8', skyBot: '#f2f5f8', far: '#a7bbd0', mid: '#d5dde4', near: '#e6ebef', ground: '#f1f4f6', sun: [30, 22], sunCol: '#ffffff', fog: 0.18, tree: 0, cloud: 0.5, sea: 0, fx: 'snow', jacket: '#2b6cb0', lean: 0 },
  solo:      { skyTop: '#7fb0e0', skyBot: '#f4f6f4', far: '#a5b9d1', mid: '#cfd8df', near: '#e2e8ec', ground: '#eef2f4', sun: [28, 26], sunCol: '#ffffff', fog: 0.1, tree: 0, cloud: 0.4, sea: 0.2, fx: 'snow', jacket: '#2b6cb0', lean: 0 },
  gear:      { skyTop: '#8ab8e2', skyBot: '#f3f4ee', far: '#a8bbd0', mid: '#c9d3db', near: '#dde4e8', ground: '#ecf0f2', sun: [26, 30], sunCol: '#fffdf0', fog: 0.08, tree: 0, cloud: 0.35, sea: 0.3, fx: 'none', jacket: '#2b6cb0', lean: 0 },
  weather:   { skyTop: '#0c2236', skyBot: '#2a5873', far: '#1b3a52', mid: '#142f45', near: '#0e2436', ground: '#c3c7ca', sun: [24, 30], sunCol: '#9ff0df', lit: '#3f7590', fog: 0.35, tree: 0, cloud: 0.25, sea: 0.2, fx: 'storm', jacket: '#2b6cb0', lean: 1, dim: 1 },
  trails:    { skyTop: '#8cc0ea', skyBot: '#fbf1d6', far: '#a6b9d2', mid: '#c8d3da', near: '#e0e7ea', ground: '#eef2f3', sun: [22, 40], sunCol: '#ffe9a6', fog: 0.1, tree: 0, cloud: 0.4, sea: 0.5, fx: 'motes', jacket: '#2b6cb0', lean: 0 },
  viewpoint: { lit: '#ffe9d2', skyTop: '#8fb4e6', skyBot: '#fde3c0', far: '#b9c3dc', mid: '#d2d3df', near: '#e8e6ea', ground: '#f2eff0', sun: [20, 50], sunCol: '#ffd58a', fog: 0.05, tree: 0, cloud: 0.2, sea: 1, fx: 'motes', jacket: '#2b6cb0', lean: 0 },
  summit:    { skyTop: '#6f7fc4', skyBot: '#ffb37a', far: '#b9a9c9', mid: '#cdb3c4', near: '#ecd3cf', ground: '#f6e4dc', sun: [18, 66], sunCol: '#ff8a4c', lit: '#ffc9a3', fog: 0.05, tree: 0, cloud: 0.3, sea: 1, fx: 'stars', jacket: '#2b6cb0', lean: 0 },
};

/* Camp radio: official label uploads, played through the YouTube player (never downloaded) */
const RADIO = [
  ['QCrjU6FafUk', 'Suhana Safar Aur Yeh Mausam Haseen', 'Madhumati · Mukesh'],
  ['Yd62azPw4hI', 'Musafir Hoon Yaaron', 'Parichay · Kishore Kumar'],
  ['zVIkOrnsbG0', 'Zindagi Ek Safar Hai Suhana', 'Andaz · Kishore Kumar'],
  ['RHYdkkBbEVQ', 'Aaj Phir Jeene Ki Tamanna Hai', 'Guide · Lata Mangeshkar'],
  ['DQmHVxyKmAw', 'Chala Jata Hoon', 'Mere Jeevan Saathi · Kishore Kumar'],
  ['2RL0XVbs3Us', 'Dil Dhoondta Hai', 'Mausam · Bhupinder, Lata'],
  ['5kZ5o-oM0RI', 'Yeh Haseen Vadiyan', 'Roja · A.R. Rahman'],
  ['259wjv5-5NE', 'Yun Hi Chala Chal', 'Swades · A.R. Rahman'],
  ['9coA7bcpJII', 'Dil Chahta Hai', 'Dil Chahta Hai'],
  ['deTVgOf2cWs', 'Kasto Mazza', 'Parineeta · Sonu Nigam, Shreya Ghoshal'],
  ['dXpG0kavjUo', 'Yeh Ishq Hai', 'Jab We Met · Shreya Ghoshal'],
  ['2mWaqsC3U7k', 'Phir Se Ud Chala', 'Rockstar · Mohit Chauhan'],
  ['fdubeMFwuGs', 'Ilahi', 'Yeh Jawaani Hai Deewani'],
];
