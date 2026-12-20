export interface TemplateRow {
  zh: string;
  en: string;
  valueZh: string;
  valueEn: string;
  gap?: boolean;
}

export interface TemplateBlock {
  titleZh: string;
  titleEn: string;
  rows: TemplateRow[];
}

export interface FieldGroup {
  zh: string;
  en: string;
  items: { zh: string; en: string }[];
}

export interface SummaryTemplate {
  id: "property" | "ec" | "sme" | "pi";
  zh: string;
  en: string;
  whyZh: string;
  whyEn: string;
  referZh: string;
  referEn: string;
  termsZh: string;
  termsEn: string;
  blocks: TemplateBlock[];
  fields: FieldGroup[];
}

export const TEMPLATES: SummaryTemplate[] = [
  {
    id: "property",
    zh: "財產",
    en: "Property",
    whyZh: "公開做法是先看誰投保、保期、每座樓的保額，再用 COPE：建築、佔用、防護、周邊。Chubb 澳洲的收件清單和新加坡風險問卷，以及 ACORD 140，都是這四塊。",
    whyEn: "Public practice starts with who is insured, the period and the values at each site, then COPE: construction, occupancy, protection and exposure. That is the shape of Chubb’s Australia submission checklist, its Singapore risk questionnaire, and ACORD 140.",
    referZh: "木結構、沒有花灑、保額未分清是全數還是份額，這張示範要轉介。空白不當成沒有問題。",
    referEn: "Timber, no sprinklers, and an unclear 100% versus share, so this sample is a referral. A blank is not treated as a clean risk.",
    termsZh: "方向只是示範：重置價值、火險保單常用除外、先要勘察才可以談條款。這不是報價，也不是出 call。",
    termsEn: "Direction only: reinstatement basis, usual fire-policy exclusions, and a survey before terms. This is not a quote and not a call.",
    blocks: [
      {
        titleZh: "這一張先看",
        titleEn: "Read this first",
        rows: [
          { zh: "帳戶", en: "Account", valueZh: "海港燈貿易（虛構）", valueEn: "Harbourlight Trading (fictional)" },
          { zh: "保期", en: "Period", valueZh: "2027年1月1日至12月31日", valueEn: "1 Jan 2027 to 31 Dec 2027" },
          { zh: "來源", en: "Source", valueZh: "經紀 · 太平洋（虛構）", valueEn: "Producer · Pacific Cover (fictional)" },
          { zh: "地點", en: "Location", valueZh: "葵涌貨倉一座", valueEn: "One warehouse, Kwai Chung" },
          { zh: "保額", en: "Limit", valueZh: "HK$6,200萬，未分樓宇／存貨／營業中斷", valueEn: "HK$62m, not split into building, stock and business interruption", gap: true },
          { zh: "全數還是份額", en: "100% or a share", valueZh: "電郵寫全數，不是份額", valueEn: "Email says 100% of the exposure, not a share" },
        ],
      },
      {
        titleZh: "建築、佔用、防護、周邊",
        titleEn: "Construction, occupancy, protection, exposure",
        rows: [
          { zh: "佔用", en: "Occupancy", valueZh: "乾貨倉", valueEn: "Dry-goods warehouse" },
          { zh: "建築", en: "Construction", valueZh: "木", valueEn: "Timber" },
          { zh: "消防", en: "Fire protection", valueZh: "沒有花灑", valueEn: "No sprinklers" },
          { zh: "落成年份、樓層、面積", en: "Year built, storeys, area", valueZh: "未寫明", valueEn: "Not stated", gap: true },
          { zh: "相鄰風險", en: "Neighbours", valueZh: "未寫明", valueEn: "Not stated", gap: true },
          { zh: "五年損失", en: "Five-year losses", valueZh: "未寫明", valueEn: "Not stated", gap: true },
        ],
      },
    ],
    fields: [
      { zh: "合約抬頭", en: "Contract heading", items: [
        { zh: "投保人法律名稱", en: "Legal name of the insured" },
        { zh: "保期與起保日", en: "Period and inception" },
        { zh: "新保或續保、上一張保單", en: "New or renewal, and the expiring contract" },
        { zh: "司法地區與適用法律", en: "Jurisdiction and governing law" },
        { zh: "經紀或直接", en: "Producer or direct" },
      ]},
      { zh: "每座樓的保額", en: "Values at each site", items: [
        { zh: "地址逐座列出", en: "Address of every building" },
        { zh: "樓宇、內容、存貨、租金、營業中斷分開", en: "Building, contents, stock, rent and business interruption split" },
        { zh: "總保額，以及是重置還是賠償價值", en: "Total insured value, and reinstatement or indemnity" },
        { zh: "免賠額、分項限額", en: "Deductibles and sublimits" },
        { zh: "全數風險還是公司份額", en: "100% of the risk, or this company's share" },
      ]},
      { zh: "建築", en: "Construction", items: [
        { zh: "結構、外牆、樓板、屋頂", en: "Frame, walls, floors and roof" },
        { zh: "落成年份、層數、面積", en: "Year built, storeys and floor area" },
        { zh: "電線、水管、暖通、屋頂的更新年份", en: "Year of wiring, plumbing, HVAC and roof updates" },
        { zh: "有沒有發泡膠或鋁複合板", en: "Expanded polystyrene or aluminium composite panels" },
      ]},
      { zh: "佔用", en: "Occupancy", items: [
        { zh: "現場實際做什麼，不是公司宣傳", en: "What actually happens on site, not the marketing line" },
        { zh: "租戶、空置、危險工序、堆貨高度", en: "Tenants, vacancy, hazardous processes and storage height" },
      ]},
      { zh: "防護", en: "Protection", items: [
        { zh: "花灑種類和覆蓋百分比", en: "Sprinkler type and percent of the building covered" },
        { zh: "警報有沒有中央監察", en: "Whether the alarm is centrally monitored" },
        { zh: "消防栓、消防局距離、保安", en: "Hydrant, fire-station distance and security" },
        { zh: "最近一次檢查", en: "Date of the last inspection" },
      ]},
      { zh: "周邊與營業中斷", en: "Exposure and business interruption", items: [
        { zh: "四邊建築物和距離", en: "What stands on each side, and how far" },
        { zh: "戶外可燃物、水浸、風、地震", en: "External combustibles, flood, wind and quake" },
        { zh: "賠償期、毛利還是營業額", en: "Indemnity period, and gross profit or revenue" },
        { zh: "單一客戶或供應商佔收入幾多", en: "Share of revenue on one customer or supplier" },
        { zh: "重建要幾耐、別處能不能繼續生產", en: "Rebuild time, and whether production can move" },
      ]},
      { zh: "損失與文件", en: "Losses and papers", items: [
        { zh: "五年損失，最好是保險公司信箋", en: "Five-year losses, preferably on insurer paper" },
        { zh: "大額賠案之後改了什麼", en: "What changed after a large loss" },
        { zh: "勘察、照片、平面圖、花灑圖", en: "Survey, photos, site plan and sprinkler plan" },
      ]},
    ],
  },
  {
    id: "ec",
    zh: "僱員補償",
    en: "Employees' compensation",
    whyZh: "香港保監局有投保表格範本。保險公司普遍要：僱主、業務、按工種分的人數和全年收入、工資證明、索償紀錄。Chubb 香港和 QBE 香港的公開表格都是這個骨架。收入按《僱員補償條例》計，包括佣金、花紅、津貼，不只是底薪。",
    whyEn: "The Hong Kong Insurance Authority published a proposal-form template. Carriers generally ask for the employer, the business, headcount and annual earnings by occupation, wage evidence, and claims. Chubb Hong Kong and QBE Hong Kong public forms follow that shape. Earnings under the Employees' Compensation Ordinance include commission, bonus and allowances, not basic salary alone.",
    referZh: "高空、外判、收入沒有強積金或稅表支持，這張示範要人看過先可以出 call。",
    referEn: "Work at height, subcontracting, and earnings with no MPF or tax support. A person should look before a call.",
    termsZh: "方向只是示範：按申報收入計算、工種要分開、法定責任以外的普通法風險要另註。這不是承保。",
    termsEn: "Direction only: rate on declared earnings, occupations kept separate, and common-law exposure noted beside the statutory cover. This is not a decision to bind.",
    blocks: [
      {
        titleZh: "這一張先看",
        titleEn: "Read this first",
        rows: [
          { zh: "僱主", en: "Employer", valueZh: "北角膳食（虛構）", valueEn: "Northpoint Catering (fictional)" },
          { zh: "保期", en: "Period", valueZh: "2026年4月1日至2027年3月31日", valueEn: "1 Apr 2026 to 31 Mar 2027" },
          { zh: "來源", en: "Source", valueZh: "經紀", valueEn: "Producer" },
          { zh: "業務", en: "Business", valueZh: "員工飯堂", valueEn: "Staff canteen" },
          { zh: "人數／全年收入", en: "Headcount / earnings", valueZh: "42 人 · HK$840萬", valueEn: "42 people · HK$8.4m" },
          { zh: "工資證明", en: "Wage evidence", valueZh: "未附強積金或稅表", valueEn: "No MPF or tax record attached", gap: true },
        ],
      },
      {
        titleZh: "工種與損失",
        titleEn: "Occupations and losses",
        rows: [
          { zh: "工種", en: "Occupation", valueZh: "只寫了膳食，沒有文職和外勤分開", valueEn: "Catering only. Clerical and outdoor are not split.", gap: true },
          { zh: "工作地點", en: "Places of work", valueZh: "未寫明有幾多個地盤", valueEn: "Number of sites not stated", gap: true },
          { zh: "高空、密閉空間、外判", en: "Height, confined space, subcontract", valueZh: "未寫明", valueEn: "Not stated", gap: true },
          { zh: "賠付率", en: "Loss ratio", valueZh: "72%，在風險上三年", valueEn: "72%, three years on risk" },
          { zh: "大額賠案", en: "Large losses", valueZh: "1 宗", valueEn: "1" },
        ],
      },
    ],
    fields: [
      { zh: "僱主", en: "Employer", items: [
        { zh: "法律名稱和商業登記", en: "Legal name and business registration" },
        { zh: "地址，以及每一個工作地點的用途", en: "Address, and the occupancy of every workplace" },
        { zh: "實際業務，不是只寫一個行業代碼", en: "What the business does, not only a trade code" },
      ]},
      { zh: "按工種分開", en: "Split by occupation", items: [
        { zh: "文職、推銷、司機、工場、地盤各自一行", en: "One line each for clerical, sales, drivers, workshop and site" },
        { zh: "全職和兼職分開", en: "Full time and part time split" },
        { zh: "人數", en: "Headcount" },
        { zh: "估計全年收入：薪金、佣金、花紅、超時、津貼", en: "Estimated annual earnings: salary, commission, bonus, overtime, allowances" },
        { zh: "上一年實際人數和實際收入", en: "Last year's actual headcount and actual earnings" },
      ]},
      { zh: "證明與風險", en: "Evidence and hazard", items: [
        { zh: "強積金、稅表或帳目", en: "MPF, tax return or accounts" },
        { zh: "外勤、高空、密閉空間、熱工作", en: "Work away, height, confined space and hot work" },
        { zh: "總承建還是分判、有沒有借用員工", en: "Principal or subcontractor, and any labour hire" },
        { zh: "相關經驗或牌照", en: "Relevant experience or licences" },
      ]},
      { zh: "索償", en: "Claims", items: [
        { zh: "至少三年，最好五年，並有前保司書面紀錄", en: "At least three years, preferably five, with the prior insurer's written record" },
        { zh: "死亡、傷殘、普通法分開看", en: "Fatal, disability and common-law claims read separately" },
      ]},
    ],
  },
  {
    id: "sme",
    zh: "中小企套餐",
    en: "SME package",
    whyZh: "套餐不是一條線。Zurich 公開的 Commercial Combined 把物質損失、營業中斷、公眾責任、產品責任、僱員責任放在同一張單，再加可選項目。核保要先知道行業、營業額、有幾多個地點、要哪幾節。",
    whyEn: "A package is not one line. Zurich’s public Commercial Combined puts material damage, business interruption, public liability, products and employers’ liability on one contract, plus options. Underwriting starts with the trade, turnover, how many locations, and which sections are wanted.",
    referZh: "店舖有未持牌危險品。套餐裡面的財產節要轉介。公眾責任的限額電郵沒有寫。",
    referEn: "The shop has unlicensed hazardous goods. The property section of the package is a referral. The email does not state a public-liability limit.",
    termsZh: "方向只是示範：危險品除外或先持牌、營業中斷要另報毛利、公眾責任用標準限額直到電郵寫明。這不是出單。",
    termsEn: "Direction only: hazardous goods excluded or licensed first, business interruption needs its own gross profit, and public liability stays on a standard limit until the email states one. This is not issuing a policy.",
    blocks: [
      {
        titleZh: "這一張先看",
        titleEn: "Read this first",
        rows: [
          { zh: "帳戶", en: "Account", valueZh: "金里雜貨（虛構）", valueEn: "Golden Lane Provisions (fictional)" },
          { zh: "保期", en: "Period", valueZh: "未寫明", valueEn: "Not stated", gap: true },
          { zh: "來源", en: "Source", valueZh: "經紀", valueEn: "Producer" },
          { zh: "行業", en: "Trade", valueZh: "乾貨零售，舖後有倉", valueEn: "Dry-goods retail, with a back store" },
          { zh: "要保的節", en: "Sections wanted", valueZh: "電郵只寫了套餐，沒有逐節", valueEn: "The email says package, not section by section", gap: true },
          { zh: "營業額／地點數", en: "Turnover / locations", valueZh: "未寫明", valueEn: "Not stated", gap: true },
        ],
      },
      {
        titleZh: "舖和責任",
        titleEn: "Premises and liability",
        rows: [
          { zh: "佔用", en: "Occupancy", valueZh: "混合", valueEn: "Mixed" },
          { zh: "危險品", en: "Hazardous goods", valueZh: "有，800 公斤，沒有牌", valueEn: "Yes, 800 kg, not licensed" },
          { zh: "財產保額", en: "Property limit", valueZh: "HK$800萬", valueEn: "HK$8m" },
          { zh: "公眾責任限額", en: "Public liability limit", valueZh: "未寫明", valueEn: "Not stated", gap: true },
          { zh: "外判或熱工作", en: "Contracting or hot work", valueZh: "未寫明", valueEn: "Not stated", gap: true },
        ],
      },
    ],
    fields: [
      { zh: "這盤生意", en: "The business", items: [
        { zh: "法律名稱、行業、實際在做什麼", en: "Legal name, trade, and what they actually do" },
        { zh: "營業額，以及有沒有超過套餐胃口", en: "Turnover, and whether it sits inside package appetite" },
        { zh: "地點數目，有沒有多過一舖", en: "How many locations" },
        { zh: "員工人數", en: "Employee count" },
      ]},
      { zh: "要哪幾節", en: "Which sections", items: [
        { zh: "物質損失", en: "Material damage" },
        { zh: "營業中斷", en: "Business interruption" },
        { zh: "公眾責任和產品責任", en: "Public and products liability" },
        { zh: "僱員責任或僱員補償", en: "Employers' liability or employees' compensation" },
        { zh: "金錢、玻璃、忠誠、法律開支等可選", en: "Money, glass, fidelity, legal expenses and other options" },
      ]},
      { zh: "舖的風險", en: "Premises hazard", items: [
        { zh: "每舖的 COPE 簡表", en: "A short COPE sheet for each premises" },
        { zh: "危險品：種類、數量、有沒有牌", en: "Hazardous goods: type, quantity, licence" },
        { zh: "熱工作、離舖工作", en: "Hot work and work away" },
      ]},
      { zh: "損失", en: "Losses", items: [
        { zh: "按節分開的損失，不是一筆總數", en: "Losses by section, not one combined number" },
      ]},
    ],
  },
  {
    id: "pi",
    zh: "專業責任",
    en: "Professional liability",
    whyZh: "AIG 新加坡指定專業的公開投保書，要的是業務占比、分地區的收費、最大的幾張合約、索償基準、追溯日，以及五年損失。不是只看一個總保額。",
    whyEn: "AIG Singapore’s public specified-professions proposal asks for the mix of work, fees by territory, the largest contracts, claims-made basis, the retroactive date, and five-year losses. A single limit is not enough.",
    referZh: "有手稿延伸，措辭未覆核，追溯日未提供。這張示範要轉介，不可以當標準措辭出 call。",
    referEn: "There is a manuscript extension, the wording is not reviewed, and no retroactive date was given. This sample is a referral. It cannot go out as standard wording.",
    termsZh: "方向只是示範：索償基準、標準專業責任措辭、美國收費未寫明就先除外。這不是報價。",
    termsEn: "Direction only: claims-made, standard professional-liability wording, and a US-fees exclusion until that income is stated. This is not a quote.",
    blocks: [
      {
        titleZh: "這一張先看",
        titleEn: "Read this first",
        rows: [
          { zh: "公司", en: "Firm", valueZh: "明燈顧問（虛構）", valueEn: "Lantern Advisory (fictional)" },
          { zh: "保期", en: "Period", valueZh: "2026年4月1日至2027年3月31日", valueEn: "1 Apr 2026 to 31 Mar 2027" },
          { zh: "來源", en: "Source", valueZh: "經紀 · 北風（虛構）", valueEn: "Producer · Northwind (fictional)" },
          { zh: "專業", en: "Profession", valueZh: "管理顧問", valueEn: "Management consultant" },
          { zh: "限額", en: "Limit", valueZh: "HK$1,000萬", valueEn: "HK$10m" },
          { zh: "收費按服務拆開", en: "Fees by service", valueZh: "未寫明", valueEn: "Not stated", gap: true },
        ],
      },
      {
        titleZh: "措辭和舊單",
        titleEn: "Wording and the expiring cover",
        rows: [
          { zh: "索償基準", en: "Claims-made", valueZh: "有", valueEn: "Yes" },
          { zh: "追溯日", en: "Retroactive date", valueZh: "未提供", valueEn: "Not given", gap: true },
          { zh: "過往連續性", en: "Prior continuity", valueZh: "未提供", valueEn: "Not given", gap: true },
          { zh: "手稿", en: "Manuscript", valueZh: "有延伸，措辭未覆核", valueEn: "Extension requested, wording not reviewed" },
          { zh: "美國或加拿大收費", en: "US or Canada fees", valueZh: "未寫明", valueEn: "Not stated", gap: true },
          { zh: "五年損失", en: "Five-year losses", valueZh: "未附損失清單", valueEn: "No loss run attached", gap: true },
        ],
      },
    ],
    fields: [
      { zh: "公司", en: "The firm", items: [
        { zh: "名稱、成立日期、網址", en: "Name, date established and website" },
        { zh: "專業團體", en: "Professional body" },
        { zh: "開業不足兩年就要商業計劃", en: "A business plan if established for under two years" },
      ]},
      { zh: "做什麼、收多少", en: "Work and fees", items: [
        { zh: "每一類服務佔收費的百分比", en: "Percent of fees by service" },
        { zh: "本年、上年、明年估計收費", en: "Current, prior and next-year fees" },
        { zh: "本地、美國及加拿大、其他地區分開", en: "Home, United States and Canada, and elsewhere" },
        { zh: "最大的五張合約：客戶、服務、收入", en: "Five largest contracts: client, service, fee" },
        { zh: "外判給別人的比例", en: "Share of work subcontracted" },
        { zh: "有沒有書面合約", en: "Whether clients are on written contracts" },
      ]},
      { zh: "保障基礎", en: "Basis of cover", items: [
        { zh: "索償發生制，以及追溯日", en: "Claims-made, and the retroactive date" },
        { zh: "有沒有空檔或斷層", en: "Any gap in prior cover" },
        { zh: "上一張單的公司、保期、限額、免賠、保費", en: "Prior insurer, period, limit, deductible and premium" },
        { zh: "手稿或非標準措辭有沒有人覆核", en: "Whether any manuscript wording has been reviewed" },
      ]},
      { zh: "損失", en: "Losses", items: [
        { zh: "五年已計提的損失清單", en: "Five years of currently valued loss runs" },
        { zh: "已知但未正式索償的情況", en: "Circumstances that are known but not yet a claim" },
      ]},
    ],
  },
];
