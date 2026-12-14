import type { B } from '../lib/i18n';

/** One entry per screen of the original site that is rendered from captured content. */
export type ScreenDef = {
  /** Number in the screen audit; also the data file name (screens/s{id}.json). */
  id: string;
  path: string;
  group: GroupId;
  title: B;
  /** Path on nbr.gov.bd the content was captured from. */
  source: string;
  intro?: B;
  /** Full-width layout for directories with many columns. */
  wide?: boolean;
  /** Reached from a parent page, so not listed in the section menus. */
  child?: boolean;
  art?: string;
};

export type GroupId =
  | 'about' | 'contact' | 'media' | 'help' | 'laws' | 'budget' | 'publications' | 'records'
  | 'staff' | 'citizen' | 'innovation' | 'rti' | 'projects' | 'online';

export const GROUPS: { id: GroupId; title: B; art: string; intro: B }[] = [
  { id: 'about', art: 'about', title: { bn: 'প্রতিষ্ঠান', en: 'Organisation' }, intro: { bn: 'কাঠামো, কর্মকর্তা ও বোর্ডের পরিচিতি', en: 'Structure, officers and the Board' } },
  { id: 'online', art: 'portals', title: { bn: 'অনলাইন সেবা', en: 'Online services' }, intro: { bn: 'অনুবিভাগভিত্তিক সব ই-সেবা', en: 'Every e-service, by wing' } },
  { id: 'help', art: 'help', title: { bn: 'সাহায্য ও নির্দেশিকা', en: 'Help and guidance' }, intro: { bn: 'প্রশ্নোত্তর, নির্দেশিকা ও বিরোধ নিষ্পত্তি', en: 'Questions, guides and dispute resolution' } },
  { id: 'budget', art: 'docs', title: { bn: 'বাজেট ও ট্যারিফ', en: 'Budget and tariff' }, intro: { bn: 'বাজেটের নথি ও ট্যারিফ তফসিল', en: 'Budget papers and the tariff schedule' } },
  { id: 'laws', art: 'act', title: { bn: 'নীতি ও চুক্তি', en: 'Policy and agreements' }, intro: { bn: 'নীতি আদেশ ও দ্বৈত করারোপণ চুক্তি', en: 'Policy orders and tax agreements' } },
  { id: 'publications', art: 'paripatra', title: { bn: 'প্রকাশনা', en: 'Publications' }, intro: { bn: 'অনুবিভাগভিত্তিক প্রকাশনা ও জরিপ প্রতিবেদন', en: 'Publications by wing and survey reports' } },
  { id: 'records', art: 'services', title: { bn: 'তালিকা ও রেকর্ড', en: 'Lists and records' }, intro: { bn: 'ব্যবসা, সফটওয়্যার ও নোটিশের তালিকা', en: 'Business, software and notice lists' } },
  { id: 'staff', art: 'careers', title: { bn: 'কর্মকর্তা-কর্মচারী', en: 'Staff orders' }, intro: { bn: 'বদলি, ছুটি, পাসপোর্ট ও যোগদান আদেশ', en: 'Transfers, leave, passport and joining orders' } },
  { id: 'citizen', art: 'charter', title: { bn: 'নাগরিক সেবা ও অভিযোগ', en: 'Citizen charter and grievances' }, intro: { bn: 'সিটিজেন চার্টার ও অভিযোগ প্রতিকার', en: 'Service charters and grievance redress' } },
  { id: 'innovation', art: 'mandate', title: { bn: 'উদ্ভাবন, শুদ্ধাচার ও কর্মসম্পাদন', en: 'Innovation, integrity and performance' }, intro: { bn: 'পরিকল্পনা, প্রতিবেদন ও চুক্তি', en: 'Plans, reports and agreements' } },
  { id: 'rti', art: 'rti', title: { bn: 'তথ্য অধিকার', en: 'Right to information' }, intro: { bn: 'দায়িত্বপ্রাপ্ত কর্মকর্তা, আবেদন ও বিধি', en: 'Officers, requests and rules' } },
  { id: 'projects', art: 'structure', title: { bn: 'প্রকল্প', en: 'Projects' }, intro: { bn: 'চলমান উন্নয়ন প্রকল্প', en: 'Development projects' } },
  { id: 'media', art: 'media', title: { bn: 'ছবি, ভিডিও ও অনুষ্ঠান', en: 'Photos, videos and events' }, intro: { bn: 'অ্যালবাম, ভিডিও ও প্রশিক্ষণ অনুষ্ঠান', en: 'Albums, videos and training events' } },
  { id: 'contact', art: 'contact', title: { bn: 'যোগাযোগ ও লিংক', en: 'Contacts and links' }, intro: { bn: 'মাঠ কার্যালয়ের ওয়েবসাইট ও বিমানবন্দর কাস্টমস', en: 'Field office sites and airport customs' } },
];

