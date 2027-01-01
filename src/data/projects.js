import { images } from '../assets/images.js'

const urlBanku = 'https://github.com/ReyST81/Banku-NovelApp'
const urlCklink = 'https://play.google.com/store/apps/details?id=com.cklcargo.cklink'
const urlHiStory = 'https://github.com/ReyST81/Hi-Story_mobile'
const urlForum = 'https://github.com/Capstone-15-Alta/Flutter-mobile'
const urlDIDO = 'https://play.google.com/store/apps/details?id=com.cklcargo.driveindriveoff&hl=en'
const urlDelta = 'https://play.google.com/store/apps/details?id=com.Deltaspa'

// `preview` picks how the archive card shows the image: 'banner' keeps the
// whole store graphic visible, 'card' crops it to a 400×250 rounded card.
export const projects = [
  {
    slug: 'qa-hub',
    title: 'QA Hub',
    description:
      'A mobile workspace for tracking bugs, managing test cases, and following QA progress.',
    overview:
      'QA Hub brings the day-to-day work of quality assurance into one mobile app. The dashboard gives a quick view of progress, while Bug Tracker and Test Case keep reports and testing work close at hand.',
    highlights: [
      'Track reported bugs and see their current status in Bug Tracker.',
      'Organize and run test cases from the phone.',
      'Follow completed work and outstanding items from the dashboard.',
    ],
    tools: ['Flutter', 'Dart', 'Android'],
    preview: 'banner',
    image: images.qaHub,
  },
  {
    slug: 'werkspace',
    title: 'Werkspace',
    description:
      'A mobile workspace for attendance, employee requests, approvals, and team communication.',
    overview:
      'Werkspace brings everyday HR tasks into one mobile app for employees of registered companies. Team members can record attendance, submit and track requests, view payslips, and stay connected through chat and company news. Managers and HR can review requests from a shared approval queue.',
    highlights: [
      'Clock in and out with a clear view of today’s attendance; location and photo verification can be used when required by the company.',
      'Submit leave, permits, overtime, business trips, reimbursements, and booking requests, then follow each approval step.',
      'Review and approve team requests from one queue, with a reason recorded for rejections.',
      'Access protected payslips, workplace announcements, and private or group chat where available in the company plan.',
    ],
    tools: ['Flutter', 'Dart', 'iOS', 'Android'],
    preview: 'banner',
    image: images.werkspace,
    link: 'https://play.google.com/store/apps/details?id=com.cklcargo.werkspace',
    linkLabel: 'View on Google Play',
    secondaryLink: 'https://apps.apple.com/us/app/werkspace/id6811734673',
    secondaryLinkLabel: 'View on App Store',
  },
  {
    slug: 'dido',
    title: 'DIDO',
    description: 'Drive In Drop Off: exclusive cargo-delivery companion by PT CKL Indonesia Raya.',
    overview:
      'DIDO (Drive In Drop Off) is a mobile companion for cargo delivery at PT CKL Indonesia Raya. It brings the delivery experience into one application built around the needs of cargo operations.',
    highlights: [
      'A mobile application focused on cargo delivery.',
      'Designed for the Drive In Drop Off service.',
      'Created for PT CKL Indonesia Raya.',
    ],
    tools: ['Flutter', 'Dart', 'Android Studio', 'VsCode'],
    preview: 'card',
    image: images.dido,
    link: urlDIDO,
    linkLabel: 'View on Play Store',
  },
  {
    slug: 'cklink',
    title: 'CKlink',
    description: 'An internal workspace for attendance, employee data, and daily operations.',
    overview:
      'CKlink is an internal management application that helps bring employee information and everyday work into one place. Its scope includes attendance and employee data, supporting daily operations through a mobile workspace.',
    highlights: [
      'Attendance in an internal mobile workspace.',
      'Employee data in the same application.',
      'Support for daily operational work.',
    ],
    tools: ['Flutter', 'Dart', 'Firebase', 'Android Studio', 'VsCode'],
    preview: 'card',
    image: images.cklink,
    link: urlCklink,
    linkLabel: 'View on Play Store',
  },
  {
    slug: 'delta-spa',
    title: 'Delta Spa',
    description: 'A premium men’s wellness app for booking and services.',
    overview:
      'Delta Spa is a mobile application for men’s wellness services. It gives customers a place to explore the service offering and make bookings from their phone.',
    highlights: [
      'Mobile access to wellness services.',
      'A booking experience for customers.',
      'Built for a premium men’s wellness brand.',
    ],
    tools: ['Flutter', 'Dart', 'Firebase', 'Xendit', 'Jira'],
    preview: 'card',
    image: images.delta,
    link: urlDelta,
    linkLabel: 'View on Play Store',
  },
  {
    slug: 'forum-discussion',
    title: 'Forum Discussion',
    description:
      'A community application for creating and joining conversations around shared interests.',
    overview:
      'Forum Discussion is a mobile community application where people can create and join groups around their hobbies and interests. The project centers on making it easier to find others with shared interests and take part in online discussion.',
    highlights: [
      'Create communities around a topic or hobby.',
      'Join groups with shared interests.',
      'Discuss those interests with other members online.',
    ],
    tools: ['Flutter', 'Dart', 'Golang', 'Android Studio', 'VsCode', 'Figma'],
    preview: 'card',
    image: images.forum,
    link: urlForum,
    linkLabel: 'View on GitHub',
  },
  {
    slug: 'hi-story',
    title: 'Hi!Story',
    description:
      'A museum discovery and review application shaped around personal interests and experiences.',
    overview:
      'Hi!Story helps people discover museums and share reviews based on their interests and experiences. It brings museum exploration and personal perspectives together in a mobile application.',
    highlights: [
      'Discover museums that match personal interests.',
      'Read about other visitors’ experiences.',
      'Review museums after a visit.',
    ],
    tools: ['Flutter', 'Dart', 'PhpMyAdmin', 'Android Studio', 'VsCode', 'Figma'],
    preview: 'card',
    image: images.history,
    link: urlHiStory,
    linkLabel: 'View on GitHub',
  },
  {
    slug: 'banku',
    title: 'BanKu',
    description: 'A reader app with a broad online collection of free novels.',
    overview:
      'BanKu is a mobile reading application that offers access to a collection of novels online for free. It is designed to give readers a simple place to find a story and read it on their phone.',
    highlights: [
      'Browse a collection of novels.',
      'Read stories online from a mobile device.',
      'Free access to the reading collection.',
    ],
    tools: ['Flutter', 'Dart', 'Firebase', 'Android Studio', 'VsCode', 'Figma'],
    preview: 'card',
    image: images.banku,
    link: urlBanku,
    linkLabel: 'View on GitHub',
  },
]

