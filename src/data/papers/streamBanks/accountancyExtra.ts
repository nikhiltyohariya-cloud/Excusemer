import { BoardPyqQuestion } from '../../commerceSciencePapers';

export const ACCOUNTANCY_EXTRA_PYQS: BoardPyqQuestion[] = [
  // 12 Additional Section A MCQs (Q13..Q24)
  {
    id: 'acc-q13',
    number: 13,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Partnership Fundamentals',
    prompt:
      'A partner withdraws ₹5,000 at the beginning of EVERY month throughout the year. Interest on drawings is charged @ 12% p.a. The average period used for calculating interest is:',
    options: ['5.5 months', '6 months', '6.5 months', '7.5 months'],
    correctOptionIndex: 2,
    explanation:
      'Average period = (Time left after 1st drawing + Time left after last drawing) / 2 = (12 + 1) / 2 = 6.5 months.',
  },
  {
    id: 'acc-q14',
    number: 14,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Change in Profit-Sharing Ratio',
    prompt:
      'If Workmen Compensation Reserve is ₹60,000 and an actual claim for Workmen Compensation is estimated at ₹45,000 at the time of reconstitution, the surplus credited to Partners’ Capital Accounts in old ratio is:',
    options: ['₹60,000', '₹45,000', '₹15,000', 'Zero'],
    correctOptionIndex: 2,
    explanation:
      '₹45,000 is transferred to Provision for Workmen Compensation Claim and the remaining surplus ₹15,000 is distributed among old partners in old ratio.',
  },
  {
    id: 'acc-q15',
    number: 15,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Admission of a Partner',
    prompt:
      'When a new partner brings cash for his share of Goodwill (Premium for Goodwill), it is distributed among the existing partners in their:',
    options: [
      'Old profit-sharing ratio',
      'New profit-sharing ratio',
      'Sacrificing ratio',
      'Capital ratio',
    ],
    correctOptionIndex: 2,
    explanation:
      'Premium for Goodwill compensates existing partners strictly in proportion to the share they sacrifice (Sacrificing Ratio).',
  },
  {
    id: 'acc-q16',
    number: 16,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Retirement & Death of a Partner',
    prompt:
      'P, Q, and R share profits in the ratio 5:3:2. Q retires and his share is taken over by P and R in the ratio 2:1. The Gaining Ratio of P and R is:',
    options: ['5 : 2', '2 : 1', '1 : 1', '3 : 2'],
    correctOptionIndex: 1,
    explanation:
      'Since P and R explicitly acquire Q’s share in the ratio 2:1, their gaining ratio is directly 2 : 1.',
  },
  {
    id: 'acc-q17',
    number: 17,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Dissolution of Partnership Firm',
    prompt:
      'On dissolution of a firm, an unrecorded asset (typewriter) worth ₹8,000 taken over by a creditor in full settlement of his claim of ₹10,000 requires:',
    options: [
      'Debit Realisation A/c ₹8,000',
      'Credit Realisation A/c ₹2,000',
      'No journal entry in the books of the firm',
      'Debit Creditors A/c ₹10,000',
    ],
    correctOptionIndex: 2,
    explanation:
      'When any asset (recorded or unrecorded) is accepted by a creditor in full settlement of a liability already transferred to Realisation A/c, no entry is passed.',
  },
  {
    id: 'acc-q18',
    number: 18,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Accounting for Share Capital',
    prompt:
      'According to Section 52(2) of the Companies Act, 2013, Securities Premium CANNOT be utilized for:',
    options: [
      'Issuing fully paid bonus shares to members',
      'Writing off preliminary expenses of the company',
      'Paying cash dividend to equity shareholders',
      'Buy-back of company’s own shares',
    ],
    correctOptionIndex: 2,
    explanation:
      'Securities Premium is a capital receipt restricted under Sec 52(2) and can never be distributed as cash dividend.',
  },
  {
    id: 'acc-q19',
    number: 19,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Accounting for Share Capital',
    prompt:
      'That part of Subscribed Capital which is called up ONLY in the event of winding up of the company is termed:',
    options: ['Capital Reserve', 'Reserve Capital', 'Authorised Capital', 'Nominal Capital'],
    correctOptionIndex: 1,
    explanation:
      'Reserve Capital is uncalled capital set aside by special resolution strictly for use during liquidation.',
  },
  {
    id: 'acc-q20',
    number: 20,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Issue of Debentures',
    prompt:
      'When debentures are issued as Collateral Security against a bank loan and the company chooses to pass an accounting entry, which account is DEBITED?',
    options: [
      'Bank A/c',
      'Bank Loan A/c',
      'Debenture Suspense A/c',
      'Discount on Issue of Debentures A/c',
    ],
    correctOptionIndex: 2,
    explanation:
      'Entry: Debenture Suspense A/c Dr. To __% Debentures A/c (both shown as deduction/addition under Long-Term Borrowings).',
  },
  {
    id: 'acc-q21',
    number: 21,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2024',
    chapter: 'Financial Statements of a Company',
    prompt:
      'Under Schedule III of the Companies Act, 2013, "Loose Tools" and "Stores & Spares" are shown under Current Assets -> Inventories, yet they are EXCLUDED while computing:',
    options: [
      'Total Assets to Debt Ratio',
      'Current Ratio & Quick Ratio',
      'Debt-Equity Ratio',
      'Proprietary Ratio',
    ],
    correctOptionIndex: 1,
    explanation:
      'CBSE guidelines explicitly exclude Loose Tools and Stores & Spares from Current Assets when calculating Current Ratio and Quick Ratio.',
  },
  {
    id: 'acc-q22',
    number: 22,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2025',
    chapter: 'Accounting Ratios',
    prompt:
      'If Debt-Equity Ratio is 2 : 1, conversion of ₹5,00,000 Debentures into Equity Shares will:',
    options: [
      'Increase Debt-Equity Ratio',
      'Decrease Debt-Equity Ratio',
      'Leave Debt-Equity Ratio unchanged',
      'Make Debt-Equity Ratio negative',
    ],
    correctOptionIndex: 1,
    explanation:
      'Conversion reduces Debt (numerator) and simultaneously increases Equity (denominator), sharply lowering the Debt-Equity Ratio.',
  },
  {
    id: 'acc-q23',
    number: 23,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE 2023',
    chapter: 'Cash Flow Statement',
    prompt:
      'Interest received on investments by a NON-FINANCIAL manufacturing enterprise is classified in Cash Flow Statement as:',
    options: [
      'Operating Activity',
      'Investing Activity',
      'Financing Activity',
      'Cash Equivalent',
    ],
    correctOptionIndex: 1,
    explanation:
      'For non-financial enterprises, interest/dividend received is a return on investments -> Investing Activity (whereas for financial enterprises it is Operating).',
  },
  {
    id: 'acc-q24',
    number: 24,
    section: 'A',
    type: 'mcq',
    marks: 1,
    pyqYear: 'CBSE SQP 2026',
    chapter: 'Cash Flow Statement',
    prompt:
      'Which of the following is treated as a "Cash and Cash Equivalent" under AS-3 (Revised)?',
    options: [
      'Long-term government bonds maturing in 5 years',
      'Current Investments / Marketable Securities readily convertible to cash within 3 months',
      'Bank Overdraft',
      'Trade Receivables due in 60 days',
    ],
    correctOptionIndex: 1,
    explanation:
      'Short-term highly liquid Marketable Securities / Current Investments maturing within 3 months are Cash Equivalents (Bank Overdraft is a Financing Activity).',
  },
  // 10 Additional Subjective / Journal / Ratio / Cash Flow PYQs (Q25..Q34)
  {
    id: 'acc-q25',
    number: 25,
    section: 'B',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2024',
    chapter: 'Partnership Fundamentals',
    prompt:
      'A, B, and C are partners sharing profits in 2:2:1. C is guaranteed a minimum profit of ₹1,00,000 p.a. Any deficiency is to be borne by A and B in the ratio 3:2. Net profit for the year ended 31st March 2025 was ₹4,00,000. Pass journal entry / show profit distribution in P&L Appropriation A/c.',
    explanation:
      'Compute C’s normal share (₹80,000), deficiency ₹20,000 borne ₹12,000 by A and ₹8,000 by B.',
    markingScheme: [
      'Initial distribution of ₹4,00,000 in 2:2:1 => A ₹1,60,000; B ₹1,60,000; C ₹80,000 (1 mark)',
      'Deficiency to C = ₹1,00,000 - ₹80,000 = ₹20,000 borne by A (3/5 = ₹12,000) and B (2/5 = ₹8,000) (1 mark)',
      'Final credited shares: A ₹1,48,000; B ₹1,52,000; C ₹1,00,000 (1 mark)',
    ],
    modelAnswer:
      'Normal shares in 2:2:1: A = ₹1,60,000; B = ₹1,60,000; C = ₹80,000. C’s deficiency = ₹1,00,000 - ₹80,000 = ₹20,000, shared by A and B in 3:2 (A bears ₹12,000; B bears ₹8,000). Final P&L Appropriation distribution: A’s Capital A/c ₹1,48,000; B’s Capital A/c ₹1,52,000; C’s Capital A/c ₹1,00,000.',
  },
  {
    id: 'acc-q26',
    number: 26,
    section: 'B',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2025',
    chapter: 'Partnership Fundamentals — Past Adjustments',
    prompt:
      'After closing the books on 31st March 2025, it was discovered that Interest on Capital @ 10% p.a. was omitted on fixed capitals of X (₹3,00,000) and Y (₹2,00,000). They share profits equally. Pass a single adjustment journal entry.',
    explanation:
      'Prepare Adjustment Table: Credit IOC (₹30,000 to X; ₹20,000 to Y), Debit total ₹50,000 equally (₹25,000 each) -> Net X Cr ₹5,000, Y Dr ₹5,000.',
    markingScheme: [
      'Adjustment Table showing IOC payable: X +₹30,000, Y +₹20,000 (Total ₹50,000) (1 mark)',
      'Debit firm’s loss of ₹50,000 equally: X -₹25,000, Y -₹25,000 => Net effect: X Cr ₹5,000; Y Dr ₹5,000 (1 mark)',
      'Entry (Fixed Capitals -> use Current A/cs): Y’s Current A/c Dr. ₹5,000 To X’s Current A/c ₹5,000 (1 mark)',
    ],
    modelAnswer:
      'Adjustment Table: IOC to be credited: X ₹30,000, Y ₹20,000 (Total ₹50,000). Firm’s resulting loss debited equally (1:1): X ₹25,000, Y ₹25,000. Net effect: X = +₹5,000 (Cr); Y = -₹5,000 (Dr). Since capitals are fixed, pass entry via Current Accounts: Y’s Current A/c Dr. ₹5,000 | To X’s Current A/c ₹5,000.',
  },
  {
    id: 'acc-q27',
    number: 27,
    section: 'C',
    type: 'subjective',
    marks: 3,
    pyqYear: 'CBSE 2024',
    chapter: 'Issue of Debentures (Other than Cash)',
    prompt:
      'Orion Ltd. purchased machinery worth ₹4,40,000 and took over creditors of ₹40,000 from Star Vendors at an agreed purchase consideration of ₹3,60,000. Payment was made by issuing 9% Debentures of ₹100 each at a discount of 10%. Pass necessary journal entries.',
    explanation:
      'Net assets = ₹4,00,000 > Purchase consideration ₹3,60,000 -> Capital Reserve ₹40,000; Number of debentures = 3,60,000 / 90 = 4,000.',
    markingScheme: [
      'Asset Purchase Entry: Machinery A/c Dr. ₹4,40,000 | To Creditors ₹40,000 | To Star Vendors ₹3,60,000 | To Capital Reserve ₹40,000 (1.5 marks)',
      'Number of Debentures = ₹3,60,000 / ₹90 = 4,000 debentures (0.5 mark)',
      'Issue Entry: Star Vendors Dr. ₹3,60,000 | Discount on Issue of Debentures Dr. ₹40,000 | To 9% Debentures ₹4,00,000 (1 mark)',
    ],
    modelAnswer:
      '1. Machinery A/c Dr. ₹4,40,000 | To Creditors A/c ₹40,000 | To Star Vendors ₹3,60,000 | To Capital Reserve A/c ₹40,000 (Net assets ₹4,00,000 exceed consideration ₹3,60,000). 2. No. of 9% Debentures = ₹3,60,000 / ₹90 = 4,000. Star Vendors Dr. ₹3,60,000 | Discount on Issue of Debentures A/c Dr. ₹40,000 | To 9% Debentures A/c ₹4,00,000.',
  },
  {
    id: 'acc-q28',
    number: 28,
    section: 'C',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2025',
    chapter: 'Issue of Debentures (Terms of Redemption)',
    prompt:
      'Pass journal entries for issue of debentures and writing off loss in the year of issue: Solar Ltd. issued 5,000, 8% Debentures of ₹100 each at a discount of 5%, redeemable at a premium of 10% after 5 years. The company has ₹40,000 in its Securities Premium balance.',
    explanation:
      'Total Loss on Issue = Discount (₹25,000) + Premium on Redemption (₹50,000) = ₹75,000; write off ₹40,000 from Securities Premium and ₹35,000 from Statement of P&L.',
    markingScheme: [
      'Bank A/c Dr. ₹4,75,000 | To Debenture Application & Allotment A/c ₹4,75,000 (1 mark)',
      'Debenture App & Allot Dr. ₹4,75,000 | Loss on Issue of Debentures Dr. ₹75,000 | To 8% Debentures ₹5,00,000 | To Premium on Redemption of Debentures ₹50,000 (1.5 marks)',
      'Securities Premium Dr. ₹40,000 | Statement of P&L Dr. ₹35,000 | To Loss on Issue of Debentures ₹75,000 (1.5 marks)',
    ],
    modelAnswer:
      '1. Bank A/c Dr. ₹4,75,000 | To Debenture Application & Allotment A/c ₹4,75,000. 2. Debenture App & Allot A/c Dr. ₹4,75,000 | Loss on Issue of Debentures A/c Dr. ₹75,000 (₹25,000 discount + ₹50,000 redemption premium) | To 8% Debentures A/c ₹5,00,000 | To Premium on Redemption of Debentures A/c ₹50,000. 3. Securities Premium A/c Dr. ₹40,000 | Statement of Profit & Loss Dr. ₹35,000 | To Loss on Issue of Debentures A/c ₹75,000.',
  },
  {
    id: 'acc-q29',
    number: 29,
    section: 'C',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2023',
    chapter: 'Death of a Partner',
    prompt:
      'A, B, and C share profits in 3:2:1. C died on 30th June 2024 (books close 31st March). C’s share of profit up to date of death is to be estimated on the basis of Sales. Last year’s sales were ₹12,00,000 with profit ₹2,40,000. Sales from 1st April 2024 to 30th June 2024 were ₹4,50,000. Calculate C’s share of profit and pass the journal entry (assuming A and B continue in 3:2).',
    explanation:
      'Profit margin = 20% of sales; interim profit = 20% of ₹4,50,000 = ₹90,000; C’s 1/6th share = ₹15,000 via P&L Suspense A/c.',
    markingScheme: [
      'Rate of Profit on Sales = (2,40,000 / 12,00,000) × 100 = 20% (1 mark)',
      'Firm’s Profit up to 30th June = 20% of ₹4,50,000 = ₹90,000; C’s share = 90,000 × (1/6) = ₹15,000 (1.5 marks)',
      'Journal Entry: Profit & Loss Suspense A/c Dr. ₹15,000 | To C’s Capital A/c ₹15,000 (1.5 marks)',
    ],
    modelAnswer:
      'Profit Ratio = (₹2,40,000 / ₹12,00,000) × 100 = 20%. Estimated profit from 1 April to 30 June 2024 = 20% × ₹4,50,000 = ₹90,000. C’s share (1/6) = ₹15,000. Since remaining partners’ ratio (3:2) is unchanged, debit P&L Suspense A/c: Profit & Loss Suspense A/c Dr. ₹15,000 | To C’s Capital A/c ₹15,000.',
  },
  {
    id: 'acc-q30',
    number: 30,
    section: 'C',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2025',
    chapter: 'Financial Statements of a Company',
    prompt:
      'State the Major Head and Sub-Head under which the following items are presented in the Balance Sheet of a Company as per Schedule III, Part I of the Companies Act, 2013: (i) Mining Rights, (ii) Unpaid Dividend, (iii) Provision for Tax, (iv) Calls-in-Arrears.',
    explanation:
      'Classify each item strictly per Schedule III Part I headings.',
    markingScheme: [
      '(i) Mining Rights -> Non-Current Assets | Property, Plant & Equipment and Intangible Assets — Intangible Assets (1 mark)',
      '(ii) Unpaid Dividend -> Current Liabilities | Other Current Liabilities (1 mark)',
      '(iii) Provision for Tax -> Current Liabilities | Short-Term Provisions (1 mark)',
      '(iv) Calls-in-Arrears -> Shareholders’ Funds | Subscribed Capital (deducted from Subscribed but not fully paid-up capital) (1 mark)',
    ],
    modelAnswer:
      '(i) Mining Rights: Major Head — Non-Current Assets; Sub-Head — Property, Plant & Equipment and Intangible Assets (Intangible Assets). (ii) Unpaid Dividend: Major Head — Current Liabilities; Sub-Head — Other Current Liabilities. (iii) Provision for Tax: Major Head — Current Liabilities; Sub-Head — Short-Term Provisions. (iv) Calls-in-Arrears: Major Head — Shareholders’ Funds; Sub-Head — Share Capital (shown by way of deduction from Subscribed but not fully paid-up capital in Notes to Accounts).',
  },
  {
    id: 'acc-q31',
    number: 31,
    section: 'C',
    type: 'subjective',
    marks: 4,
    pyqYear: 'CBSE 2024',
    chapter: 'Accounting Ratios',
    prompt:
      'Calculate Return on Investment (ROI) from the following data: Net Profit after Interest and Tax = ₹4,20,000; Tax Rate = 30%; 10% Long-Term Debentures = ₹6,00,000; Shareholders’ Funds = ₹14,00,000.',
    explanation:
      'Gross up Profit After Tax (4,20,000 / 0.70 = 6,00,000), add Debenture Interest (60,000) to get PBIT = ₹6,60,000; Capital Employed = ₹20,00,000.',
    markingScheme: [
      'Profit Before Tax (PBT) = ₹4,20,000 / (1 - 0.30) = ₹6,00,000 (1 mark)',
      'PBIT = PBT + Interest on Debentures = ₹6,00,000 + ₹60,000 = ₹6,60,000 (1 mark)',
      'Capital Employed = Shareholders’ Funds + Long-Term Debt = ₹14,00,000 + ₹6,00,000 = ₹20,00,000 (1 mark)',
      'ROI = (6,60,000 / 20,00,000) × 100 = 33% (1 mark)',
    ],
    modelAnswer:
      'Profit Before Tax = ₹4,20,000 × (100/70) = ₹6,00,000. Interest on 10% Debentures = 10% of ₹6,00,000 = ₹60,000. Profit Before Interest & Tax (PBIT) = ₹6,00,000 + ₹60,000 = ₹6,60,000. Capital Employed = ₹14,00,000 + ₹6,00,000 = ₹20,00,000. ROI = (PBIT / Capital Employed) × 100 = (6,60,000 / 20,00,000) × 100 = 33%.',
  },
  {
    id: 'acc-q32',
    number: 32,
    section: 'D',
    type: 'subjective',
    marks: 6,
    pyqYear: 'CBSE 2025',
    chapter: 'Admission of a Partner',
    prompt:
      'A and B share profits in 3:2 with Capitals ₹4,00,000 and ₹3,00,000 respectively. C is admitted for 1/5th share and brings ₹2,50,000 as Capital and ₹60,000 as his share of Goodwill. On admission: (i) Building (₹5,00,000) appreciated by 10%; (ii) Provision for Doubtful Debts increased by ₹10,000; (iii) Creditors of ₹15,000 are no longer payable. Calculate Revaluation Profit and Partners’ closing capitals.',
    explanation:
      'Compute Revaluation Profit (+₹50,000 - ₹10,000 + ₹15,000 = ₹55,000) distributed in 3:2 and Goodwill ₹60,000 in 3:2.',
    markingScheme: [
      'Revaluation A/c: Cr Building +₹50,000, Creditors +₹15,000; Dr PDD ₹10,000 => Profit = ₹55,000 (A ₹33,000; B ₹22,000) (2 marks)',
      'Goodwill ₹60,000 credited in sacrificing ratio 3:2 => A ₹36,000; B ₹24,000 (2 marks)',
      'Closing Capitals: A = ₹4,69,000; B = ₹3,46,000; C = ₹2,50,000 (2 marks)',
    ],
    modelAnswer:
      'Revaluation A/c: Gains = Building ₹50,000 + Creditors written back ₹15,000 = ₹65,000; Loss = PDD ₹10,000. Net Revaluation Profit = ₹55,000 (A: ₹33,000; B: ₹22,000). Sacrificing Ratio = 3:2, so Goodwill ₹60,000 -> A ₹36,000; B ₹24,000. Closing Capital Balances: A = 4,00,000 + 33,000 + 36,000 = ₹4,69,000; B = 3,00,000 + 22,000 + 24,000 = ₹3,46,000; C = ₹2,50,000.',
  },
  {
    id: 'acc-q33',
    number: 33,
    section: 'E',
    type: 'subjective',
    marks: 6,
    pyqYear: 'CBSE 2024',
    chapter: 'Dissolution of Partnership Firm',
    prompt:
      'Pass journal entries for the following transactions on dissolution of firm X and Y (sharing equally) after assets and liabilities have been transferred to Realisation A/c: (i) X agreed to pay off his wife’s loan of ₹40,000; (ii) Total debtors ₹80,000: ₹20,000 proved bad and rest realized at 10% discount; (iii) Y was paid ₹12,000 remuneration to bear all realisation expenses, actual expenses of ₹15,000 were paid by the firm.',
    explanation:
      'Apply CBSE dissolution journal rules cleanly for third-party spouse loan, net debtor realization (₹54,000), and agreed remuneration vs excess expenses borne by partner.',
    markingScheme: [
      '(i) Realisation A/c Dr. ₹40,000 | To X’s Capital A/c ₹40,000 (2 marks)',
      '(ii) Remaining debtors ₹60,000 less 10% = ₹54,000 -> Bank A/c Dr. ₹54,000 | To Realisation A/c ₹54,000 (2 marks)',
      '(iii) Realisation A/c Dr. ₹12,000 To Y’s Capital ₹12,000; AND Y’s Capital A/c Dr. ₹15,000 To Bank A/c ₹15,000 (2 marks)',
    ],
    modelAnswer:
      '(i) Realisation A/c Dr. ₹40,000 | To X’s Capital A/c ₹40,000 (wife’s loan is a third-party liability assumed by X). (ii) Bank A/c Dr. ₹54,000 | To Realisation A/c ₹54,000 [Good debtors ₹60,000 × 90%]. (iii) (a) Realisation A/c Dr. ₹12,000 | To Y’s Capital A/c ₹12,000 (remuneration allowed); (b) Y’s Capital A/c Dr. ₹15,000 | To Bank A/c ₹15,000 (expenses paid by firm on Y’s behalf).',
  },
  {
    id: 'acc-q34',
    number: 34,
    section: 'E',
    type: 'subjective',
    marks: 6,
    pyqYear: 'CBSE SQP 2026',
    chapter: 'Cash Flow Statement',
    prompt:
      'Calculate Cash Flow from Operating Activities from the following information of Crest Ltd.: Net Profit before Tax & Extraordinary Items = ₹5,40,000; Depreciation on Machinery = ₹80,000; Goodwill Amortised = ₹30,000; Loss on Sale of Furniture = ₹20,000; Interest Received on Investments = ₹45,000; Increase in Trade Receivables = ₹60,000; Increase in Trade Payables = ₹40,000; Decrease in Inventory = ₹25,000; Income Tax Paid = ₹1,10,000.',
    explanation:
      'Adjust non-cash/non-operating items to get Operating Profit before WC changes (₹6,25,000), apply WC adjustments (+₹5,000), and deduct tax paid (₹1,10,000).',
    markingScheme: [
      'Operating Profit before WC Changes: ₹5,40,000 + Dep ₹80,000 + Goodwill ₹30,000 + Loss ₹20,000 - Int. Recd ₹45,000 = ₹6,25,000 (2.5 marks)',
      'Working Capital Changes: - Inc. TR ₹60,000 + Inc. TP ₹40,000 + Dec. Inv ₹25,000 = +₹5,000 => Cash Generated = ₹6,30,000 (2 marks)',
      'Less Income Tax Paid ₹1,10,000 => Net Cash Flow from Operating Activities = ₹5,20,000 (1.5 marks)',
    ],
    modelAnswer:
      'Net Profit before Tax = ₹5,40,000. Add Non-Cash/Non-Operating Expenses: Depreciation (+₹80,000) + Goodwill Amortised (+₹30,000) + Loss on Sale of Furniture (+₹20,000) = ₹6,70,000. Less Non-Operating Income: Interest Received (-₹45,000) => Operating Profit before Working Capital Changes = ₹6,25,000. Add/Less WC Changes: Decrease in Inventory (+₹25,000) + Increase in Trade Payables (+₹40,000) - Increase in Trade Receivables (₹60,000) => Cash Generated from Operations = ₹6,30,000. Less Income Tax Paid (₹1,10,000) => Net Cash Flow from Operating Activities = ₹5,20,000.',
  },
];
