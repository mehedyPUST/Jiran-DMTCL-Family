'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  LayoutGrid,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import Skeleton from 'react-loading-skeleton';
import { queryKeys } from '../../lib/queryKeys.ts';
import { api } from '../../utils/api.ts';
import { formatShortDate } from '../../utils/format.ts';
import { toSafeHref } from '../../utils/safeUrl.ts';
import { useCoopSession } from '../layout/AppProviders.tsx';
import { MotionCard, type CardHue } from '../layout/MotionCard.tsx';

type CharterLanguage = 'en' | 'bn';

interface CharterSection {
  code: string;
  title: string;
  summary: string;
  points: string[];
}

const DEFAULT_CONSTITUTION_PDF_URL = '/documents/amanah-cooperative-constitution.pdf';
const DEFAULT_CONSTITUTION_PDF_NAME =
  'Jiran-Joint-Capital-Constitution-2027-2031.pdf';

const CHARTER_SECTIONS_EN: CharterSection[] = [
  {
    code: 'Section 01',
    title: 'Organization Name, Vision, Term & Membership (2027–2031)',
    summary:
      'Operates as Jiran — Joint Capital and Housing Fund Group from January 2027 to December 2031, capped at 18 members and 18 shares with intake closing July 2027.',
    points: [
      'Name & Core Goal: Joint Capital and Housing Fund (যৌথ মূলধন ও আবাসন তহবিল) — building joint Halal capital to purchase land in Dhaka for an Islamic values-based community housing society, while using accumulated funds for interest-free Qard Hasan loans.',
      'Objective: Build a strong community among practicing members and establish a residential housing society through collective land purchase.',
      'Term & Share Cap: Activities begin January 2027 with up to 18 members and 18 shares (per p. 1; General Assembly section p. 3 notes max 20 members). New member intake closes July 2027; members joining up to July 2027 must pay all prior months’ arrears together.',
      'Project Duration: January 2027 to December 2031, continuing until land purchase, construction, and flat registration are completed, with extension reviewed unanimously at term end.',
      'Member Qualities: Must regularly observe Salah, uphold modesty/purdah with family consciousness, stay vigilant on Halal & Haram, respect renowned Islamic scholars, and desire the victory of Deen-ul-Islam.',
    ],
  },
  {
    code: 'Section 02',
    title: 'Monthly Savings (৳10,000), Payment Method, Bank Charges & Zakat',
    summary:
      'Sets BDT 10,000 per share due by the 5th (BDT 5,000 interim + BDT 5,000 deferred until pay-scale approval), joint account slips, shared bank charges, and personal Zakat.',
    points: [
      'Monthly Savings: BDT 10,000 per share, due by the 5th of each month. Until the new pay scale is approved, members deposit BDT 5,000 and the remaining BDT 5,000 accrues as deferred arrears (if approved within 2027, full arrears must be cleared by December 2027). Reviewed every June and December General Meeting.',
      'Deposit Method: Deposited into the joint bank account. One copy of the deposit slip goes to the Accounting Committee and the member keeps the original. When Qard Hasan is active, monthly savings may be sent directly to the borrower per Appendix-Ka (both count as savings).',
      'Bank Charges: Service, maintenance, chequebook fees, and excise duty are deducted from the joint account and allocated proportionally by share; itemized on the 10th-of-month statement.',
      'Zakat: Accumulated funds are each member’s personal wealth; every member calculates and pays Zakat individually.',
    ],
  },
  {
    code: 'Section 03',
    title: 'Cancellation, Refund, Nominee & Interest-Free Qard Hasan',
    summary:
      'Defines 3-month arrears cancellation, 30-day vs 12-month voluntary exit refunds, Faraiz nominee custody, and Qard Hasan up to ৳1,00,000 or 75% savings over 10 months.',
    points: [
      'Arrears Cancellation: Failing to pay for 3 consecutive months cancels membership; savings are refunded no earlier than 12 months after cancellation.',
      'Voluntary Exit: Exiting with a replacement member refunds savings after 30 days (the new member settles all prior arrears in one sum or installments). Exiting without a replacement requires waiting at least 12 months.',
      'Offsets & Post-Land Rules: Any outstanding Qard Hasan or dues are deducted before refund; savings cannot be withdrawn while a loan remains unpaid. After land purchase, exits follow Appendix-Kha; construction-period arrears follow Appendix-Kha and Appendix-Ka.',
      'Nominee & Misconduct: Every member designates a nominee as trustee for heirs (distributed per Islamic inheritance / Miras). Misconduct leads to cancellation via Shura after at least 3 written warnings, or after a proven complaint by 75% of members following 3 written chances to reform.',
      'Qard Hasan (0% Interest Loan): From January 2027, up to BDT 1,00,000 per share or 75% of recorded savings (whichever is lower). Repayable over max 10 months (adjusted to remaining term months in the final 10 months). Detailed rules follow Appendix-Ka.',
    ],
  },
  {
    code: 'Section 04',
    title: 'Land Purchase, Construction, General Assembly & Voting Rules',
    summary:
      'Requires 75% member approval for land/construction/charter decisions, biannual General Meetings (June & December), >50% quorum, and unchangeable Shariah principles.',
    points: [
      'Land & Housing: Purchased jointly in members’ names proportionally to shares with 75% General Assembly approval. After land purchase, savings are locked into land and unavailable for Qard Hasan or withdrawal. Interest-based financing is strictly prohibited. Dedicated committees may be formed per Appendix-Kha.',
      'General Assembly (Parishad): Up to 20 members (1 vote each) as the supreme decision body. Meets twice a year (June & December); special meetings convene via committee call or written request of at least 5 members (7 days notice; 3 days urgent).',
      'Quorum & Decisions: Quorum is >50% (11 of 20). Routine matters pass by simple majority of attendees. Major financial and structural decisions (land purchase/sale, construction start, charter amendments) require 75% of total members (15 of 20; written or verifiable digital absentee consent allowed).',
      'Immutable Policy & Records: Zero-interest and Shariah compliance policies cannot be altered. All meeting decisions are recorded in writing and shared with every member; amendment proposals require at least 7 days advance notice.',
    ],
  },
  {
    code: 'Section 05',
    title: 'Shura Elections, Committees & Account Holders (Configurable Sizes)',
    summary:
      'Elects Account Holders, Management (Shura), and Accounting committees in sequence each December. Constitution defaults to 3 seats each (customizable by Admin in Site Settings).',
    points: [
      'Three Elections in Order (default 3 seats each; dynamically configurable in Admin Panel): (1) Account Holders — permanent term (2027–2031), any eligible member; (2) Management / Shura Committee — 1-year term, any eligible member including Account Holders; (3) Accounting Committee — 1-year term, any eligible member except Management Committee members.',
      'Election Process: 3 steps — nomination (not self), secret name voting (if no unanimous nominations or seats remain), and re-vote / lottery (Qur’ah) for ties. First election in December 2026; annual rotation every December.',
      'Continuity & Term Limits: Max 2 consecutive terms across both committees (permanent Account Holders excluded). At least 1 new member and 1 returning member per committee (except first election). Vacancies filled within 1 month; all elected members sign a written pledge.',
      'Management Committee (Shura): Majority decision (at least 2 of 3 when default size is 3). Reviews Qard Hasan requests, publishes monthly savings distribution list on the 4th, reports active loans by the 10th, submits approval notes (2 signatures) to Account Holders, and coordinates land/construction. Prohibited from handling cash, signing cheques, or keeping accounts. Recuses on self-interest.',
      'Accounting Committee: Maintains individual member ledgers, collects deposit proofs on the 5th, reconciles on the 6th, tracks cheque register & misc fees, shares bank statements and full accounts by the 10th, and submits annual reports. Prohibited from handling cash, signing cheques, or approving loans. Audited every December by 2 external members.',
      'Account Holders (2027–2031): Hold funds strictly as trustees (Ameen). Any 2 signatures required to withdraw funds; chequebook kept by 1 holder and rotated every 6 months; blank signed cheques strictly forbidden. Removal/replacement requires 75% total member vote for breach of trust or incapacity.',
    ],
  },
  {
    code: 'Section 06',
    title: '4-Step Qard Hasan Flow, Dispute Resolution & Appendices',
    summary:
      'Enforces a 4-step, 2-method Qard Hasan workflow where no single member acts alone, scholar arbitration for disputes, and governing Appendix-Ka & Appendix-Kha.',
    points: [
      '4-Step Qard Hasan Workflow: (1) Member submits written application → (2) Accounting Committee verifies savings limit & arrears → (3) Management Committee reviews & approves → (4) Disbursed either via Monthly Method (direct savings allocation when sufficient) or Cheque Method (2 Account Holder signatures when insufficient or urgent) → (5) Accounting Committee records both savings & loan entries.',
      'Disputes & Anomalies: Resolved first through direct dialogue, then Management Committee, then General Assembly. Unresolved disputes or unexplained financial discrepancies are referred to mainstream Islamic scholars (Jamhur Ulama-e-Kiram), whose ruling is binding.',
      'Use of Capital & Completion: If land purchase occurs at term end, 75% member consent applies. Upon land acquisition, construction, and flat handover, final accounts reconcile per Appendix-Kha to close the term. Final charter verified by legal and Shariah advisors.',
      'Appendices (part of this Constitution; Charter prevails on conflict): Appendix-Ka — Qard Hasan Disbursement Procedure; Appendix-Kha — Land Purchase, Apartment Construction & Allotment Policy.',
    ],
  },
];

