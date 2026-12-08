// Institutional and administrative sections of nbr.gov.bd, regrouped.
// Each entry links to the official page; text is limited to what the live site stated on 8 Dec 2026.
import type { B as T } from '../lib/i18n'; // every institutional string exists in both languages

export interface InfoLink { label: T; url: string; note?: T }
export interface InfoPage {
  slug: string;
  group: 'about' | 'governance' | 'staff' | 'programmes';
  title: T;
  intro: T;
  body?: T[];
  links: InfoLink[];
  status?: { tone: 'caution' | 'info'; text: T };
  oldUrls: string[];
}

const nbr = (p: string) => `https://nbr.gov.bd/${p}/eng`;

export const INFO_GROUPS: { id: InfoPage['group']; title: T; intro: T }[] = [
  { id: 'about', title: { bn: 'প্রতিষ্ঠান', en: 'The organisation' }, intro: { bn: 'এনবিআর কী করে, কারা নেতৃত্বে, কাঠামো ও অফিস।', en: 'What NBR does, who leads it, its structure and offices.' } },
  { id: 'governance', title: { bn: 'জবাবদিহি ও নাগরিক সেবা', en: 'Accountability and citizen service' }, intro: { bn: 'নাগরিক সনদ, তথ্য অধিকার, অভিযোগ প্রতিকার, শুদ্ধাচার ও কর্মসম্পাদন চুক্তি।', en: 'Citizen charter, right to information, grievance redress, integrity and performance agreements.' } },
  { id: 'programmes', title: { bn: 'প্রকল্প, বাজেট ও উদ্ভাবন', en: 'Projects, budget and innovation' }, intro: { bn: 'বাজেট নথি, প্রকল্প, উদ্ভাবন ও আইসিটি।', en: 'Budget documents, projects, innovation and ICT.' } },
  { id: 'staff', title: { bn: 'কর্মকর্তা-কর্মচারীদের প্রশাসনিক আদেশ', en: 'Staff administrative orders' }, intro: { bn: 'বদলি-পদায়ন, অবসর-উত্তর ছুটি, পাসপোর্ট এনওসি ইত্যাদি — মূলত এনবিআরের কর্মীদের জন্য।', en: 'Transfers and postings, post-retirement leave, passport NOCs and similar — mainly for NBR staff.' } },
];