export const projectBySlug = (slug) => projects.find((project) => project.slug === slug) ?? null

// The four entries featured on the home page shelf.
export const shelfProjects = [
  {
    number: '01',
    title: 'QA Hub',
    description: 'Bug tracking, test cases, and QA progress in one mobile workspace.',
    tags: ['Flutter', 'Android', 'Quality Assurance'],
    imageLabel: 'QA Hub dashboard, bug tracker, and test case screens',
    image: images.qaHub,
    slug: 'qa-hub',
  },
  {
    number: '02',
    title: 'DIDO',
    description: 'Driver and logistics app for cargo delivery at PT CKL Indonesia Raya.',
    tags: ['Flutter', 'Android', 'Logistics'],
    imageLabel: 'DIDO cargo delivery app preview',
    image: images.dido,
    slug: 'dido',
  },
  {
    number: '03',
    title: 'CKlink',
    description: 'An internal workspace for attendance, employee data, and daily operations.',
    tags: ['Flutter', 'Firebase', 'Operations'],
    imageLabel: 'CKlink employee workspace app preview',
    image: images.cklink,
    slug: 'cklink',
  },
  {
    number: '04',
    title: 'Werkspace',
    description:
      'A mobile workspace for attendance, employee requests, approvals, and team communication.',
    tags: ['Flutter', 'iOS', 'Android'],
    imageLabel: 'Werkspace mobile app preview',
    image: images.werkspace,
    slug: 'werkspace',
  },
]