const CHARTER_SECTIONS_BN: CharterSection[] = [
  {
    code: 'ধারা ০১',
    title: 'সংগঠনের নাম, লক্ষ্য, মেয়াদকাল ও সদস্যসংখ্যা (২০২৭–২০৩১)',
    summary:
      'Joint Capital and Housing Fund Group (যৌথ মূলধন ও আবাসন তহবিল) নামে জানুয়ারি ২০২৭ থেকে ডিসেম্বর ২০৩১ পর্যন্ত সর্বোচ্চ ১৮ জন সদস্য ও ১৮টি শেয়ার নিয়ে পরিচালিত।',
    points: [
      'সংগঠনের নাম: Joint Capital and Housing Fund (যৌথ মূলধন ও আবাসন তহবিল)।',
      'মূল লক্ষ্য ও উদ্দেশ্য: ঢাকায় জমি কিনে নিজেদের বসবাসের জন্য ইসলামি মূল্যবোধভিত্তিক একটি কমিউনিটি গড়ার উদ্দেশ্যে যৌথ মূলধন গঠন, চলমান জমাকৃত মূলধন কর্জে হাসানা হিসেবে ব্যবহার এবং দ্বীনদার সদস্যদের নিয়ে হাউজিং সোসাইটি গড়ে তোলা।',
      'মেয়াদকাল ও সদস্যসংখ্যা: কার্যক্রম শুরু জানুয়ারি ২০২৭; সর্বোচ্চ ১৮ জন সদস্য ও সর্বোচ্চ ১৮টি শেয়ার (পৃষ্ঠা ৩-এর পরিষদ অংশে সর্বোচ্চ ২০ জন উল্লেখ রয়েছে)। নতুন সদস্য গ্রহণের শেষ সময় জুলাই ২০২৭; জুলাই ২০২৭-এর মধ্যে নতুন সদস্য হলে পূর্ববর্তী সকল মাসের বকেয়া চাঁদা একত্রে পরিশোধ করতে হবে।',
      'মেয়াদ: জানুয়ারি ২০২৭ থেকে ডিসেম্বর ২০৩১। এর মধ্যে জমি কেনা, নির্মাণ ও ফ্ল্যাট রেজিস্ট্রেশন শেষ না হলে সেই কাজ শেষ হওয়া পর্যন্ত গ্রুপ চলবে; মেয়াদ শেষে সর্বসম্মত আলোচনায় পুনর্নির্ধারণ হবে।',
      'সদস্যের বৈশিষ্ট্য: অবশ্যই নামাজী; পর্দার বিধান ও আহলবর্গসহ চলার ফিকির; হালাল-হারামে সতর্ক; দেশবরেণ্য ওলামায়ে কেরামকে মহব্বতকারী; দ্বীন-ইসলামের বিজয় কামনাকারী।',
    ],
  },
  {
    code: 'ধারা ০২',
    title: 'মাসিক সঞ্চয় (১০,০০০ টাকা), সঞ্চয় পদ্ধতি, ব্যাংক চার্জ ও যাকাত',
    summary:
      'প্রতি শেয়ারে মাসিক ১০,০০০ টাকা (৫ তারিখের মধ্যে), পে-স্কেল অনুমোদন না হওয়া অবধি ৫,০০০ টাকা জমা ও ৫,০০০ টাকা বকেয়া, যৌথ হিসাব স্লিপ, শেয়ার অনুপাতে ব্যাংক চার্জ ও নিজ জিম্মায় যাকাত।',
    points: [
      'মাসিক সঞ্চয়: প্রতি শেয়ারের জন্য ১০,০০০ টাকা, প্রতি মাসের ৫ তারিখের মধ্যে পরিশোধযোগ্য। পে-স্কেল অনুমোদিত না হওয়া অবধি ৫,০০০ টাকা জমা হবে এবং বাকি ৫,০০০ টাকা বকেয়া হিসেবে জমবে (২০২৭ সালের মধ্যে পে-স্কেল হলে ডিসেম্বর ২০২৭-এর মধ্যে সম্পূর্ণ বকেয়া আবশ্যিকভাবে পরিশোধ করতে হবে)। প্রতিবছর জুন ও ডিসেম্বরের সাধারণ সভায় সঞ্চয়ের পরিমাণ পুনঃনির্ধারিত হবে।',
      'সঞ্চয় পদ্ধতি: যৌথ একাউন্টে জমা হবে; স্লিপের এক কপি হিসাব কমিটিতে পাঠাতে হবে ও মূল কপি সদস্য নিজে সংরক্ষণ করবেন। অনুমোদিত কর্জে হাসানা থাকলে ওই মাসের সঞ্চয় পরিশিষ্ট-ক অনুযায়ী সরাসরি কর্জে হাসানা গ্রহীতাকে দেওয়া যাবে (উভয় ক্ষেত্রেই সঞ্চয় হিসেবে গণ্য হবে)।',
      'ব্যাংক চার্জ: যৌথ একাউন্টের সার্ভিস, মেইনটেন্যান্স, চেকবই ফি ও সরকারি আবগারি শুল্ক শেয়ারের অনুপাতে সকল সদস্যের জমা থেকে সমন্বয় হবে এবং ১০ তারিখের হিসাবে সবাইকে জানানো হবে।',
      'যাকাত: এই তহবিল সদস্যদের ব্যক্তিগত অর্থ; তাই যাকাত প্রত্যেক সদস্য নিজ জিম্মায় হিসাব করে আদায় করবেন।',
    ],
  },
  {
    code: 'ধারা ০৩',
    title: 'সদস্যপদ বাতিল, সঞ্চয় ফেরত, নমিনি ও সুদমুক্ত কর্জে হাসানা',
    summary:
      'পরপর ৩ মাস অক্ষমতায় বাতিল, স্বেচ্ছায় ত্যাগে ৩০ দিন/১২ মাস ফেরত নিয়ম, ইসলামি মিরাস অনুযায়ী নমিনি, এবং প্রতি শেয়ারে সর্বোচ্চ ১,০০,০০০ টাকা বা সঞ্চয়ের ৭৫% কর্জে হাসানা।',
    points: [
      'চাঁদা দিতে অক্ষম ও স্বেচ্ছায় ত্যাগ: পরপর ৩ মাস চাঁদা দিতে অক্ষম হলে সদস্যপদ বাতিল ও কমপক্ষে ১২ মাস পর সঞ্চয় ফেরত। নিজের পরিবর্তে নতুন সদস্য যুক্ত করে স্বেচ্ছায় ত্যাগ করলে ৩০ দিন পর ফেরত (নতুন সদস্য পূর্ববর্তী সকল বকেয়া পরিশোধ করবেন); নতুন সদস্য ছাড়া কমপক্ষে ১২ মাস পর ফেরত।',
      'বকেয়া কর্জ ও জমি কেনার পর: বকেয়া কর্জ ও পাওনা কেটে বাকি ফেরত; কর্জ বাকি থাকলে সঞ্চয় তোলা যাবে না। জমি কেনার পর পরিশিষ্ট-খ ও নির্মাণকালীন বকেয়ায় পরিশিষ্ট-খ ও পরিশিষ্ট-ক প্রযোজ্য।',
      'নমিনি ও অসদাচরণে বাতিল: নমিনি ওয়ারিশদের পক্ষে প্রতিনিধি ও রক্ষক (মালিকানা ইসলামি মিরাস অনুযায়ী বণ্টিত)। অসদাচরণে কমপক্ষে ৩টি লিখিত সতর্কতার পর শূরা কমিটির মাধ্যমে বাতিল; অথবা ৭৫% সদস্যের লিখিত অভিযোগ প্রমাণিত হলে ৩টি লিখিত সুযোগ দেওয়ার পর বাতিল।',
      'সুদমুক্ত কর্জে হাসানা: জানুয়ারি ২০২৭ থেকে প্রতি শেয়ারে সর্বোচ্চ ১,০০,০০০ টাকা অথবা সঞ্চয়ের ৭৫% (যেটি কম); পরিশোধ সর্বোচ্চ ১০ মাস। মেয়াদের শেষ ১০ মাসে অবশিষ্ট মেয়াদের ওপর কিস্তি নির্ধারিত হবে। বিস্তারিত নিয়ম পরিশিষ্ট-ক অনুযায়ী।',
    ],
  },
  {
    code: 'ধারা ০৪',
    title: 'জমি ক্রয়, নির্মাণ, পরিষদ ও সিদ্ধান্ত গ্রহণ',
    summary:
      '৭৫% সম্মতিতে যৌথ নামে জমি ক্রয়, বছরে ২ বার সাধারণ সভা (জুন ও ডিসেম্বর), >৫০% কোরাম, সুদমুক্ত ও শরীয়াহ নীতি অপরিবর্তনীয়।',
    points: [
      'জমি ক্রয় ও নির্মাণ: সাধারণ সভায় মোট সদস্যের ৭৫% সম্মতিতে যৌথ নামে শেয়ারের অনুপাতে জমি ক্রয়। জমি কেনার পর সঞ্চয় কর্জে হাসানা বা উত্তোলনের জন্য পাওয়া যাবে না। সুদভিত্তিক ঋণ নিষিদ্ধ; প্রয়োজনে পরিশিষ্ট-খ অনুযায়ী আলাদা কমিটি গঠিত হবে।',
      'পরিষদ ও সভা: সর্বোচ্চ ২০ জন সদস্য (প্রত্যেকের ১ ভোট) সর্বোচ্চ সিদ্ধান্ত গ্রহণকারী কর্তৃপক্ষ। বছরে ২ বার সাধারণ সভা (জুন ও ডিসেম্বর); কমিটির ডাকে বা অন্তত ৫ সদস্যের লিখিত অনুরোধে বিশেষ সভা (নোটিশ ৭ দিন, জরুরিতে ৩ দিন)।',
      'কোরাম ও সম্মতি: কোরাম মোট সদস্যের অর্ধেকের বেশি (২০ জনে ১১ জন)। সাধারণ সিদ্ধান্ত উপস্থিত সংখ্যাগরিষ্ঠতায়; গুরুত্বপূর্ণ আর্থিক ও সাংগঠনিক সিদ্ধান্ত (জমি কেনা/বিক্রি, নির্মাণ শুরু, গঠনতন্ত্র সংশোধন) মোট সদস্যের ৭৫% সম্মতিতে (২০ জনে ১৫ জন; অনুপস্থিতের লিখিত/ডিজিটাল সম্মতি গ্রহণযোগ্য)।',
      'অপরিবর্তনীয় নীতি ও কার্যবিবরণী: সুদমুক্ত থাকা ও শরীয়াহ মেনে চলার নীতি অপরিবর্তনীয়। প্রতিটি সিদ্ধান্ত লিখিত থাকবে এবং সংশোধনের প্রস্তাব অন্তত ৭ দিন আগে সবাইকে জানাতে হবে।',
    ],
  },
  {
    code: 'ধারা ০৫',
    title: 'শূরা-ভিত্তিক নির্বাচন, পরিচালনা ও হিসাব কমিটি এবং একাউন্ট ধারক',
    summary:
      'প্রতি ডিসেম্বরে ৩টি নির্বাচন এই ক্রমে: একাউন্ট ধারক, পরিচালনা কমিটি ও হিসাব কমিটি। গঠনতন্ত্র অনুযায়ী ডিফল্ট ৩ জন করে (অ্যাডমিন প্যানেল থেকে পরিবর্তনযোগ্য)।',
    points: [
      'তিনটি নির্বাচন (ডিফল্ট ৩ জন করে; অ্যাডমিন প্যানেল থেকে সদস্যসংখ্যা নির্ধারণযোগ্য): (১) একাউন্ট ধারক — স্থায়ী (২০২৭–২০৩১), যেকোনো যোগ্য সদস্য; (২) পরিচালনা কমিটি — ১ বছর, একাউন্ট ধারকসহ যেকোনো যোগ্য সদস্য; (৩) হিসাব কমিটি — ১ বছর, একাউন্ট ধারকসহ যেকোনো যোগ্য সদস্য তবে পরিচালনা কমিটির সদস্য নন।',
      'নির্বাচনের তিন ধাপ: প্রস্তাব (নিজের নাম নয়) → নামের ভোট (প্রস্তাব না থাকলে/একমত না হলে/আসন বাকি থাকলে গোপনে ভোট) → সমান ভোট (পুনরায় ভোট, তাতেও সমান হলে লটারি/কুরআ)। প্রথম নির্বাচন ডিসেম্বর ২০২৬; এরপর প্রতি ডিসেম্বরে।',
      'মেয়াদ ও ধারাবাহিকতা: পরপর ২ মেয়াদের বেশি নয় (ধারকের স্থায়ী দায়িত্ব বাদে); প্রতি কমিটিতে অন্তত ১ জন নতুন ও ১ জন আগের মেয়াদের সদস্য (প্রথম নির্বাচন ছাড়া); শূন্য আসন ১ মাসের মধ্যে পূরণ; লিখিত অঙ্গীকার।',
      'পরিচালনা কমিটি: সংখ্যাগরিষ্ঠ সম্মতিতে (৩ জনে কমপক্ষে ২ জন) লিখিত সিদ্ধান্ত। ৪ তারিখে সঞ্চয়ের বণ্টন তালিকা প্রকাশ, ১০ তারিখের মধ্যে চলমান কর্জের সংখ্যা, ২ জনের সইয়ে অনুমোদনপত্র একাউন্ট ধারকদের দেওয়া ও জমি/নির্মাণ সমন্বয়। টাকা ধরা, চেক সই ও হিসাব রাখা নিষিদ্ধ।',
      'হিসাব কমিটি: ৫ তারিখে জমার প্রমাণ সংগ্রহ, ৬ তারিখে হিসাব মিলানো, ১০ তারিখের মধ্যে ব্যাংক স্টেটমেন্ট ও তালিকা শেয়ার, বার্ষিক প্রতিবেদন। টাকা ধরা, চেক সই ও কর্জ অনুমোদন নিষিদ্ধ। প্রতি ডিসেম্বরে বাইরের ২ সদস্যের নিরীক্ষা।',
      'একাউন্ট ধারক (২০২৭–২০৩১): একাউন্টের টাকা সব সদস্যের; ধারকরা শুধু আমানতদার। যেকোনো ২ জনের স্বাক্ষরে উত্তোলন; চেকবই একজনের হেফাজতে (প্রতি ৬ মাসে হস্তান্তর); ফাঁকা স্বাক্ষরকৃত চেক নিষিদ্ধ। ৭৫% ভোটে অপসারণ/পরিবর্তন।',
    ],
  },
  {
    code: 'ধারা ০৬',
    title: 'কর্জে হাসানার পথ (৪ ধাপ, ২ পদ্ধতি), বিবাদ ও পরিশিষ্টসমূহ',
    summary:
      'কেউ একা কিছু করতে পারবেন না—৪ ধাপে কর্জে হাসানা প্রদান, বিরোধে জমহুর ওলামায়ে কেরামের সিদ্ধান্ত, এবং পরিশিষ্ট-ক ও পরিশিষ্ট-খ।',
    points: [
      'কর্জে হাসানার ৪ ধাপ ও ২ পদ্ধতি: (১) লিখিত আবেদন → (২) হিসাব কমিটি (সীমা গণনা ও যোগ্যতা নিশ্চিত) → (৩) পরিচালনা কমিটি (যাচাই ও অনুমোদন) → (৪) সঞ্চয়ে কুলালে মাসিক পদ্ধতি / না কুলালে বা জরুরি হলে চেক পদ্ধতি (২ জন ধারক সই) → (৫) হিসাব কমিটি সঞ্চয় ও কর্জ এন্ট্রি করে।',
      'বিবাদ ও অসঙ্গতি: প্রথমে সরাসরি আলোচনা, তারপর পরিচালনা কমিটি, তারপর সাধারণ পরিষদ। এতেও মীমাংসা না হলে বা আর্থিক অসঙ্গতির ব্যাখ্যা না থাকলে জমহুর ওলামায়ে কেরামের সিদ্ধান্তই বাধ্যতামূলক।',
      'মূলধন ও সমাপ্তি: মেয়াদ শেষে জমা মূলধন দিয়ে জমি কেনা ৭৫% সম্মতিতে। জমি কেনা, নির্মাণ ও ফ্ল্যাট হস্তান্তর শেষে পরিশিষ্ট-খ অনুযায়ী চূড়ান্ত হিসাব মিলিয়ে সমিতির কাজ শেষ হবে। গঠনতন্ত্র আইনজীবী ও শরীয়াহ উপদেষ্টার যাচাইয়ের পর চূড়ান্ত।',
      'পরিশিষ্টসমূহ (বিরোধে গঠনতন্ত্র প্রাধান্য পাবে): পরিশিষ্ট-ক — কর্জে হাসানা প্রদান পদ্ধতি; পরিশিষ্ট-খ — জমি ক্রয়, এপার্টমেন্ট নির্মাণ ও বণ্টন নীতিমালা।',
    ],
  },
];

