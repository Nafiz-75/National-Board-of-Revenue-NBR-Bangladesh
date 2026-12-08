// Real photographs from Wikimedia Commons, used under their stated licences.
// Cropped and resized by tools/photos.py; adaptations keep the original licence.
// Never NBR's logo, never AI-generated images, no identifiable private people as the subject.
import motijheel720 from '../assets/photos/motijheel-720.webp';
import motijheel1280 from '../assets/photos/motijheel-1280.webp';
import motijheel1920 from '../assets/photos/motijheel-1920.webp';
import skyline560 from '../assets/photos/skyline-560.webp';
import skyline960 from '../assets/photos/skyline-960.webp';
import market560 from '../assets/photos/new-market-560.webp';
import market960 from '../assets/photos/new-market-960.webp';
import port560 from '../assets/photos/port-560.webp';
import port960 from '../assets/photos/port-960.webp';
import carrier560 from '../assets/photos/port-carrier-560.webp';
import carrier960 from '../assets/photos/port-carrier-960.webp';
import carrier1600 from '../assets/photos/port-carrier-1600.webp';
import airport560 from '../assets/photos/airport-560.webp';
import airport960 from '../assets/photos/airport-960.webp';
import bhaban480 from '../assets/photos/nbr-bhaban-480.webp';
import bhaban662 from '../assets/photos/nbr-bhaban-662.webp';
import hero720 from '../assets/photos/nbr-hero-720.webp';
import hero1100 from '../assets/photos/nbr-hero-1100.webp';
import laptop720 from '../assets/photos/laptop-720.webp';
import laptop1200 from '../assets/photos/laptop-1200.webp';
import payments560 from '../assets/photos/payments-560.webp';
import payments960 from '../assets/photos/payments-960.webp';
import type { B } from '../lib/i18n';

export interface Photo {
  id: string;
  src: string;
  srcSet: string;
  width: number;
  height: number;
  alt: B;
  place: B;
  author: string;
  license: 'CC0' | 'CC BY 2.0' | 'CC BY-SA 4.0';
  licenseUrl: string;
  source: string; // Commons file page
  taken: string;
}

const BYSA = 'https://creativecommons.org/licenses/by-sa/4.0/';