export const INFO_PAGES: InfoPage[] = [
  {
    slug: 'mandate', group: 'about',
    title: { bn: 'এনবিআর কী করে', en: 'What NBR does' },
    intro: { bn: 'জাতীয় রাজস্ব বোর্ড বাংলাদেশের কর প্রশাসনের শীর্ষ সংস্থা।', en: 'The National Board of Revenue is the apex body of tax administration in Bangladesh.' },
    body: [
      { bn: 'এনবিআর তিনটি প্রধান অনুবিভাগে কাজ করে: আয়কর (প্রত্যক্ষ কর), মূল্য সংযোজন কর (ভ্যাট) ও কাস্টমস। এ ছাড়া আবগারি শুল্ক ও সারচার্জ সংক্রান্ত আইন-বিধিও এনবিআর প্রকাশ করে।', en: 'NBR works through three main wings: Income Tax (direct tax), Value Added Tax (VAT) and Customs. It also publishes laws and rules on excise duty and surcharges.' },
      { bn: 'রূপকল্প: “জনবান্ধব, সৃজনশীল, প্রযুক্তিনির্ভর টেকসই রাজস্ব প্রশাসন প্রতিষ্ঠা।”', en: 'Vision: “Establishing people-friendly, creative, technology-rich sustainable revenue administration.”' },
      { bn: 'অভিলক্ষ্য: “অংশগ্রহণমূলক জাতীয় বাজেট প্রণয়ন, সর্বোত্তম চর্চা ও প্রশিক্ষণের মাধ্যমে দক্ষ মানবসম্পদ উন্নয়ন এবং তথ্যপ্রযুক্তির সম্প্রসারণের মাধ্যমে জাতীয় উন্নয়নে অবদান রাখা।”', en: 'Mission: “To contribute to national development through participatory national budget formulation, development of skilled human resources through best practices and training and expansion of information technology.”' },
      { bn: 'এই ওয়েবসাইটের কাজ: সঠিক সেবা ও নথি খুঁজে পেতে সাহায্য করা। রিটার্ন দাখিল, নিবন্ধন, শুল্কায়ন ও পরিশোধের মতো লেনদেন আলাদা সরকারি সিস্টেমে হয়।', en: 'This website’s job: help people find the right service and document. Transactions such as filing, registration, customs declarations and payment happen on separate official systems.' },
    ],
    links: [
      { label: { bn: 'রূপকল্প ও অভিলক্ষ্য (সরকারি পাতা)', en: 'Vision & mission (official page)' }, url: nbr('about-us/vision-mission') },
      { label: { bn: 'চেয়ারম্যানের বার্তা', en: 'Chairman’s message' }, url: nbr('about-us/chairman-message') },
    ],
    status: { tone: 'info', text: { bn: 'সরকারি “About NBR” পাতায় ৮ ডিসেম্বর ২০২৬-এ কোনো বিবরণ ছিল না। উপরের বিবরণ রূপকল্প ও চেয়ারম্যানের বার্তা থেকে নেওয়া।', en: 'The official “About NBR” page had no description on 8 Dec 2026. The text above comes from the vision/mission page and the chairman’s message.' } },
    oldUrls: [nbr('about-us/about-us'), nbr('about-us/vision-mission'), nbr('about-us/chairman-message')],
  },
  {
    slug: 'leadership', group: 'about',
    title: { bn: 'নেতৃত্ব', en: 'Leadership' },
    intro: { bn: 'অর্থমন্ত্রী ও এনবিআর চেয়ারম্যানের প্রোফাইল ও বার্তা সরকারি পাতায়।', en: 'Profiles and messages of the Finance Minister and the NBR Chairman are on the official pages.' },
    links: [
      { label: { bn: 'মাননীয় মন্ত্রীর প্রোফাইল', en: 'Honourable Minister’s profile' }, url: nbr('about-us/finance-minister-profile') },
      { label: { bn: 'মাননীয় মন্ত্রীর বার্তা', en: 'Honourable Minister’s message' }, url: nbr('about-us/finance-minister-message') },
      { label: { bn: 'চেয়ারম্যানের প্রোফাইল', en: 'Chairman’s profile' }, url: nbr('about-us/chairman-profile') },
      { label: { bn: 'চেয়ারম্যানের বার্তা', en: 'Chairman’s message' }, url: nbr('about-us/chairman-message') },
      { label: { bn: 'অনার বোর্ড (সাবেক চেয়ারম্যানগণ)', en: 'Honour board (former chairmen)' }, url: nbr('about-us/honor-board') },
    ],
    oldUrls: [nbr('about-us/finance-minister-profile'), nbr('about-us/finance-minister-message'), nbr('about-us/chairman-profile'), nbr('about-us/honor-board')],
  },
  {
    slug: 'structure', group: 'about',
    title: { bn: 'কাঠামো ও কর্মকর্তা', en: 'Structure and officers' },
    intro: { bn: 'অর্গানোগ্রাম, কর্মকর্তাদের তালিকা ও কর্মবণ্টন।', en: 'Organogram, list of officers and work distribution.' },
    links: [
      { label: { bn: 'এনবিআর অর্গানোগ্রাম', en: 'NBR organogram' }, url: nbr('about-us/organogram') },
      { label: { bn: 'এনবিআরের কর্মকর্তাগণের তালিকা (ফোন ও ই-মেইল)', en: 'List of NBR officers (phone and email)' }, url: nbr('about-us/nbr-officers-list') },
      { label: { bn: 'কর্মবণ্টন', en: 'Work distribution' }, url: nbr('about-us/work-distribution'), note: { bn: '৮ ডিসেম্বর ২০২৬-এ পাতাটিতে সার্ভার ত্রুটি (PHP error) দেখা গেছে।', en: 'On 8 Dec 2026 this page showed a server error (PHP error).' } },
    ],
    oldUrls: [nbr('about-us/organogram'), nbr('about-us/nbr-officers-list'), nbr('about-us/work-distribution')],
  },
  {
    slug: 'media', group: 'about',
    title: { bn: 'ছবি, ভিডিও ও অনুষ্ঠান', en: 'Photos, videos and events' },
    intro: { bn: 'ফটো অ্যালবাম, ভিডিও গ্যালারি ও অনুষ্ঠান।', en: 'Photo album, video gallery and events.' },
    links: [
      { label: { bn: 'ফটো অ্যালবাম', en: 'Photo album' }, url: nbr('about-us/photo-album') },
      { label: { bn: 'ভিডিও গ্যালারি', en: 'Video gallery' }, url: nbr('about-us/video-gallery') },
      { label: { bn: 'অনুষ্ঠান', en: 'Events' }, url: nbr('events'), note: { bn: 'প্রথম পাতায় দেখানো সর্বশেষ অনুষ্ঠান ২০১৫ সালের।', en: 'The latest events shown on the homepage are from 2015.' } },
      { label: { bn: 'এনবিআর ফেসবুক', en: 'NBR on Facebook' }, url: 'https://www.facebook.com/nbr.bangladesh' },
      { label: { bn: 'এনবিআর ইউটিউব', en: 'NBR on YouTube' }, url: 'https://www.youtube.com/@nbr.bangladesh' },
    ],
    oldUrls: [nbr('about-us/photo-album'), nbr('about-us/video-gallery'), nbr('events')],
  },
  {
    slug: 'careers', group: 'about',
    title: { bn: 'চাকরি ও প্রশিক্ষণ', en: 'Careers and training' },
    intro: { bn: 'এনবিআরের নিয়োগ সাইট ও বিসিএস (কর) একাডেমি।', en: 'NBR’s recruitment site and the BCS (Tax) Academy.' },
    links: [
      { label: { bn: 'ক্যারিয়ার (career.nbr.gov.bd)', en: 'Careers (career.nbr.gov.bd)' }, url: 'https://career.nbr.gov.bd/', note: { bn: '৮ ডিসেম্বর ২০২৬-এ সাইটটি খোলেনি (৫২২: সংযোগের সময়সীমা শেষ)।', en: 'Did not load on 8 Dec 2026 (522: connection timed out).' } },
      { label: { bn: 'বিসিএস (কর) একাডেমি', en: 'BCS (Tax) Academy' }, url: 'http://www.bcstaxacademy.gov.bd/' },
      { label: { bn: 'ই-রিটার্ন প্রশিক্ষণ নিবন্ধন', en: 'e-Return training registration' }, url: nbr('form/e-return-training') },
    ],
    oldUrls: ['https://career.nbr.gov.bd/', nbr('form/e-return-training')],
  },
  {
    slug: 'citizen-charter', group: 'governance',
    title: { bn: 'নাগরিক সনদ (সেবা প্রদান প্রতিশ্রুতি)', en: 'Citizen charter (service promise)' },
    intro: { bn: 'এনবিআর ও এর অনুবিভাগগুলোর সেবা প্রদান প্রতিশ্রুতি, পরিবীক্ষণ ও দায়িত্বপ্রাপ্ত কর্মকর্তা।', en: 'Service promises of NBR and its wings, monitoring reports and responsible officers.' },
    links: [
      { label: { bn: 'এনবিআরের নাগরিক সনদ', en: 'Citizen charter of NBR' }, url: nbr('information-library/cconbr') },
      { label: { bn: 'প্রশাসন/কাস্টমস/ভ্যাট/আয়কর নাগরিক সনদ', en: 'Administration/Customs/VAT/Income Tax charters' }, url: nbr('information-library/citizen-charters/1') },
      { label: { bn: 'ত্রৈমাসিক/বার্ষিক পরিবীক্ষণ', en: 'Quarterly/annual monitoring' }, url: nbr('information-library/qame') },
      { label: { bn: 'ফোকাল পয়েন্ট কর্মকর্তা ও পরিবীক্ষণ কমিটি', en: 'Focal point officer and monitoring committee' }, url: nbr('information-library/fpomc') },
    ],
    oldUrls: [nbr('information-library/cconbr'), nbr('information-library/citizen-charters/1'), nbr('information-library/qame'), nbr('information-library/fpomc')],
  },
  {
    slug: 'right-to-information', group: 'governance',
    title: { bn: 'তথ্য অধিকার', en: 'Right to information' },
    intro: { bn: 'দায়িত্বপ্রাপ্ত কর্মকর্তা, আপিল কর্তৃপক্ষ, আবেদন ফরম ও স্বপ্রণোদিত তথ্য।', en: 'Designated officer, appellate authority, application forms and proactively disclosed information.' },
    links: [
      { label: { bn: 'দায়িত্বপ্রাপ্ত কর্মকর্তা ও আপিল কর্তৃপক্ষ', en: 'Officer-in-charge and appellate authority' }, url: nbr('information-library/oicaa') },
      { label: { bn: 'আবেদন/আপিল ফরম', en: 'Application/appeal forms' }, url: nbr('information-library/aaabd') },
      { label: { bn: 'স্বপ্রণোদিত তথ্য', en: 'Self-motivated (proactive) information' }, url: nbr('information-library/smibd') },
      { label: { bn: 'আইন/বিধি/নীতিমালা', en: 'Laws, rules and policies' }, url: nbr('information-library/lrpcgn') },
    ],
    oldUrls: [nbr('see-more-grs1'), nbr('information-library/oicaa'), nbr('information-library/aaabd'), nbr('information-library/smibd'), nbr('information-library/lrpcgn'), 'https://nbr.gov.bd/grs1_details/1/eng', 'https://nbr.gov.bd/grs1_details/2/eng', 'https://nbr.gov.bd/grs1_details/4/eng'],
  },
  {
    slug: 'grievance', group: 'governance',
    title: { bn: 'অভিযোগ প্রতিকার ব্যবস্থা (জিআরএস)', en: 'Grievance redress system (GRS)' },
    intro: { bn: 'অভিযোগ জানানোর অনলাইন ব্যবস্থা এবং এনবিআরের জিআরএস ও আপিল কর্মকর্তা।', en: 'How to complain online, and NBR’s GRS and appellate officers.' },
    links: [
      { label: { bn: 'অনলাইনে অভিযোগ (grs.gov.bd)', en: 'Complain online (grs.gov.bd)' }, url: 'https://grs.gov.bd/' },
      { label: { bn: 'জিআরএস ও আপিল কর্মকর্তা', en: 'GRS and appellate officers' }, url: nbr('information-library/gaobd') },
      { label: { bn: 'মাসিক/ত্রৈমাসিক/বার্ষিক প্রতিবেদন', en: 'Monthly/quarterly/annual reports' }, url: nbr('information-library/mqamebd') },
      { label: { bn: 'আইন/বিধি/নির্দেশিকা', en: 'Laws, rules and guidelines' }, url: nbr('information-library/lrpcgbd') },
    ],
    oldUrls: [nbr('information-library/gaobd'), nbr('information-library/mqamebd'), nbr('information-library/lrpcgbd'), 'https://nbr.gov.bd/eservices/1/eng', 'https://nbr.gov.bd/eservices/2/eng', 'https://nbr.gov.bd/eservices/3/eng', 'https://nbr.gov.bd/eservices/4/eng'],
  },
  {
    slug: 'integrity', group: 'governance',
    title: { bn: 'জাতীয় শুদ্ধাচার কৌশল', en: 'National integrity strategy' },
    intro: { bn: 'কর্মপরিকল্পনা, ফোকাল পয়েন্ট, পরিবীক্ষণ প্রতিবেদন।', en: 'Action plan, focal points and monitoring reports.' },
    links: [
      { label: { bn: 'শুদ্ধাচার কর্মপরিকল্পনা', en: 'Integrity action plan' }, url: nbr('information-library/nisbd') },
      { label: { bn: 'ফোকাল পয়েন্ট ও বিকল্প কর্মকর্তা', en: 'Focal point and alternate officer' }, url: nbr('information-library/nisfpoao') },
      { label: { bn: 'ত্রৈমাসিক/ষাণ্মাসিক প্রতিবেদন', en: 'Quarterly/semi-annual reports' }, url: nbr('information-library/nisqsamer') },
      { label: { bn: 'আইন/বিধি/পরিপত্র', en: 'Laws, rules and circulars' }, url: nbr('information-library/nislrpcdn') },
    ],
    oldUrls: [nbr('information-library/nisbd'), nbr('information-library/nisfpoao'), nbr('information-library/nisqsamer'), nbr('information-library/nislrpcdn')],
  },
  {
    slug: 'performance', group: 'governance',
    title: { bn: 'বার্ষিক কর্মসম্পাদন চুক্তি (এপিএ)', en: 'Annual performance agreement (APA)' },
    intro: { bn: 'এনবিআর ও মাঠ অফিসের কর্মসম্পাদন চুক্তি, নির্দেশিকা ও মূল্যায়ন।', en: 'Performance agreements of NBR and field offices, guidelines and evaluations.' },
    links: [
      { label: { bn: 'বার্ষিক কর্মসম্পাদন চুক্তি', en: 'Annual performance agreement' }, url: nbr('information-library/apa') },
      { label: { bn: 'এপিএ (মাঠ অফিস)', en: 'APA (field offices)' }, url: nbr('information-library/apafieldoffice') },
      { label: { bn: 'এপিএ নির্দেশিকা ও টিম', en: 'APA guidelines and team' }, url: nbr('information-library/apagcat') },
      { label: { bn: 'পর্যবেক্ষণ ও মূল্যায়ন প্রতিবেদন', en: 'Observation and evaluation reports' }, url: nbr('information-library/apaoer') },
      { label: { bn: 'বার্ষিক ক্রয় পরিকল্পনা', en: 'Annual procurement plan' }, url: nbr('information-library/appbd') },
    ],
    oldUrls: [nbr('information-library/apa'), nbr('information-library/apafieldoffice'), nbr('information-library/apagcat'), nbr('information-library/apaoer'), nbr('information-library/appbd')],
  },
  {
    slug: 'budget', group: 'programmes',
    title: { bn: 'বাজেট', en: 'Budget' },
    intro: { bn: 'বাজেট সংক্রান্ত এসআরও, অর্থ আইন ও ট্যারিফ শিডিউল।', en: 'Budget SROs, finance acts and the tariff schedule.' },
    links: [
      { label: { bn: 'বাজেট নথি (সরকারি পাতা)', en: 'Budget documents (official page)' }, url: nbr('budget/budget') },
      { label: { bn: 'ট্যারিফ শিডিউল', en: 'Tariff schedule' }, url: 'https://nbr.gov.bd/taxtype/tariff-schedule/eng' },
    ],
    oldUrls: [nbr('budget/budget'), 'https://nbr.gov.bd/taxtype/tariff-schedule/eng'],
  },
  {
    slug: 'projects', group: 'programmes',
    title: { bn: 'প্রকল্প', en: 'Projects' },
    intro: { bn: 'এনবিআরের সংস্কার ও আধুনিকায়ন প্রকল্প।', en: 'NBR reform and modernisation projects.' },
    links: [
      { label: { bn: 'সিএমআইডি (অ্যাকসেস প্রোগ্রাম)', en: 'CMID (ACCESS Program)' }, url: nbr('project/cmid') },
      { label: { bn: 'বিএমএপি', en: 'BMAP' }, url: nbr('project/bmap') },
      { label: { bn: 'ন্যাশনাল সিঙ্গেল উইন্ডো (এনএসডব্লিউ)', en: 'National Single Window (NSW)' }, url: nbr('project/new-nsw') },
      { label: { bn: 'ভ্যাট অনলাইন প্রকল্প (ভিওপি)', en: 'VAT Online Project (VOP)' }, url: nbr('project/vat') },
    ],
    oldUrls: [nbr('project/cmid'), nbr('project/bmap'), nbr('project/new-nsw'), nbr('project/vat')],
  },
  {
    slug: 'efdms', group: 'programmes',
    title: { bn: 'ইএফডি/এসডিসি (ইলেকট্রনিক ফিসক্যাল ডিভাইস)', en: 'EFD/SDC (electronic fiscal devices)' },
    intro: { bn: 'ইএফডি বা এসডিসি ব্যবহারকারী প্রতিষ্ঠানের তালিকা।', en: 'Lists of organisations using EFD or SDC devices.' },
    links: [
      { label: { bn: 'প্রতিষ্ঠানের তালিকা (সরকারি পাতা)', en: 'List of organisations (official page)' }, url: 'https://nbr.gov.bd//frontend_controllers/efd_controller/index/eng', note: { bn: 'সতর্কতা: পাতাটি প্রায় ৪.৩ এমবি, একটি টেবিলে ৭,৫০০+ সারি। ধীর সংযোগে খুলতে দেরি হবে।', en: 'Warning: the page is about 4.3 MB with 7,500+ rows in one table. It is slow on weak connections.' } },
      { label: { bn: 'এনবিআর তালিকাভুক্ত সফটওয়্যার প্রতিষ্ঠান', en: 'NBR-enlisted software firms' }, url: 'https://nbr.gov.bd/nbr-enlisted/eng' },
      { label: { bn: 'জেনেক্স ডিভাইসের তালিকা (পিডিএফ)', en: 'Genex device list (PDF)' }, url: 'https://nbr.gov.bd/uploads/publications/BIN_Holder_List.pdf' },
    ],
    oldUrls: ['https://nbr.gov.bd//frontend_controllers/efd_controller/index/eng', 'https://nbr.gov.bd/uploads/publications/BIN_Holder_List.pdf', 'https://nbr.gov.bd/nbr-enlisted/eng'],
  },
  {
    slug: 'innovation-ict', group: 'programmes',
    title: { bn: 'উদ্ভাবন ও আইসিটি', en: 'Innovation and ICT' },
    intro: { bn: 'উদ্ভাবন কর্মপরিকল্পনা, টিম, সেবা সহজিকরণ এবং আইসিটি নীতি ও প্রতিবেদন।', en: 'Innovation workplan, team, service simplification, ICT policy and reports.' },
    links: [
      { label: { bn: 'উদ্ভাবন কর্মপরিকল্পনা ও অগ্রগতি', en: 'Innovation workplan and progress' }, url: nbr('information-library/iwpr') },
      { label: { bn: 'ইনোভেশন টিম', en: 'Innovation team' }, url: nbr('information-library/itbd') },
      { label: { bn: 'উদ্ভাবনী কার্যক্রম', en: 'Innovative activities' }, url: nbr('information-library/iabd') },
      { label: { bn: 'সেবা প্রক্রিয়া সহজিকরণ', en: 'Service process simplification' }, url: nbr('information-library/spsbd') },
      { label: { bn: 'আইসিটি নীতি, কর্মপরিকল্পনা ও কমিটি', en: 'ICT policy, workplan and committee' }, url: nbr('information-library/ictpwc') },
      { label: { bn: 'আইসিটি প্রতিবেদন/কার্যবিবরণী', en: 'ICT reports/minutes' }, url: nbr('information-library/ictrm') },
      { label: { bn: 'গুরুত্বপূর্ণ ওয়েব লিংক', en: 'Important web links' }, url: nbr('information-library/ictiwl') },
      { label: { bn: 'এনবিআর তালিকাভুক্ত সফটওয়্যার প্রতিষ্ঠান', en: 'NBR-enlisted software firms' }, url: 'http://nbr.gov.bd/nbr-enlisted/eng' },
      { label: { bn: 'এনবিআর অনুমোদিত সফটওয়্যার ব্যবহারকারী', en: 'NBR-approved software users' }, url: nbr('nasu-link') },
    ],
    oldUrls: [nbr('information-library/iwpr'), nbr('information-library/itbd'), nbr('information-library/iabd'), nbr('information-library/spsbd'), nbr('information-library/ictlrpg'), nbr('information-library/ictpwc'), nbr('information-library/ictrm'), nbr('information-library/ictiwl'), 'http://nbr.gov.bd/nbr-enlisted/eng', nbr('nasu-link')],
  },
  {
    slug: 'staff-orders', group: 'staff',
    title: { bn: 'কর্মী প্রশাসন: বদলি, ছুটি ও এনওসি', en: 'Staff administration: transfers, leave and NOCs' },
    intro: { bn: 'এগুলো মূলত এনবিআরের কর্মকর্তা-কর্মচারীদের আদেশ। পুরোনো সাইটে এগুলো সাধারণ নাগরিকের সেবার সঙ্গে একই তালিকায় ছিল; এখানে আলাদা রাখা হলো।', en: 'These are mainly orders for NBR staff. The old site listed them alongside public services; here they are kept separate.' },
    links: [
      { label: { bn: 'বদলি ও পদায়ন', en: 'Transfer and posting' }, url: 'https://nbr.gov.bd/nbr_transferposting/eng' },
      { label: { bn: 'অবসর-উত্তর ছুটি (পিআরএল)', en: 'Post-retirement leave (PRL)' }, url: nbr('information-library/prlbd'), note: { bn: '৪৭ পৃষ্ঠার আর্কাইভ (প্রায় ৯২১–৯৪০টি রেকর্ড)।', en: 'Archive of 47 pages (about 921–940 records).' } },
      { label: { bn: 'পাসপোর্ট এনওসি', en: 'Passport NOC' }, url: nbr('information-library/passport') },
      { label: { bn: 'বহির্বাংলাদেশ ছুটি', en: 'Ex-Bangladesh leave' }, url: nbr('information-library/exbangladeshleave') },
      { label: { bn: 'শ্রান্তি ও বিনোদন ছুটি', en: 'Rest and recreation leave' }, url: nbr('information-library/rrlbd') },
      { label: { bn: 'যোগদানপত্র', en: 'Joining letters' }, url: nbr('information-library/JLBD') },
      { label: { bn: 'অব্যাহতি আদেশ', en: 'Discharge office orders' }, url: nbr('information-library/DOO') },
      { label: { bn: 'ওয়েবমেইল (কর্মীদের জন্য)', en: 'Webmail (staff)' }, url: 'https://mail.nbr.gov.bd/' },
    ],
    oldUrls: ['https://nbr.gov.bd/nbr_transferposting/eng', nbr('information-library/prlbd'), nbr('information-library/passport'), nbr('information-library/exbangladeshleave'), nbr('information-library/rrlbd'), nbr('information-library/JLBD'), nbr('information-library/DOO'), 'https://mail.nbr.gov.bd/', nbr('old-webmail'), nbr('information-library/TransferPostingTax'), nbr('information-library/TransferPostingVat'), nbr('information-library/TransferPostingBoard'), nbr('information-library/TransferPostingIct'), nbr('information-library/TransferPostingCic'), nbr('information-library/TransferPostingStatistics'), nbr('information-library/TransferPostingOther')],
  },
];

export const infoPage = (slug?: string) => INFO_PAGES.find((p) => p.slug === slug);