export function Rules({ embedded = false }: { embedded?: boolean }) {
  const { locale } = useCoopSession();
  const tRules = useTranslations('Public.rules');
  const tNav = useTranslations('Navigation');
  const HeadingTag = embedded ? 'h2' : 'h1';
  const PdfHeadingTag = embedded ? 'h3' : 'h2';
  const ArticleHeadingTag = embedded ? 'h3' : 'h2';
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [expandedCodes, setExpandedCodes] = useState<Record<string, boolean>>({});
  /** Card layout for better readability: single column (comfortable) vs two-column grid. */
  const [cardLayout, setCardLayout] = useState<'single' | 'grid'>('grid');

  const { data: constitution = null, isPending: constitutionLoading } = useQuery({
    queryKey: queryKeys.public.constitution(),
    queryFn: () => api.getConstitution(),
  });

  // Charter language follows global locale across both embedded and standalone views
  const activeLang: CharterLanguage = locale;
  const isBn = activeLang === 'bn';
  const sections = isBn ? CHARTER_SECTIONS_BN : CHARTER_SECTIONS_EN;

  const allExpanded = sections.every((section) => Boolean(expandedCodes[section.code]));

  function toggleSectionCode(code: string) {
    setExpandedCodes((prev) => ({ ...prev, [code]: !prev[code] }));
  }

  function toggleExpandAll() {
    if (allExpanded) {
      setExpandedCodes({});
    } else {
      const next: Record<string, boolean> = {};
      sections.forEach((s) => {
        next[s.code] = true;
      });
      setExpandedCodes(next);
    }
  }

  const constitutionUrl = constitution?.constitutionPdfUrl || DEFAULT_CONSTITUTION_PDF_URL;
  const constitutionName =
    constitution?.constitutionPdfUrl
      ? constitution.constitutionPdfName || DEFAULT_CONSTITUTION_PDF_NAME
      : DEFAULT_CONSTITUTION_PDF_NAME;

  return (
    <div
      className={`w-full text-slate-900 dark:text-slate-100 ${
        embedded
          ? 'pt-6 sm:pt-8 border-t border-slate-200/80 dark:border-[#163948]'
          : ''
      }`}
    >
      <section className="space-y-6 sm:space-y-7">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.2 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/75 dark:border-[#163948]"
        >
          <div className="space-y-1.5">
            <div className="text-[13px] font-semibold text-emerald-700 dark:text-[#00ED64]">
              {tRules('eyebrow')}
            </div>
            <HeadingTag
              className={
                embedded
                  ? 'text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white text-balance'
                  : 'text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.02em] text-slate-900 dark:text-white text-balance'
              }
            >
              {tRules('heading')}
            </HeadingTag>
            <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 max-w-3xl leading-relaxed">
              {tRules('subheading')}
            </p>
          </div>

          {!embedded ? (
            <div className="flex flex-wrap items-center gap-3 shrink-0 self-start sm:self-end">
              <div className="hidden xl:flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 dark:text-slate-300">
                  <LayoutGrid className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>{tRules('layout')}</span>
                </span>
                <div
                  role="tablist"
                  aria-label={tRules('layout')}
                  className="inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200/85 dark:border-[#163948] bg-slate-100/85 dark:bg-[#00151F]/80"
                >
                  {(
                    [
                      { id: 'single' as const, label: tRules('single') },
                      { id: 'grid' as const, label: tRules('grid') },
                    ] as const
                  ).map((option) => {
                    const selected = cardLayout === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setCardLayout(option.id)}
                        className={`relative px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                          selected
                            ? 'text-white'
                            : 'text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300'
                        }`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="charter-layout-toggle"
                            transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                            className="absolute inset-0 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-700 shadow-xs border border-emerald-500/70"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="button"
                onClick={toggleExpandAll}
                className="min-h-[38px] px-3.5 py-2 rounded-xl border border-slate-200/90 dark:border-[#1c4b5e] bg-white/95 dark:bg-[#02232D] hover:bg-slate-50 dark:hover:bg-[#082B39] text-[13px] font-medium text-slate-700 dark:text-slate-200 shadow-2xs transition-colors whitespace-nowrap cursor-pointer"
              >
                {allExpanded ? tRules('collapseAll') : tRules('expandAll')}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleExpandAll}
                className="min-h-[38px] px-3.5 py-2 rounded-xl border border-slate-200/90 dark:border-[#1c4b5e] bg-white/95 dark:bg-[#02232D] hover:bg-slate-50 dark:hover:bg-[#082B39] text-[13px] font-medium text-slate-700 dark:text-slate-200 shadow-2xs transition-colors whitespace-nowrap cursor-pointer"
              >
                {allExpanded ? tRules('collapseAll') : tRules('expandAll')}
              </button>
              <Link
                href="/rules"
                className="min-h-[38px] inline-flex items-center px-3.5 py-2 rounded-xl border border-emerald-200/90 dark:border-emerald-800/70 bg-emerald-50/75 dark:bg-emerald-950/35 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/40 text-[13px] font-medium text-emerald-800 dark:text-[#00ED64] transition-colors whitespace-nowrap"
              >
                {tRules('fullPage')}
              </Link>
            </div>
          )}
        </motion.div>

        {/* Official Constitution PDF — flat toolbar panel (not a nested card) */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-emerald-200/75 dark:border-emerald-900/50 bg-emerald-50/45 dark:bg-emerald-950/20 p-4 sm:p-5 space-y-4"
        >
          {constitutionLoading ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3 flex-1">
                <Skeleton width={40} height={40} borderRadius={8} />
                <div className="space-y-1.5 flex-1">
                  <Skeleton width="65%" height={16} />
                  <Skeleton width="90%" height={12} />
                </div>
              </div>
              <div className="flex gap-2">
                <Skeleton width={98} height={34} borderRadius={8} />
                <Skeleton width={98} height={34} borderRadius={8} />
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <PdfHeadingTag className="text-base sm:text-[17px] font-semibold text-slate-900 dark:text-white">
                      {tRules('officialPdfTitle')}
                    </PdfHeadingTag>
                    <p className="text-[13px] font-mono text-slate-500 dark:text-slate-400">
                      {constitutionName}
                      {constitution?.constitutionUploadedAt
                        ? ` · ${tRules('uploadedOn', { date: formatShortDate(constitution.constitutionUploadedAt) })}`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowPdfPreview((v) => !v)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200/90 dark:border-[#1c4b5e] bg-white/95 dark:bg-[#02232D] hover:bg-slate-50 dark:hover:bg-[#082B39] text-[13px] font-medium text-slate-800 dark:text-slate-200 shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {showPdfPreview ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{tRules('hidePreview')}</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{tRules('previewPdf')}</span>
                      </>
                    )}
                  </button>
                  <a
                    href={toSafeHref(constitutionUrl) || DEFAULT_CONSTITUTION_PDF_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200/90 dark:border-[#1c4b5e] bg-white/95 dark:bg-[#02232D] hover:bg-slate-50 dark:hover:bg-[#082B39] text-[13px] font-medium text-slate-800 dark:text-slate-200 shadow-2xs transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{tRules('openNewTab')}</span>
                  </a>
                  <a
                    href={toSafeHref(constitutionUrl) || DEFAULT_CONSTITUTION_PDF_URL}
                    download={constitutionName}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 dark:from-[#00684A] dark:to-[#05875C] dark:hover:from-[#05875C] dark:hover:to-[#13AA52] text-white text-[13px] font-semibold shadow-xs shadow-emerald-600/20 transition-all whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{tRules('downloadPdf')}</span>
                  </a>
                </div>
              </div>

              <AnimatePresence>
                {showPdfPreview && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden rounded-lg border border-slate-200 dark:border-[#163948] bg-white dark:bg-[#00151F]"
                  >
                    <iframe
                      src={constitutionUrl}
                      title={tRules('pdfIframeTitle')}
                      className="w-full h-[540px]"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </motion.div>

        <div
          lang={isBn ? 'bn' : 'en'}
          className={
            cardLayout === 'single'
              ? 'grid grid-cols-1 gap-4 w-full'
              : 'grid grid-cols-1 xl:grid-cols-2 gap-4 w-full items-start'
          }
        >
          {sections.map((rule, idx) => {
            const isOpen = Boolean(expandedCodes[rule.code]);
            const ruleHue: CardHue = (['emerald', 'sky', 'violet', 'amber'] as const)[idx % 4];
            return (
              <MotionCard
                as="article"
                key={`${activeLang}-${rule.code}`}
                hue={ruleHue}
                delay={idx * 0.03}
                inView
                className="backdrop-blur-xl border rounded-2xl p-5 space-y-3 flex flex-col justify-between transition-all duration-200"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <span className="font-mono text-[13px] font-semibold text-emerald-700 dark:text-emerald-400">
                        {rule.code}
                      </span>
                      <ArticleHeadingTag className="text-base sm:text-[17px] font-semibold text-slate-900 dark:text-white">
                        {rule.title}
                      </ArticleHeadingTag>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSectionCode(rule.code)}
                      aria-expanded={isOpen}
                      aria-label={
                        isOpen
                          ? `${rule.code} — ${tRules('hideArticles')}`
                          : `${rule.code} — ${tRules('readArticles', { count: rule.points.length })}`
                      }
                      className="w-7 h-7 rounded-lg border border-slate-300/80 dark:border-[#1c4b5e] bg-white/85 dark:bg-[#02232D] hover:bg-emerald-50 dark:hover:bg-[#082B39] text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-[#00ED64] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
                    {rule.summary}
                  </p>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.ul
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18 }}
                        className="divide-y divide-slate-200/75 dark:divide-[#163948] pt-2 border-t border-slate-200/75 dark:border-[#163948] overflow-hidden"
                      >
                        {rule.points.map((pt) => (
                          <li
                            key={pt}
                            className="flex items-start gap-2.5 text-sm leading-relaxed py-2.5 first:pt-1.5 last:pb-0 text-slate-700 dark:text-slate-300"
                          >
                            <CheckCircle2
                              className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400"
                              aria-hidden="true"
                            />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => toggleSectionCode(rule.code)}
                    aria-expanded={isOpen}
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    <span>
                      {isOpen
                        ? tRules('hideArticles')
                        : tRules('readArticles', { count: rule.points.length })}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </MotionCard>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-200/75 dark:border-[#163948] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[13px] text-slate-600 dark:text-slate-400">
            {tRules('readyToJoin')}
          </p>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/login"
              className="min-h-[40px] inline-flex items-center px-4 py-2 rounded-xl border border-slate-200/90 dark:border-[#1c4b5e] bg-white/95 dark:bg-[#02232D] text-[13px] font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#082B39] active:scale-[0.98] transition-all whitespace-nowrap"
            >
              {tNav('signIn')}
            </Link>
            <Link
              href="/signup-and-agreement"
              className="group min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 dark:from-[#00684A] dark:to-[#05875C] dark:hover:from-[#05875C] dark:hover:to-[#13AA52] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs shadow-emerald-600/20 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <span>{tNav('joinAmanah')}</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
