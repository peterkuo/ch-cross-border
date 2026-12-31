'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ch-cross-border",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CH",
    "jurisdiction": "Switzerland (ESTV / Cantonal Tax Authorities — DE, FR, IT Bilateral Treaties)",
    "taxYear": 2026,
    "effectiveFrom": "2024-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Eidgenössische Steuerverwaltung (ESTV) & Kantonales Steueramt Zürich",
    "officialUrl": "https://www.estv.admin.ch/estv/de/home/internationales-steuerrecht/international-laender.html",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Zurich",
    "sources": [
      "ESTV (estv.admin.ch) — Doppelbesteuerungsabkommen & Grenzgängerbesteuerung (DBA CH–DE Art. 15a: 4.5% cap & <= 60 non-return days; CH–FR 1983 Border Canton Accord: 0% CH tax, <= 45 days & <= 40% telework; CH–IT 2024 Treaty: <= 45 days & <= 25% telework)",
      "Kantonales Steueramt Zürich (zh.ch) — Merkblatt Quellenbesteuerung von Grenzgängern aus Deutschland (Formular Gre-1 / Gre-3, 4.5% cap & 60 non-return days)"
    ],
    "exclusions": [
      "Does not compute ordinary cantonal progressive Quellensteuer tariffs (e.g., ZH/BS/GE/TI tables A/B/C/H) when Grenzgänger status is lost or under the CH–IT 80% cantonal split",
      "Does not cover Canton Geneva (GE) CH–FR 1973 fiscal retrocession or non-border cantons outside the 1983 CH–FR Accord",
      "Does not replace official Formular Gre-1 / Gre-3 filings, cantonal rulings, or A1 social security certificates"
    ],
    "assumptions": [
      "All CHF salary and withholding calculations run in exact BigInt Rappen (CHF 1.00 = 100n) with HALF_UP rounding to CHF 0.01",
      "Tax treaty Grenzgänger compliance (statusValid) is evaluated strictly under bilateral tax treaties (DE <= 60d; FR_BORDER <= 45d & <= 40% telework; IT_BORDER <= 45d & <= 25% telework)",
      "EU Reg. 883/2004 (<25%) / Framework Agreement A1 (<50%) social security jurisdiction is reported independently and never overrides tax treaty statusValid"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ch-cross-border-2024-2026",
      "from": "2024-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ch2026"
    }
  ],
  "format": {
    "currency": "CHF",
    "moneyDigits": 2,
    "decimal": ".",
    "group": "'",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "residenceCountry",
      "type": "enum",
      "options": [
        "DE",
        "FR_BORDER",
        "IT_BORDER"
      ],
      "default": "DE",
      "privacy": "public",
      "required": true
    },
    {
      "id": "grossAnnualSalaryChf",
      "type": "money",
      "min": "1",
      "max": "5000000000",
      "default": "100000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "nonReturnDays",
      "type": "integer",
      "min": "0",
      "max": "365",
      "default": "20",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "teleworkPct",
      "type": "integer",
      "min": "0",
      "max": "100",
      "default": "0",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "a1Framework",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "deStandard",
      "kind": "official",
      "values": {
        "residenceCountry": "DE",
        "grossAnnualSalaryChf": "100000.00",
        "nonReturnDays": "20",
        "teleworkPct": "0",
        "a1Framework": "false"
      }
    },
    {
      "id": "deOver60",
      "kind": "official",
      "values": {
        "residenceCountry": "DE",
        "grossAnnualSalaryChf": "100000.00",
        "nonReturnDays": "61",
        "teleworkPct": "20",
        "a1Framework": "false"
      }
    },
    {
      "id": "frBorderTelework",
      "kind": "official",
      "values": {
        "residenceCountry": "FR_BORDER",
        "grossAnnualSalaryChf": "100000.00",
        "nonReturnDays": "30",
        "teleworkPct": "30",
        "a1Framework": "false"
      }
    },
    {
      "id": "itBorderExact",
      "kind": "official",
      "values": {
        "residenceCountry": "IT_BORDER",
        "grossAnnualSalaryChf": "90000.00",
        "nonReturnDays": "45",
        "teleworkPct": "25",
        "a1Framework": "false"
      }
    }
  ],
  "params": {
    "ch2026": {
      "zero": "0",
      "deNonReturnLimit": "60",
      "frNonReturnLimit": "45",
      "itNonReturnLimit": "45",
      "deTeleworkCapPct": "100",
      "frTeleworkCapPct": "40",
      "itTeleworkCapPct": "25",
      "deWithholdingRateBps": "450",
      "bpsDenominator": "10000",
      "euSocialStandardPct": "25",
      "euSocialA1LimitPct": "50"
    }
  },
  "nodes": [
    {
      "id": "isDE",
      "op": "logic.eq",
      "args": [
        "$in.residenceCountry",
        {
          "literal": "DE"
        }
      ]
    },
    {
      "id": "isFR",
      "op": "logic.eq",
      "args": [
        "$in.residenceCountry",
        {
          "literal": "FR_BORDER"
        }
      ]
    },
    {
      "id": "isIT",
      "op": "logic.eq",
      "args": [
        "$in.residenceCountry",
        {
          "literal": "IT_BORDER"
        }
      ]
    },
    {
      "id": "nonReturnLimitFrIt",
      "op": "logic.if",
      "args": [
        "$n.isFR",
        "$p.frNonReturnLimit",
        "$p.itNonReturnLimit"
      ]
    },
    {
      "id": "nonReturnLimitRaw",
      "op": "logic.if",
      "args": [
        "$n.isDE",
        "$p.deNonReturnLimit",
        "$n.nonReturnLimitFrIt"
      ]
    },
    {
      "id": "nonReturnLimit",
      "op": "math.add",
      "args": [
        "$n.nonReturnLimitRaw",
        "$p.zero"
      ]
    },
    {
      "id": "nonReturnOk",
      "op": "logic.lte",
      "args": [
        "$in.nonReturnDays",
        "$n.nonReturnLimit"
      ]
    },
    {
      "id": "nonReturnDiff",
      "op": "math.sub",
      "args": [
        "$n.nonReturnLimit",
        "$in.nonReturnDays"
      ]
    },
    {
      "id": "nonReturnRemaining",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.nonReturnDiff"
      ]
    },
    {
      "id": "nonReturnOverDiff",
      "op": "math.sub",
      "args": [
        "$in.nonReturnDays",
        "$n.nonReturnLimit"
      ]
    },
    {
      "id": "nonReturnExcess",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.nonReturnOverDiff"
      ]
    },
    {
      "id": "twCapItOrDe",
      "op": "logic.if",
      "args": [
        "$n.isIT",
        "$p.itTeleworkCapPct",
        "$p.deTeleworkCapPct"
      ]
    },
    {
      "id": "teleworkTaxCapRaw",
      "op": "logic.if",
      "args": [
        "$n.isFR",
        "$p.frTeleworkCapPct",
        "$n.twCapItOrDe"
      ]
    },
    {
      "id": "teleworkTaxCapPct",
      "op": "math.add",
      "args": [
        "$n.teleworkTaxCapRaw",
        "$p.zero"
      ]
    },
    {
      "id": "teleworkTaxOk",
      "op": "logic.lte",
      "args": [
        "$in.teleworkPct",
        "$n.teleworkTaxCapPct"
      ]
    },
    {
      "id": "statusValid",
      "op": "logic.and",
      "args": [
        "$n.nonReturnOk",
        "$n.teleworkTaxOk"
      ]
    },
    {
      "id": "deWithholdingRaw",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossAnnualSalaryChf",
        "$p.deWithholdingRateBps",
        "$p.bpsDenominator"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "deValid",
      "op": "logic.and",
      "args": [
        "$n.isDE",
        "$n.statusValid"
      ]
    },
    {
      "id": "frValid",
      "op": "logic.and",
      "args": [
        "$n.isFR",
        "$n.statusValid"
      ]
    },
    {
      "id": "withholdingCapKnown",
      "op": "logic.or",
      "args": [
        "$n.deValid",
        "$n.frValid"
      ]
    },
    {
      "id": "swissWithholdingRappenRaw",
      "op": "logic.if",
      "args": [
        "$n.deValid",
        "$n.deWithholdingRaw",
        "$p.zero"
      ]
    },
    {
      "id": "swissWithholdingRappen",
      "op": "math.add",
      "args": [
        "$n.swissWithholdingRappenRaw",
        "$p.zero"
      ]
    },
    {
      "id": "swissWithholdingRateBpsRaw",
      "op": "logic.if",
      "args": [
        "$n.deValid",
        "$p.deWithholdingRateBps",
        "$p.zero"
      ]
    },
    {
      "id": "swissWithholdingRateBps",
      "op": "math.add",
      "args": [
        "$n.swissWithholdingRateBpsRaw",
        "$p.zero"
      ]
    },
    {
      "id": "socialLimitPctRaw",
      "op": "logic.if",
      "args": [
        "$in.a1Framework",
        "$p.euSocialA1LimitPct",
        "$p.euSocialStandardPct"
      ]
    },
    {
      "id": "socialLimitPct",
      "op": "math.add",
      "args": [
        "$n.socialLimitPctRaw",
        "$p.zero"
      ]
    },
    {
      "id": "socialSecurityInCh",
      "op": "logic.lt",
      "args": [
        "$in.teleworkPct",
        "$n.socialLimitPct"
      ]
    }
  ],
  "outputs": [
    {
      "id": "statusValid",
      "ref": "$n.statusValid",
      "type": "boolean",
      "role": "primary"
    },
    {
      "id": "swissWithholdingRappen",
      "ref": "$n.swissWithholdingRappen",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "withholdingCapKnown",
      "ref": "$n.withholdingCapKnown",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "swissWithholdingRateBps",
      "ref": "$n.swissWithholdingRateBps",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "nonReturnLimit",
      "ref": "$n.nonReturnLimit",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "nonReturnOk",
      "ref": "$n.nonReturnOk",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "nonReturnRemaining",
      "ref": "$n.nonReturnRemaining",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "nonReturnExcess",
      "ref": "$n.nonReturnExcess",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "teleworkTaxCapPct",
      "ref": "$n.teleworkTaxCapPct",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "teleworkTaxOk",
      "ref": "$n.teleworkTaxOk",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "socialLimitPct",
      "ref": "$n.socialLimitPct",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "socialSecurityInCh",
      "ref": "$n.socialSecurityInCh",
      "type": "boolean",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "statusValid",
          "swissWithholdingRappen",
          "nonReturnRemaining",
          "socialSecurityInCh"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "O01",
      "O02",
      "O03",
      "O04",
      "O05",
      "O06",
      "O07",
      "O08",
      "O09",
      "O10",
      "O11",
      "O12",
      "O13",
      "O14",
      "O15",
      "O16",
      "O17",
      "O18",
      "O19",
      "O20",
      "O21",
      "O22",
      "O23",
      "O24",
      "O25",
      "O26",
      "O27",
      "O28",
      "O29",
      "O30",
      "O31",
      "O32",
      "O33",
      "O34"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