type Opt = Partial<Pick<ScreenDef, 'intro' | 'wide' | 'child' | 'art'>>;
const s = (id: string, group: GroupId, path: string, bn: string, en: string, source: string, o: Opt = {}): ScreenDef =>
  ({ id, group, path, title: { bn, en }, source, ...o });

export const SCREENS: ScreenDef[] = [
  /* Organisation */
  s('010', 'about', 'about/vision-mission', 'রূপকল্প ও অভিলক্ষ্য', 'Vision and mission', '/about-us/vision-mission/eng', { art: 'mandate' }),
  s('016', 'about', 'about/chairman-message', 'চেয়ারম্যানের বাণী', 'Chairman’s message', '/about-us/chairman-message/eng', { art: 'leadership' }),
  s('014', 'about', 'about/chairman-profile', 'চেয়ারম্যানের পরিচিতি', 'Chairman’s profile', '/about-us/chairman-profile/eng', { art: 'leadership' }),
  s('015', 'about', 'about/minister-message', 'মাননীয় অর্থমন্ত্রীর বাণী', 'Finance Minister’s message', '/about-us/finance-minister-message/eng', { art: 'leadership' }),
  s('013', 'about', 'about/minister-profile', 'মাননীয় অর্থমন্ত্রীর পরিচিতি', 'Finance Minister’s profile', '/about-us/finance-minister-profile/eng', { art: 'leadership' }),
  s('012', 'about', 'about/organogram', 'সাংগঠনিক কাঠামো', 'Organogram', '/about-us/organogram/eng', { art: 'structure' }),
  s('017', 'about', 'about/officers', 'এনবিআরের কর্মকর্তাবৃন্দ', 'NBR officers', '/about-us/nbr-officers-list/eng', { wide: true, art: 'structure', intro: { bn: 'নাম, পদবি, দাপ্তরিক ফোন, ইন্টারকম ও কক্ষ নম্বর।', en: 'Name, designation, office phone, intercom and room.' } }),
  s('011', 'about', 'about/work-distribution', 'কর্মবণ্টন', 'Work distribution', '/about-us/work-distribution/eng', { art: 'structure' }),
  s('018', 'about', 'about/honour-board', 'অনার বোর্ড', 'Honour board', '/about-us/honor-board/eng', { art: 'leadership', intro: { bn: '১৯৭২ সাল থেকে বোর্ডের চেয়ারম্যানগণ।', en: 'Chairmen of the Board since 1972.' } }),
  s('005', 'about', 'about/business-organisations', 'ব্যবসায়ী সংগঠন', 'Business organisations', '/business-org/eng', { art: 'services' }),
  s('006', 'about', 'about/old-webmail', 'পুরোনো ওয়েবমেইল', 'Old web mail', '/old-webmail/eng', { art: 'help' }),
  s('007', 'about', 'about/privacy-policy', 'গোপনীয়তা নীতি', 'Privacy policy', '/privacy-policy/eng', { art: 'docs', intro: { bn: 'nbr.gov.bd-এর প্রকাশিত নীতি, হুবহু।', en: 'The policy as published on nbr.gov.bd.' } }),
  s('008', 'about', 'about/terms-of-use', 'ব্যবহারের শর্তাবলী', 'Terms of use', '/terms-of-use/eng', { art: 'docs', intro: { bn: 'nbr.gov.bd-এর প্রকাশিত শর্ত, হুবহু।', en: 'The terms as published on nbr.gov.bd.' } }),

  /* Online services */
  s('004', 'online', 'portals/all', 'সব ই-সেবা', 'All e-services', '/all-eservices/eng', { wide: true }),
  s('003', 'online', 'sitemap/a-z', 'ক থেকে জেড সূচি', 'A–Z index', '/az-index/eng', { wide: true, art: 'docs', intro: { bn: 'সরকারি সাইটে সূচিটি শুধু ইংরেজিতে আছে।', en: 'The official index is available in English only.' } }),
  s('167', 'online', 'portals/nbr-services', 'এনবিআর সেবা', 'NBR services', '/eservices/1/eng'),
  s('168', 'online', 'portals/vat-services', 'ভ্যাট সেবা', 'VAT services', '/eservices/2/eng', { art: 'vat' }),
  s('169', 'online', 'portals/customs-services', 'কাস্টমস সেবা', 'Customs services', '/eservices/3/eng', { art: 'customs' }),
  s('170', 'online', 'portals/income-tax-services', 'আয়কর সেবা', 'Income tax services', '/eservices/4/eng', { art: 'income-tax' }),

  /* Help and guidance */
  s('030', 'help', 'help/faq', 'সচরাচর জিজ্ঞাসা', 'Frequently asked questions', '/all-faq/eng', { intro: { bn: 'আয়কর, কাস্টমস ও ভ্যাটের প্রশ্নোত্তর এক জায়গায় খুঁজুন।', en: 'Search income tax, customs and VAT questions in one place.' } }),
  s('033', 'help', 'help/faq/income-tax', 'আয়কর প্রশ্নোত্তর', 'Income tax questions', '/faq/income-tax-faq/eng', { art: 'income-tax' }),
  s('031', 'help', 'help/faq/vat', 'ভ্যাট প্রশ্নোত্তর', 'VAT questions', '/faq/vat-faq/eng', { art: 'vat' }),
  s('032', 'help', 'help/faq/customs', 'কাস্টমস প্রশ্নোত্তর', 'Customs questions', '/faq/customs-faq/eng', { art: 'customs' }),
  s('039', 'help', 'help/vat-guides', 'ভ্যাট পরিপালন নির্দেশিকা', 'VAT compliance guides', '/taxtypes/vat-compliance-guides/eng', { art: 'vat' }),
  s('040', 'help', 'help/vat-guides/registration-procedures', 'নিবন্ধন ও তালিকাভুক্তি পদ্ধতি', 'Registration and enlistment procedures', '/taxtypes/vat-compliance-guides/details/1/eng', { child: true, art: 'vat' }),
  s('041', 'help', 'help/vat-guides/online-vat-features', 'অনলাইন ভ্যাটের বৈশিষ্ট্য', 'Basic features of online VAT', '/taxtypes/vat-compliance-guides/details/4/eng', { child: true, art: 'vat' }),
  s('042', 'help', 'help/vat-guides/online-vat-benefits', 'অনলাইন ভ্যাটের সুবিধা', 'Benefits of online VAT', '/taxtypes/vat-compliance-guides/details/5/eng', { child: true, art: 'vat' }),
  s('043', 'help', 'help/vat-guides/registration', 'ভ্যাট নিবন্ধন ও তালিকাভুক্তি', 'VAT registration and enlistment', '/taxtypes/vat-compliance-guides/details/6/eng', { child: true, art: 'vat' }),
  s('044', 'help', 'help/vat-guides/responsibilities', 'করদাতার দশটি দায়িত্ব', 'Ten taxpayer responsibilities', '/taxtypes/vat-compliance-guides/details/8/eng', { child: true, art: 'vat' }),
  s('038', 'help', 'help/vat-strategy', 'ভ্যাট কৌশলপত্র', 'VAT strategic statement', '/taxtypes/vat-stratigic-statment/eng', { art: 'vat' }),
  s('049', 'help', 'help/income-tax-circulars', 'আয়কর পরিপত্র', 'Income tax circulars', '/taxtypes/income-tax/income-tax-paripatra/eng', { art: 'paripatra' }),
  s('050', 'help', 'help/dispute-resolution', 'বিকল্প বিরোধ নিষ্পত্তি (এডিআর)', 'Alternative dispute resolution', '/information-library/adr-content/eng'),
  s('045', 'help', 'help/appeals/vat', 'ভ্যাট আপিল', 'VAT appeal', '/taxtypes/vat-appeal/eng', { art: 'vat' }),
  s('046', 'help', 'help/appeals/customs', 'কাস্টমস আপিল', 'Customs appeal', '/taxtypes/customs-appeal/eng', { art: 'customs' }),
  s('047', 'help', 'help/appeals/income-tax', 'আয়কর আপিল', 'Income tax appeal', '/taxtypes/income-tax-appeal/eng', { art: 'income-tax' }),
  s('048', 'help', 'help/surcharge', 'সারচার্জ', 'Surcharge', '/taxtypes/surcharge/eng', { art: 'income-tax' }),

  /* Budget and tariff */
  s('082', 'budget', 'budget', 'অর্থবছরভিত্তিক বাজেট', 'Budget by financial year', '/budget/budget/eng'),
  s('083', 'budget', 'budget/at-a-glance', 'এক নজরে বাজেট', 'Budget at a glance', '/budget/budget-at-a-glance/eng'),
  s('085', 'budget', 'budget/tariff-schedule', 'ট্যারিফ তফসিল', 'Tariff schedule', '/budget/tariff-schedule/eng', { art: 'customs', intro: { bn: 'সেকশন ও অধ্যায় অনুযায়ী ট্যারিফ পিডিএফ।', en: 'Tariff PDFs by section and chapter.' } }),
  s('084', 'budget', 'taxes/tariff-schedule', 'ট্যারিফ তফসিল (করের ধরন)', 'Tariff schedule (tax types)', '/taxtype/tariff-schedule/eng', { child: true, art: 'customs' }),

  /* Policy and agreements */
  s('080', 'laws', 'laws/policy', 'নীতি', 'Policy', '/regulations/policy/eng'),
  s('081', 'laws', 'laws/tax-agreements', 'দ্বৈত করারোপণ পরিহার চুক্তি', 'Double taxation agreements', '/information-library/double-taxation-avoidance-agreement/eng', { art: 'income-tax' }),
  s('061', 'laws', 'laws/administrative-acts', 'প্রশাসনিক আইন', 'Administrative Acts', '/regulations/acts/administrative-acts/eng'),

  /* Publications */
  s('091', 'publications', 'publications/all', 'সব প্রকাশনা', 'All publications', '/publications/all-publication/eng'),
  s('086', 'publications', 'publications/vat', 'ভ্যাট প্রকাশনা', 'VAT publications', '/publications/vat/eng', { art: 'vat' }),
  s('087', 'publications', 'publications/income-tax', 'আয়কর প্রকাশনা', 'Income tax publications', '/publications/income-tax/eng', { art: 'income-tax' }),
  s('088', 'publications', 'publications/customs', 'কাস্টমস প্রকাশনা', 'Customs publications', '/publications/customs/eng', { art: 'customs' }),
  s('089', 'publications', 'publications/general', 'সাধারণ প্রকাশনা', 'General publications', '/publications/general/eng'),
  s('090', 'publications', 'publications/research', 'গবেষণা ও পরিসংখ্যান', 'Research and statistics', '/publications/research-statistics/eng'),
  s('092', 'publications', 'publications/survey-reports', 'জরিপ প্রতিবেদন', 'Survey reports', '/information-library/survey-reports/eng'),

  /* Lists and records */
  s('001', 'records', 'records/announcements', 'প্রথম পাতার ঘোষণা ও ফাইল', 'Home page announcements and files', '/', { art: 'notices' }),
  s('099', 'records', 'records/efd-businesses', 'ইএফডি/এসডিসি ব্যবহারকারী প্রতিষ্ঠান', 'Businesses using EFD/SDC devices', '//frontend_controllers/efd_controller/index/eng', { wide: true, art: 'vat', intro: { bn: 'নাম, ঠিকানা, ধরন বা এলাকা দিয়ে খুঁজুন।', en: 'Search by name, address, category or area.' } }),
  s('101', 'records', 'records/software-users', 'অনুমোদিত সফটওয়্যার ব্যবহারকারী প্রতিষ্ঠান', 'Approved software users', '/nasu-link/eng', { wide: true, intro: { bn: '৫ কোটি বা তার বেশি টার্নওভারের প্রতিষ্ঠান, কমিশনারেট অনুযায়ী।', en: 'Businesses with turnover of BDT 5 crore or more, by commissionerate.' } }),
  s('100', 'records', 'records/software-firms', 'তালিকাভুক্ত সফটওয়্যার প্রতিষ্ঠান', 'Enlisted software firms', '/nbr-enlisted/eng', { wide: true }),
  s('098', 'records', 'records/procurement-plans', 'বার্ষিক ক্রয় পরিকল্পনা', 'Annual procurement plans', '/information-library/appbd/eng', { art: 'notices' }),
  s('171', 'records', 'records/vat-public-notices', 'ভ্যাট গণবিজ্ঞপ্তি', 'VAT public notices', '/information-library/publicnotice-details/vat/eng', { art: 'notices' }),

  /* Staff orders */
  s('108', 'staff', 'staff/transfers', 'বদলি ও পদায়ন', 'Transfer and posting', '/nbr_transferposting/eng'),
  s('109', 'staff', 'staff/transfers/customs-vat', 'বদলি: কাস্টমস ও ভ্যাট', 'Transfers: Customs and VAT', '/information-library/TransferPostingVat/eng', { child: true, art: 'customs' }),
  s('110', 'staff', 'staff/transfers/income-tax', 'বদলি: আয়কর', 'Transfers: Income tax', '/information-library/TransferPostingTax/eng', { child: true, art: 'income-tax' }),
  s('111', 'staff', 'staff/transfers/board', 'বদলি: বোর্ড', 'Transfers: Board', '/information-library/TransferPostingBoard/eng', { child: true }),
  s('112', 'staff', 'staff/transfers/ict', 'বদলি: আইসিটি', 'Transfers: ICT', '/information-library/TransferPostingIct/eng', { child: true }),
  s('113', 'staff', 'staff/transfers/cic', 'বদলি: সিআইসি', 'Transfers: CIC', '/information-library/TransferPostingCic/eng', { child: true }),
  s('114', 'staff', 'staff/transfers/statistics', 'বদলি: পরিসংখ্যান', 'Transfers: Statistics', '/information-library/TransferPostingStatistics/eng', { child: true }),
  s('115', 'staff', 'staff/transfers/other', 'বদলি: অন্যান্য দপ্তর', 'Transfers: Other offices', '/information-library/TransferPostingOther/eng', { child: true }),
  s('102', 'staff', 'staff/post-retirement-leave', 'অবসরোত্তর ছুটি (পিআরএল)', 'Post-retirement leave', '/information-library/prlbd/eng'),
  s('103', 'staff', 'staff/passport', 'পাসপোর্ট', 'Passport', '/information-library/passport/eng'),
  s('104', 'staff', 'staff/ex-bangladesh-leave', 'বহিঃবাংলাদেশ ছুটি', 'Ex-Bangladesh leave', '/information-library/exbangladeshleave/eng'),
  s('105', 'staff', 'staff/rest-and-recreation-leave', 'শ্রান্তি ও বিনোদন ছুটি', 'Rest and recreation leave', '/information-library/rrlbd/eng'),
  s('106', 'staff', 'staff/joining-letters', 'যোগদান পত্র', 'Joining letters', '/information-library/JLBD/eng'),
  s('107', 'staff', 'staff/discharge-orders', 'অবমুক্তি আদেশ', 'Discharge orders', '/information-library/DOO/eng'),

  /* Citizen charter and grievances */
  s('116', 'citizen', 'citizen/charter', 'এনবিআরের সিটিজেন চার্টার', 'NBR citizen charter', '/information-library/cconbr/eng'),
  s('117', 'citizen', 'citizen/departmental-charters', 'দপ্তরভিত্তিক সিটিজেন চার্টার', 'Departmental charters', '/information-library/citizen-charters/1/eng'),
  s('118', 'citizen', 'citizen/charter-evaluation', 'চার্টার মূল্যায়ন', 'Charter evaluation', '/information-library/qame/eng'),
  s('119', 'citizen', 'citizen/monitoring-committee', 'চার্টার পরিবীক্ষণ কমিটি', 'Charter monitoring committee', '/information-library/fpomc/eng'),
  s('120', 'citizen', 'citizen/grievance-officers', 'অনিক ও আপিল কর্মকর্তা', 'Grievance and appeals officers', '/information-library/gaobd/eng'),
  s('121', 'citizen', 'citizen/grievance-monitoring', 'অভিযোগ পরিবীক্ষণ ও মূল্যায়ন', 'Grievance monitoring', '/information-library/mqamebd/eng'),
  s('122', 'citizen', 'citizen/grievance-rules', 'অভিযোগ প্রতিকার বিধি', 'Grievance rules', '/information-library/lrpcgbd/eng'),
  s('123', 'citizen', 'citizen/focal-points', 'ফোকাল পয়েন্ট', 'Focal points', '/information-library/fpbd/eng'),

  /* Innovation, integrity, performance, ICT */
  s('124', 'innovation', 'innovation/plans', 'উদ্ভাবন কর্মপরিকল্পনা ও অগ্রগতি', 'Innovation plans and progress', '/information-library/iwpr/eng'),
  s('125', 'innovation', 'innovation/team', 'ইনোভেশন টিম', 'Innovation team', '/information-library/itbd/eng'),
  s('126', 'innovation', 'innovation/activities', 'উদ্ভাবনী কার্যক্রম', 'Innovation activities', '/information-library/iabd/eng'),
  s('127', 'innovation', 'innovation/service-simplification', 'সেবা সহজীকরণ', 'Service simplification', '/information-library/spsbd/eng'),
  s('128', 'innovation', 'innovation/integrity-strategy', 'জাতীয় শুদ্ধাচার কৌশল', 'National integrity strategy', '/information-library/nisbd/eng'),
  s('129', 'innovation', 'innovation/integrity-focal-points', 'শুদ্ধাচার ফোকাল পয়েন্ট', 'Integrity focal points', '/information-library/nisfpoao/eng'),
  s('130', 'innovation', 'innovation/integrity-monitoring', 'শুদ্ধাচার পরিবীক্ষণ প্রতিবেদন', 'Integrity monitoring', '/information-library/nisqsamer/eng'),
  s('131', 'innovation', 'innovation/integrity-guidelines', 'শুদ্ধাচার নির্দেশিকা', 'Integrity guidelines', '/information-library/nislrpcdn/eng'),
  s('133', 'innovation', 'innovation/apa', 'বার্ষিক কর্মসম্পাদন চুক্তি (এপিএ)', 'Annual performance agreements', '/information-library/apa/eng'),
  s('132', 'innovation', 'innovation/apa-field-offices', 'মাঠ কার্যালয়ের এপিএ', 'Field office performance agreements', '/information-library/apafieldoffice/eng'),
  s('172', 'innovation', 'innovation/apa-field-offices/vat', 'মাঠ কার্যালয়ের এপিএ: ভ্যাট', 'Field office agreements: VAT', '/information-library/apafieldoffice-details/vat/eng', { child: true, art: 'vat' }),
  s('134', 'innovation', 'innovation/apa-team', 'এপিএ টিম ও নির্দেশিকা', 'Performance team and guidance', '/information-library/apagcat/eng'),
  s('135', 'innovation', 'innovation/apa-evaluation', 'এপিএ মূল্যায়ন', 'Performance evaluation', '/information-library/apaoer/eng'),
  s('136', 'innovation', 'innovation/ict-policy', 'আইসিটি আইন, বিধি ও নীতি', 'ICT rules and policy', '/information-library/ictlrpg/eng'),
  s('137', 'innovation', 'innovation/ict-planning', 'আইসিটি পরিকল্পনা ও কমিটি', 'ICT planning and committee', '/information-library/ictpwc/eng'),
  s('138', 'innovation', 'innovation/ict-reports', 'আইসিটি প্রতিবেদন ও কার্যবিবরণী', 'ICT reports and minutes', '/information-library/ictrm/eng'),
  s('139', 'innovation', 'innovation/ict-links', 'আইসিটি লিংক', 'ICT links', '/information-library/ictiwl/eng'),

  /* Right to information */
  s('140', 'rti', 'rti/officers', 'দায়িত্বপ্রাপ্ত ও আপিল কর্মকর্তা', 'Responsible and appellate officers', '/information-library/oicaa/eng'),
  s('141', 'rti', 'rti/requests', 'আবেদন, আপিল ও অভিযোগ', 'Requests, appeals and complaints', '/information-library/aaabd/eng'),
  s('142', 'rti', 'rti/proactive-disclosure', 'স্বপ্রণোদিত তথ্য প্রকাশ', 'Proactive disclosure', '/information-library/smibd/eng'),
  s('143', 'rti', 'rti/rules', 'তথ্য অধিকার আইন ও বিধি', 'Disclosure rules', '/information-library/lrpcgn/eng'),
  s('144', 'rti', 'rti/secondary', 'আরটিআই: দ্বিতীয় সূচি', 'Secondary RTI index', '/see-more-grs1/eng'),
  s('145', 'rti', 'rti/secondary/officers', 'আরটিআই: কর্মকর্তা', 'Secondary RTI: officers', '/grs1_details/1/eng', { child: true }),
  s('146', 'rti', 'rti/secondary/forms', 'আরটিআই: ফরম', 'Secondary RTI: forms', '/grs1_details/2/eng', { child: true }),
  s('147', 'rti', 'rti/secondary/disclosure', 'আরটিআই: তথ্য প্রকাশ', 'Secondary RTI: disclosure', '/grs1_details/3/eng', { child: true }),
  s('148', 'rti', 'rti/secondary/rules', 'আরটিআই: বিধি', 'Secondary RTI: rules', '/grs1_details/4/eng', { child: true }),

  /* Projects */
  s('149', 'projects', 'projects/cmid', 'সিএমআইডি (অ্যাকসেস কর্মসূচি)', 'CMID (ACCESS programme)', '/project/cmid/eng', { art: 'customs' }),
  s('150', 'projects', 'projects/bmap', 'বন্ড ব্যবস্থাপনা অটোমেশন (বিএমএপি)', 'Bond Management Automation (BMAP)', '/project/bmap/eng'),
  s('151', 'projects', 'projects/nsw', 'ন্যাশনাল সিঙ্গেল উইন্ডো', 'National Single Window', '/project/new-nsw/eng', { art: 'customs' }),
  s('152', 'projects', 'projects/vat-online', 'ভ্যাট অনলাইন প্রকল্প', 'VAT Online Project', '/project/vat/eng', { art: 'vat' }),
  s('155', 'projects', 'projects/brcp-baseline', 'বিআরসিপি-১ বেসলাইন প্রতিবেদন', 'BRCP-1 baseline report', '/project/project-overview/2/eng', { child: true }),
  s('154', 'projects', 'projects/bmap/overview', 'বিএমএপি: সারসংক্ষেপ', 'BMAP: overview', '/project/bmap/project-overview/3/eng', { child: true }),
  s('156', 'projects', 'projects/nsw/overview', 'ন্যাশনাল সিঙ্গেল উইন্ডো: সারসংক্ষেপ', 'National Single Window: overview', '/project/project-overview/1/eng', { child: true, art: 'customs' }),
  s('153', 'projects', 'projects/cmid/overview', 'সিএমআইডি: সারসংক্ষেপ', 'CMID: overview', '/project/cmid/project-overview/14/eng', { child: true, art: 'customs' }),
  s('158', 'projects', 'projects/cmid/team', 'সিএমআইডি: বাস্তবায়ন দল', 'CMID: project team', '/project/cmid/project-piu/14/eng', { child: true }),
  s('159', 'projects', 'projects/cmid/grievances', 'সিএমআইডি: অভিযোগ ব্যবস্থাপনা', 'CMID: grievance management', '/project/cmid/project-grm/14/eng', { child: true }),
  s('160', 'projects', 'projects/cmid/proposal', 'সিএমআইডি: উন্নয়ন প্রকল্প প্রস্তাব', 'CMID: development proposal', '/project/cmid/project-dpp/14/eng', { child: true }),
  s('161', 'projects', 'projects/cmid/procurement', 'সিএমআইডি: ক্রয়', 'CMID: procurement', '/project/cmid/project-procurement/14/eng', { child: true }),
  s('162', 'projects', 'projects/cmid/documents', 'সিএমআইডি: নথি', 'CMID: documents', '/project/cmid/project-documents/14/eng', { child: true }),
  s('163', 'projects', 'projects/cmid/news', 'সিএমআইডি: সংবাদ', 'CMID: news and media', '/project/cmid/project-newsmedia/14/eng', { child: true }),
  s('157', 'projects', 'projects/vat-online/overview', 'ভ্যাট অনলাইন: সারসংক্ষেপ', 'VAT Online: overview', '/project/vat/project-overview/1/eng', { child: true, art: 'vat' }),
  s('164', 'projects', 'projects/vat-online/procurement', 'ভ্যাট অনলাইন: ক্রয়', 'VAT Online: procurement', '/project/vat/project-procurement/1/eng', { child: true, art: 'vat' }),
  s('165', 'projects', 'projects/vat-online/documents', 'ভ্যাট অনলাইন: নথি', 'VAT Online: documents', '/project/vat/project-documents/1/eng', { child: true, art: 'vat' }),
  s('166', 'projects', 'projects/vat-online/news', 'ভ্যাট অনলাইন: সংবাদ', 'VAT Online: news and media', '/project/vat/project-newsmedia/1/eng', { child: true, art: 'vat' }),

  /* Photos, videos, events */
  s('021', 'media', 'media/albums', 'ছবির অ্যালবাম', 'Photo albums', '/about-us/photo-album/eng', { wide: true }),
  s('022', 'media', 'media/albums/agargaon-revenue-building', 'আগারগাঁও রাজস্ব ভবন', 'Agargaon Revenue Building', '/about-us/photo-album-details/34/eng', { child: true, wide: true }),
  s('023', 'media', 'media/albums/ereturn-images', 'ই-রিটার্ন ছবি', 'e-Return images', '/about-us/photo-album-details/36/eng', { child: true, wide: true }),
  s('024', 'media', 'media/albums/revenue-museum', 'রাজস্ব জাদুঘর (রাজস্ব সম্মেলন-২০২৩)', 'Revenue Museum (Revenue Conference 2023)', '/about-us/photo-album-details/33/eng', { child: true, wide: true }),
  s('025', 'media', 'media/videos', 'ভিডিও গ্যালারি', 'Video gallery', '/about-us/video-gallery/eng', { wide: true }),
  s('026', 'media', 'media/events', 'অনুষ্ঠান', 'Events', '/events/eng'),
  s('027', 'media', 'media/events/vat-familiarisation-final-batch', 'ভ্যাট পরিচিতি প্রশিক্ষণ, শেষ ব্যাচ', 'VAT familiarisation training, final batch', '/events-details/8/eng', { child: true }),
  s('028', 'media', 'media/events/vat-familiarisation', 'নতুন ভ্যাট পরিচিতি প্রশিক্ষণ', 'New VAT familiarisation training', '/events-details/7/eng', { child: true }),
  s('029', 'media', 'media/events/vat-course-batch-11', 'ভ্যাট পরিচিতি কোর্স, ব্যাচ ১১', 'VAT familiarisation course, batch 11', '/events-details/6/eng', { child: true }),

  /* Contacts and links */
  s('019', 'contact', 'contact/useful-links', 'মাঠ কার্যালয়ের ওয়েবসাইট ও দরকারি লিংক', 'Field office websites and useful links', '/useful-link/eng', { wide: true }),
  s('020', 'contact', 'contact/airport-customs', 'বিমানবন্দর কাস্টমস', 'Airport customs', '/information-library/airport-customs/eng', { art: 'travel' }),
];

export const screenById = (id: string) => SCREENS.find((x) => x.id === id);
export const groupOf = (id: GroupId) => GROUPS.find((g) => g.id === id)!;

const trim = (p: string) => p.replace(/^\/+|\/+$/g, '');
/** Custom screens (tools) that have their own component rather than a data file. */
export const TOOL_SOURCES: Record<string, string> = {
  'e-services/vatcalculator/eng': 'tools/vat-calculator',
  'eservices/vatcalculator/eng': 'tools/vat-calculator',
  'form/e-return-training/eng': 'tools/e-return-training',
  'site-map/eng': 'sitemap',
};
const BY_SOURCE = new Map([...SCREENS.filter((x) => trim(x.source)).map((x) => [trim(x.source), x.path] as const), ...Object.entries(TOOL_SOURCES)]);

/** Site path for an nbr.gov.bd page that now has its own screen, or undefined. */
export function localPath(url: string): string | undefined {
  try {
    const u = new URL(url);
    if (!/(^|\.)nbr\.gov\.bd$/.test(u.host) || (u.host !== 'nbr.gov.bd' && u.host !== 'www.nbr.gov.bd')) return;
    return BY_SOURCE.get(trim(u.pathname));
  } catch {
    return;
  }
}