export const PHOTOS = {
  motijheel: {
    id: 'motijheel', src: motijheel1280, srcSet: `${motijheel720} 720w, ${motijheel1280} 1280w, ${motijheel1920} 1920w`, width: 1920, height: 972,
    alt: { bn: 'ওপর থেকে ঢাকার মতিঝিল বাণিজ্যিক এলাকা: উঁচু অফিস ভবন, ঘন আবাসিক এলাকা এবং ডান দিকে কনটেইনার ডিপো', en: 'Aerial view of the Motijheel commercial area in Dhaka: office towers, dense housing and, on the right, a container depot' },
    place: { bn: 'মতিঝিল, ঢাকা', en: 'Motijheel, Dhaka' },
    author: 'Bikrampur', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Motijheel_Commercial_Area_1.png', taken: '2024-03-31',
  },
  skyline: {
    id: 'skyline', src: skyline960, srcSet: `${skyline560} 560w, ${skyline960} 960w`, width: 960, height: 503,
    alt: { bn: 'ঢাকার অফিস ও আবাসিক ভবন, সামনে একটি নির্মাণাধীন ভবনে শ্রমিকেরা কাজ করছেন', en: 'Office and apartment buildings in Dhaka, with workers on a building under construction in front' },
    place: { bn: 'ঢাকা', en: 'Dhaka' },
    author: 'ASaber91', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Dhaka_(31939069165).jpg', taken: '2016-12-20',
  },
  market: {
    id: 'market', src: market960, srcSet: `${market560} 560w, ${market960} 960w`, width: 960, height: 572,
    alt: { bn: 'ওপর থেকে ঢাকা নিউ মার্কেট: ত্রিভুজাকার মার্কেট ভবন, চারপাশে দোকান ও রাস্তা', en: 'Aerial view of Dhaka New Market: the triangular market building with shops and streets around it' },
    place: { bn: 'নিউ মার্কেট, ঢাকা', en: 'New Market, Dhaka' },
    author: 'Fxxabir', license: 'CC BY-SA 4.0', licenseUrl: BYSA,
    source: 'https://commons.wikimedia.org/wiki/File:DHAKA_NEW_MARKET.jpg', taken: '2019-01-12',
  },
  port: {
    id: 'port', src: port960, srcSet: `${port560} 560w, ${port960} 960w`, width: 960, height: 495,
    alt: { bn: 'চট্টগ্রাম বন্দরের ইয়ার্ডে সারি সারি শিপিং কনটেইনার ও হলুদ গ্যান্ট্রি ক্রেন', en: 'Rows of shipping containers and yellow gantry cranes in the yard at the Port of Chittagong' },
    place: { bn: 'চট্টগ্রাম বন্দর', en: 'Port of Chittagong' },
    author: 'Moheen Reeyad', license: 'CC BY-SA 4.0', licenseUrl: BYSA,
    source: 'https://commons.wikimedia.org/wiki/File:Stacking_Intermodal_container_in_Port_of_Chittagong_(13).jpg', taken: '2015-04-11',
  },
  carrier: {
    id: 'carrier', src: carrier960, srcSet: `${carrier560} 560w, ${carrier960} 960w, ${carrier1600} 1600w`, width: 1600, height: 958,
    alt: { bn: 'চট্টগ্রাম বন্দরে একটি স্ট্র্যাডল ক্যারিয়ার কনটেইনার তুলছে, পাশে রেল ওয়াগনে কনটেইনার', en: 'A straddle carrier lifting a container at the Port of Chittagong, beside containers on rail wagons' },
    place: { bn: 'চট্টগ্রাম বন্দর', en: 'Port of Chittagong' },
    author: 'Moheen Reeyad', license: 'CC BY-SA 4.0', licenseUrl: BYSA,
    source: 'https://commons.wikimedia.org/wiki/File:Straddle_carrier_from_Port_of_Chittagong_(05).JPG', taken: '2015-04-11',
  },
  airport: {
    id: 'airport', src: airport960, srcSet: `${airport560} 560w, ${airport960} 960w`, width: 960, height: 351,
    alt: { bn: 'রাতে হযরত শাহজালাল আন্তর্জাতিক বিমানবন্দরের টার্মিনাল-২, ওপরে বাংলায় আলোকিত নাম', en: 'Terminal 2 of Hazrat Shahjalal International Airport at night, with its lit Bangla name sign' },
    place: { bn: 'হযরত শাহজালাল আন্তর্জাতিক বিমানবন্দর, ঢাকা', en: 'Hazrat Shahjalal International Airport, Dhaka' },
    author: 'Tarunsamanta', license: 'CC BY-SA 4.0', licenseUrl: BYSA,
    source: 'https://commons.wikimedia.org/wiki/File:Hazrat_Shahjalal_International_Airport,_Dhaka_02.jpg', taken: '2024-11-14',
  },
  bhaban: {
    id: 'bhaban', src: bhaban662, srcSet: `${bhaban480} 480w, ${bhaban662} 662w`, width: 662, height: 648,
    alt: { bn: 'সেগুনবাগিচায় জাতীয় রাজস্ব বোর্ডের ভবন ও ফটকের সাইনবোর্ড “জাতীয় রাজস্ব বোর্ড (এন.বি.আর)”', en: 'The National Board of Revenue building in Segunbagicha, with the gate sign “Jatiya Rajasshwa Board (NBR)”' },
    place: { bn: 'সেগুনবাগিচা, ঢাকা', en: 'Segunbagicha, Dhaka' },
    author: 'Dead.rabbit', license: 'CC BY-SA 4.0', licenseUrl: BYSA,
    source: 'https://commons.wikimedia.org/wiki/File:National_Board_of_Revenue_Bhaban.jpg', taken: '2021-12-25',
  },
  // Same Commons file as `bhaban`, downloaded at 3000 px and cropped to the building's upper floors and NBR sign.
  nbrHero: {
    id: 'nbrHero', src: hero1100, srcSet: `${hero720} 720w, ${hero1100} 1100w`, width: 1100, height: 702,
    alt: { bn: 'সেগুনবাগিচায় জাতীয় রাজস্ব বোর্ডের ভবন, ছাদে “এনবিআর” লেখা সাইন', en: 'The National Board of Revenue building in Segunbagicha, with the “NBR” sign on its roof' },
    place: { bn: 'সেগুনবাগিচা, ঢাকা', en: 'Segunbagicha, Dhaka' },
    author: 'Dead.rabbit', license: 'CC BY-SA 4.0', licenseUrl: BYSA,
    source: 'https://commons.wikimedia.org/wiki/File:National_Board_of_Revenue_Bhaban.jpg', taken: '2021-12-25',
  },
  laptop: {
    id: 'laptop', src: laptop1200, srcSet: `${laptop720} 720w, ${laptop1200} 1200w`, width: 1200, height: 760,
    alt: { bn: 'ল্যাপটপে টাইপ করা দুটি হাত', en: 'Two hands typing on a laptop' },
    place: { bn: 'স্টক ছবি', en: 'Stock photo' },
    author: 'Simon Hattinga Verschure', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Typing_on_a_laptop_(Unsplash).jpg', taken: '2015-01-03',
  },
  payments: {
    id: 'payments', src: payments960, srcSet: `${payments560} 560w, ${payments960} 960w`, width: 960, height: 749,
    alt: { bn: 'কোলের ওপর রাখা ল্যাপটপে টাইপ করা হাত', en: 'Hands typing on a laptop resting on a lap' },
    place: { bn: 'অফিসের ছবি', en: 'Office photo' },
    author: 'Shixart1985', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    source: 'https://commons.wikimedia.org/wiki/File:Hands_typing_on_a_laptop_during_work_hours_in_a_modern_office_setting.jpg', taken: '2026-01-11',
  },
} satisfies Record<string, Photo>;

export type PhotoId = keyof typeof PHOTOS;

/** Category → photo. Payments uses a generic laptop photo (online payment); help uses the NBR building (where offices are). */
export const CATEGORY_PHOTO: Partial<Record<string, PhotoId>> = {
  'income-tax': 'skyline',
  vat: 'market',
  customs: 'port',
  travel: 'airport',
  payments: 'payments',
  help: 'bhaban',
};
