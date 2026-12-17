/* StableReady — stablecoin AML/sanctions readiness pack (core engine).
   Guided readiness assessment against PROPOSED FinCEN/OFAC AML/CFT and
   sanctions program requirements for permitted payment stablecoin issuers
   under the GENIUS Act framework (effective 2027-01-18, as provided in the
   product brief). This is a readiness/documentation aid based on proposed
   rules. It is NOT legal advice, NOT a compliance certification, and does
   not screen wallets or counterparties: the screening data provider is the
   buyer's own. Works in browser (window.StableReady) and Node. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.StableReady = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var DISCLAIMER = "Readiness/documentation aid based on PROPOSED FinCEN/OFAC rules for permitted " +
    "payment stablecoin issuers. Not legal advice and not a compliance certification. Final rules may " +
    "differ; confirm obligations with qualified counsel. Wallet/counterparty screening data and " +
    "decisions remain with your own screening provider and compliance team.";
  var EFFECTIVE_DATE = "2027-01-18";

  /* ---------------- domains & questionnaire ----------------
     Answer scale: 0 = not started, 1 = planned / draft,
     2 = implemented, 3 = implemented and tested with evidence. */
  var ANSWER_SCALE = [
    { value: 0, label: "Not started" },
    { value: 1, label: "Planned / draft" },
    { value: 2, label: "Implemented" },
    { value: 3, label: "Implemented + tested, evidence on file" }
  ];

  function q(id, text, weight, critical, evidence, fix) {
    return { id: id, text: text, weight: weight, critical: !!critical, evidence: evidence, fix: fix };
  }

  var DOMAINS = [
    { id: "aml", name: "AML program & CIP/CDD", weight: 20,
      blurb: "Risk-based AML/CFT program, customer identification and due diligence.",
      concepts: ["aml program", "risk assessment", "customer identification", "cip", "cdd", "beneficial owner", "edd", "enhanced due diligence", "bsa officer", "compliance officer", "training", "independent testing"],
      questions: [
        q("aml-program", "A written, board-approved, risk-based AML/CFT program tailored to stablecoin issuance/redemption exists.", 3, true, "Board-approved AML program document with approval minutes.", "Draft the risk-based AML/CFT program, have the board approve it, and record the approval in minutes."),
        q("aml-risk-assessment", "A documented ML/TF risk assessment covers products, customers, geographies and delivery channels.", 3, true, "Dated risk assessment with methodology and residual-risk rating.", "Complete a documented ML/TF risk assessment across product, customer, geography and channel."),
        q("aml-cip", "CIP verifies identity of customers who issue/redeem directly (name, DOB, address, ID) before or promptly after account opening.", 3, true, "CIP procedure plus sampled verification records.", "Implement CIP for direct issuance/redemption customers with documented verification steps."),
        q("aml-cdd", "CDD/EDD tiers, beneficial-ownership collection and ongoing monitoring of customer risk profiles are defined.", 2, false, "CDD/EDD policy, BO forms, risk-rating model.", "Define CDD/EDD tiers, beneficial-ownership collection and periodic profile refresh."),
        q("aml-officer", "A qualified BSA/AML compliance officer with authority and resources is designated.", 2, true, "Appointment letter, org chart, resourcing plan.", "Designate a qualified BSA/AML officer with documented authority and budget."),
        q("aml-training-testing", "Staff AML training and independent program testing are scheduled and tracked.", 2, false, "Training records; independent testing report and remediation log.", "Schedule role-based AML training and annual independent testing with tracked findings.")
      ] },
    { id: "sanctions", name: "Sanctions screening", weight: 20,
      blurb: "OFAC sanctions compliance program: screening of customers, wallets and counterparties.",
      concepts: ["ofac", "sanctions", "sdn", "screening", "wallet screening", "counterparty", "blocked person", "list update", "false positive", "interdiction", "secondary sanctions"],
      questions: [
        q("san-program", "A written OFAC sanctions compliance program (SCP) with management commitment exists.", 3, true, "Board-approved SCP referencing OFAC framework elements.", "Adopt a written sanctions compliance program aligned to OFAC's framework."),
        q("san-customer-screening", "Customers and beneficial owners are screened against SDN/consolidated lists at onboarding and on list updates.", 3, true, "Screening procedure, list-update logs, alert samples.", "Screen customers/BOs at onboarding and re-screen on every list update."),
        q("san-wallet-screening", "Wallet addresses are screened (direct + indirect exposure) before issuance, redemption and transfers you control.", 3, true, "Wallet-screening SOP with your provider configuration and thresholds.", "Add pre-transaction wallet screening with documented exposure thresholds using your own provider."),
        q("san-counterparty", "Counterparties (exchanges, market makers, banking partners) undergo sanctions due diligence.", 2, false, "Counterparty DD files and approval records.", "Run sanctions due diligence on exchanges, market makers and banking partners."),
        q("san-alert-handling", "Alert triage, false-positive disposition and escalation SLAs are defined and staffed.", 2, false, "Alert-handling SOP, QA sampling results.", "Define alert triage SLAs, disposition standards and QA sampling."),
        q("san-list-governance", "Sanctions list sources, update frequency and screening-tool tuning are governed and tested.", 2, false, "List-source inventory, tuning/testing records.", "Govern list sources and test screening effectiveness with seeded names/addresses.")
      ] },
    { id: "travel", name: "Travel Rule", weight: 15,
      blurb: "Originator/beneficiary information for qualifying transfers (Funds Travel Rule).",
      concepts: ["travel rule", "originator", "beneficiary", "counterparty vasp", "threshold", "information sharing", "unhosted wallet", "transmittal"],
      questions: [
        q("tr-threshold", "Transfers at/above the applicable threshold are identified and trigger Travel Rule data collection.", 3, true, "Threshold logic spec and test transactions.", "Implement threshold detection for qualifying transmittals."),
        q("tr-data", "Required originator/beneficiary information is collected, verified for accuracy and retained.", 3, true, "Data-field map and sampled transmittal records.", "Collect and retain required originator/beneficiary fields for qualifying transfers."),
        q("tr-counterparty-vasp", "Counterparty VASP identification and secure information transmission are implemented.", 2, false, "VASP DD records, messaging protocol configuration.", "Identify counterparty VASPs and transmit data over a secure channel/protocol."),
        q("tr-unhosted", "Unhosted/self-custody wallet transfers have a documented risk-based policy.", 2, false, "Unhosted-wallet policy with limits and attestations.", "Document a risk-based unhosted-wallet policy (limits, attestation, enhanced monitoring)."),
        q("tr-missing-data", "Missing/incomplete counterparty data has a hold/reject/escalate procedure.", 2, true, "Exception SOP and case samples.", "Define hold/reject/escalate handling for missing Travel Rule data."),
        q("tr-testing", "Travel Rule flows are end-to-end tested, including counterparty non-response scenarios.", 1, false, "Test plan and results.", "Test Travel Rule flows end to end, including non-responsive counterparties.")
      ] },
    { id: "freeze", name: "Freeze / reject / block capability", weight: 20,
      blurb: "Technical and operational ability to block, freeze and reject transactions and assets.",
      concepts: ["freeze", "block", "reject", "blacklist", "denylist", "smart contract", "pause", "seize", "burn", "reissue", "law enforcement"],
      questions: [
        q("fr-capability", "The token/contract design can freeze assets at a specific address without freezing all holders.", 3, true, "Contract capability spec and testnet/mainnet test evidence.", "Implement address-level freeze in the token contract or custody layer and test it."),
        q("fr-reject", "Issuance/redemption/transfer requests involving blocked persons can be rejected before settlement.", 3, true, "Pre-settlement reject logic and test cases.", "Add pre-settlement screening rejects for blocked persons/addresses."),
        q("fr-block-reporting", "Blocked property is segregated and OFAC blocking/reject reports can be filed within required deadlines.", 3, true, "Blocking SOP, report templates, deadline tracker.", "Build blocked-property handling and OFAC report templates with deadline tracking."),
        q("fr-runbook", "A freeze/reject runbook defines who authorizes, executes, communicates and documents each action.", 2, true, "Approved runbook with RACI and templates.", "Adopt a freeze/reject runbook with authorization, execution and communication steps."),
        q("fr-law-enforcement", "Law-enforcement / court-order freeze requests have an intake, legal-review and execution path.", 2, false, "LE request SOP and log template.", "Create a law-enforcement request intake and legal-review path."),
        q("fr-drill", "Freeze/reject capability is drilled periodically (tabletop + technical) with lessons tracked.", 1, false, "Drill reports and remediation items.", "Run periodic freeze drills and track lessons to closure.")
      ] },
    { id: "sar", name: "SAR & recordkeeping", weight: 15,
      blurb: "Suspicious activity monitoring/reporting and BSA record retention.",
      concepts: ["sar", "suspicious activity", "monitoring", "recordkeeping", "retention", "five years", "5 years", "ctr", "structuring", "case management"],
      questions: [
        q("sar-monitoring", "Transaction monitoring scenarios cover stablecoin typologies (structuring, rapid movement, sanctioned exposure).", 3, true, "Scenario inventory with thresholds and tuning records.", "Deploy monitoring scenarios for stablecoin-specific typologies."),
        q("sar-filing", "SAR decisioning, narrative standards and filing deadlines are defined and staffed.", 3, true, "SAR SOP, narrative template, deadline tracker.", "Define SAR decisioning, narrative standards and deadline controls."),
        q("sar-records", "BSA records (CIP, transactions, Travel Rule data) are retained for the required period and retrievable.", 3, true, "Retention schedule and retrieval test.", "Set a retention schedule (generally five years) and test retrieval."),
        q("sar-case-mgmt", "Case management tracks alerts from detection to disposition with an audit trail.", 2, false, "Case-system configuration and QA results.", "Track alerts end to end in a case system with QA sampling."),
        q("sar-no-tipoff", "Confidentiality / no-tipping-off controls around SARs are trained and enforced.", 2, false, "Confidentiality policy and training records.", "Enforce SAR confidentiality and no-tipping-off controls."),
        q("sar-ctr", "Currency transaction reporting obligations (where applicable) are assessed and handled.", 1, false, "CTR applicability memo and filing procedure.", "Assess CTR applicability and document the filing procedure.")
      ] },
    { id: "governance", name: "Governance & audit", weight: 10,
      blurb: "Board oversight, audit, vendor management and change control for the program.",
      concepts: ["board", "governance", "audit", "vendor", "third party", "change management", "policy approval", "metrics", "kri", "attestation"],
      questions: [
        q("gov-board", "The board/committee receives regular AML/sanctions reporting and approves program changes.", 2, true, "Board packs and minutes.", "Stand up board-level AML/sanctions reporting and approvals."),
        q("gov-audit", "Internal audit (or equivalent) reviews AML/sanctions controls on a defined cycle.", 2, false, "Audit plan and reports.", "Put AML/sanctions controls on the internal audit cycle."),
        q("gov-vendor", "Screening/monitoring vendors are due-diligenced, contracted with audit rights and performance-monitored.", 2, false, "Vendor DD files, contracts, SLA reports.", "Due-diligence screening vendors and monitor SLA/quality metrics."),
        q("gov-change", "Regulatory change management tracks final GENIUS Act / FinCEN / OFAC rules to program updates.", 2, true, "Reg-change log with owners and due dates.", "Track final-rule publication to owned program updates with due dates."),
        q("gov-metrics", "KRIs/KPIs (alert volumes, aging, freeze actions, SAR timeliness) are defined and reviewed.", 1, false, "Metrics dashboard and review minutes.", "Define and review AML/sanctions KRIs monthly."),
        q("gov-evidence", "An evidence register maps each requirement to owner, artifact and last-tested date.", 1, false, "Evidence register export.", "Maintain an evidence register mapping requirements to artifacts and owners.")
      ] }
  ];

  var QUESTIONS = [];
  DOMAINS.forEach(function (d) {
    d.questions.forEach(function (qq) { QUESTIONS.push(Object.assign({ domain: d.id, domainName: d.name }, qq)); });
  });

  function grade(score) {
    return score >= 90 ? "A" : score >= 75 ? "B" : score >= 55 ? "C" : score >= 35 ? "D" : "F";
  }
  function readinessLabel(score) {
    return score >= 90 ? "Exam-ready posture (proposed-rule basis)" :
      score >= 75 ? "Largely ready — close remaining gaps" :
      score >= 55 ? "Partially ready — material gaps remain" :
      score >= 35 ? "Early stage — major build required" :
      "Not ready — foundational build required";
  }

  /* ---------------- policy excerpt analysis ---------------- */
  function excerptCoverage(excerpt) {
    var text = String(excerpt || "").toLowerCase();
    var out = {};
    DOMAINS.forEach(function (d) {
      if (!text.trim()) { out[d.id] = null; return; }
      var hits = d.concepts.filter(function (c) { return text.indexOf(c) !== -1; });
      out[d.id] = { coverage: Math.round(100 * hits.length / d.concepts.length),
        matched: hits, missing: d.concepts.filter(function (c) { return hits.indexOf(c) === -1; }) };
    });
    return out;
  }

  function severityFor(qq, answer) {
    if (answer >= 2) return null;
    if (qq.critical && answer === 0) return "critical";
    if (qq.critical && answer === 1) return "high";
    if (answer === 0 && qq.weight >= 3) return "high";
    if (answer === 0) return "medium";
    return qq.weight >= 3 ? "medium" : "low";
  }

  /* ---------------- assessment ----------------
     input: { entity, answers: {questionId: 0..3}, policyExcerpt }
     or a JSON string of the same, or plain policy text (excerpt only). */
  function parseInput(text) {
    if (text && typeof text === "object") return { input: text, errors: [] };
    var raw = String(text == null ? "" : text).trim();
    if (!raw) return { input: { answers: {}, policyExcerpt: "" }, errors: ["Input is empty — answer the questionnaire or paste a policy excerpt."] };
    try {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return { input: parsed, errors: [] };
    } catch (e) { /* plain text excerpt */ }
    return { input: { answers: {}, policyExcerpt: raw },
      errors: ["Treated as a policy excerpt only — questionnaire answers default to 'not started'."] };
  }

  function assess(rawInput) {
    var parsed = parseInput(rawInput);
    var input = parsed.input || {};
    var answers = input.answers || {};
    var excerpt = String(input.policyExcerpt || input.excerpt || "");
    var coverage = excerptCoverage(excerpt);
    var findings = [], domains = [], controls = [];

    DOMAINS.forEach(function (d) {
      var maxW = 0, gotW = 0;
      d.questions.forEach(function (qq) {
        var a = answers[qq.id];
        a = (typeof a === "number" && a >= 0 && a <= 3) ? Math.round(a) : 0;
        maxW += qq.weight * 3; gotW += qq.weight * a;
        controls.push({ name: qq.id, server: d.name, categories: [ANSWER_SCALE[a].label],
          approvalRequired: a < 2, approvalReason: a < 2 ? "Gap — remediation required" : "Implemented" + (a === 3 ? " + tested" : ""),
          question: qq.text, answer: a, evidence: qq.evidence, domain: d.id, critical: qq.critical });
        var sev = severityFor(qq, a);
        if (sev) findings.push({ severity: sev, server: d.name, domain: d.id, questionId: qq.id,
          title: (a === 0 ? "Missing: " : "Incomplete: ") + qq.text.replace(/\.$/, ""),
          detail: "Current state: " + ANSWER_SCALE[a].label + ". Proposed-rule expectation (" + d.name +
            "): " + qq.text + " Evidence expected: " + qq.evidence,
          fix: qq.fix });
      });
      var qScore = maxW ? Math.round(100 * gotW / maxW) : 0;
      var cov = coverage[d.id];
      var score = cov ? Math.round(0.85 * qScore + 0.15 * cov.coverage) : qScore;
      domains.push({ id: d.id, name: d.name, weight: d.weight, score: score,
        questionnaireScore: qScore, excerptCoverage: cov ? cov.coverage : null,
        missingConcepts: cov ? cov.missing : [], blurb: d.blurb,
        /* inventory-compatible fields for shared UI */
        riskScore: score, transport: "domain", command: d.blurb, url: "", args: [],
        envKeys: [], toolCount: d.questions.length,
        worstSeverity: "none" });
      if (cov && cov.coverage < 50 && excerpt.trim().length >= 80) {
        findings.push({ severity: cov.coverage < 25 ? "medium" : "low", server: d.name, domain: d.id,
          questionId: d.id + "-excerpt",
          title: "Policy excerpt is thin on " + d.name,
          detail: "Only " + cov.coverage + "% of expected " + d.name + " concepts appear in the pasted excerpt. Missing: " +
            cov.missing.slice(0, 6).join(", ") + ".",
          fix: "Expand the written policy to cover: " + cov.missing.slice(0, 6).join(", ") + "." });
      }
    });

    var order = { critical: 0, high: 1, medium: 2, low: 3 };
    findings.sort(function (a, b) { return order[a.severity] - order[b.severity]; });
    domains.forEach(function (dm) {
      var mine = findings.filter(function (f) { return f.domain === dm.id; });
      dm.findings = mine.length;
      dm.worstSeverity = mine.length ? mine[0].severity : "none";
    });

    var score = Math.round(domains.reduce(function (s, d) { return s + d.score * d.weight; }, 0) / 100);
    var counts = { critical: 0, high: 0, medium: 0, low: 0 };
    findings.forEach(function (f) { counts[f.severity]++; });

    var result = {
      score: score, grade: grade(score), label: readinessLabel(score),
      entity: String(input.entity || ""), findings: findings, counts: counts,
      domains: domains, inventory: domains, toolsClassified: controls, controls: controls,
      answers: answers, excerptProvided: !!excerpt.trim(),
      serversAnalyzed: domains.length, toolsAnalyzed: QUESTIONS.length,
      errors: parsed.errors, effectiveDate: EFFECTIVE_DATE, disclaimer: DISCLAIMER,
      parsed: { answers: answers, domains: domains }
    };
    result.tasks = remediationTasks(result);
    result.checklist = evidenceChecklist(result);
    result.evidenceRegister = evidenceRegister(result);
    result.scopedConfig = { note: "Wallet/counterparty screening policy pack (basics) — generate the full pack from the Reports section.",
      policyPackBasics: policyPack(result, { basicsOnly: true }) };
    return result;
  }

  function remediationTasks(result) {
    var dueDays = { critical: 14, high: 30, medium: 60, low: 90 };
    return result.findings.map(function (f, i) {
      return { id: "SR-" + (i + 1), title: f.title, server: f.server, domain: f.domain,
        severity: f.severity, fix: f.fix, status: "open", owner: "", dueInDays: dueDays[f.severity] };
    });
  }

  function evidenceRegister(result) {
    return result.controls.map(function (c) {
      return { requirement: c.question, domain: c.server, questionId: c.name,
        status: ANSWER_SCALE[c.answer].label, evidenceExpected: c.evidence,
        owner: "", lastTested: "", artifactLink: "" };
    });
  }
  function evidenceChecklist(result) {
    var items = result.controls.filter(function (c) { return c.answer < 3; }).map(function (c) {
      return "[" + c.server + "] " + c.evidence + " (currently: " + ANSWER_SCALE[c.answer].label + ")";
    });
    if (result.counts.critical) items.unshift("BLOCKER: resolve " + result.counts.critical +
      " critical gap(s) before relying on this program for issuance/redemption.");
    items.push("Re-run this assessment after each remediation sprint and diff against the previous saved assessment.");
    items.push("Track final FinCEN/OFAC rules; this assessment is scored against proposed requirements.");
    return items;
  }

  /* ---------------- generators ---------------- */
  function policyPack(result, opts) {
    opts = opts || {};
    var entity = opts.entity || result.entity || "[Entity name]";
    var lines = [
      "# Wallet & Counterparty Screening Policy Pack — " + entity, "",
      "_Generated by StableReady. Readiness/documentation aid based on proposed rules — not legal advice. " +
      "Screening data provider: your own. Review with qualified counsel before adoption._", "",
      "## 1. Purpose & scope",
      "This policy governs sanctions/AML screening of customers, wallet addresses and counterparties for " +
      entity + "'s payment stablecoin issuance, redemption and controlled transfers.",
      "", "## 2. Screening points",
      "- Onboarding: customer + beneficial owners vs SDN/consolidated lists.",
      "- Pre-transaction: wallet address (direct exposure; indirect exposure above documented threshold).",
      "- Ongoing: re-screen on list updates and at documented intervals; counterparty re-DD annually.",
      "", "## 3. Lists & provider",
      "- Lists: OFAC SDN and consolidated lists, plus [other lists]. Provider: [your screening provider].",
      "- List-update SLA, tuning/testing cadence and seeded-test procedure: [document].",
      "", "## 4. Decisioning",
      "- True match to a blocked person: block/freeze, segregate, file OFAC report within required deadline.",
      "- Sanctioned-jurisdiction nexus: reject and escalate to BSA/AML officer.",
      "- Indirect exposure above threshold: hold for analyst review; document disposition.",
      "- False positives: disposition standard, second-person review for high-risk clears.",
      "", "## 5. Counterparties",
      "- Exchanges, market makers and banking partners: sanctions DD, licensing check, annual refresh.",
      "- Travel Rule data exchange with counterparty VASPs; missing-data hold/reject procedure.",
      "", "## 6. Records & QA",
      "- Retain screening records, dispositions and list versions per retention schedule (generally five years).",
      "- QA sampling of clears and blocks; metrics to board/committee monthly."
    ];
    if (!opts.basicsOnly) {
      lines.push("", "## 7. Current readiness snapshot",
        "StableReady score: " + result.score + "/100 (" + result.grade + ") — " + result.label + ".",
        "Open gaps by severity: critical " + result.counts.critical + ", high " + result.counts.high +
        ", medium " + result.counts.medium + ", low " + result.counts.low + ".",
        "", "## 8. Gap-linked policy clauses to draft next");
      result.findings.slice(0, 12).forEach(function (f) {
        lines.push("- [" + f.severity.toUpperCase() + "] " + f.server + ": " + f.fix);
      });
      lines.push("", "## 9. Roles & approval",
        "Owner: BSA/AML officer. Approver: board/committee. Review at least annually and on final-rule publication.");
    }
    return lines.join("\n");
  }

  function runbookPack(result, opts) {
    opts = opts || {};
    var entity = opts.entity || result.entity || "[Entity name]";
    function runbook(title, trigger, steps) {
      return ["### " + title, "**Trigger:** " + trigger, ""].concat(
        steps.map(function (s, i) { return (i + 1) + ". " + s; })).join("\n");
    }
    return [
      "# Freeze / Reject / Block Runbook Pack — " + entity, "",
      "_Generated by StableReady. Readiness/documentation aid based on proposed rules — not legal advice. " +
      "Confirm deadlines and report requirements with counsel and current OFAC guidance._", "",
      "## Roles (RACI)", "- Accountable: BSA/AML officer. Responsible: compliance operations + engineering on-call.",
      "- Consulted: legal. Informed: board/committee, customer support (approved script only).", "",
      runbook("A. Freeze assets at an address (blocked person / lawful order)",
        "Confirmed SDN match, blocked-property determination, or lawful freeze order.",
        ["Analyst confirms match with second-person review; open case with evidence snapshot.",
         "BSA/AML officer (or delegate) authorizes freeze in writing in the case file.",
         "Engineering executes address-level freeze via contract/custody control; verify on-chain state.",
         "Segregate blocked property; disable issuance/redemption for the customer.",
         "Legal confirms OFAC blocking report obligation and deadline; file and calendar follow-ups.",
         "Customer communication only via legal-approved script; no tipping off beyond what law allows.",
         "Log action, tx hashes, approvals and report confirmation in the evidence register."]),
      "",
      runbook("B. Reject a transaction (sanctioned nexus, not blocked property)",
        "Pre-settlement screening hit that requires rejection rather than blocking.",
        ["Hold the transaction before settlement; capture screening evidence.",
         "Analyst dispositions with second-person review for high-risk rejects.",
         "Reject issuance/redemption/transfer; return funds only as counsel directs.",
         "Assess OFAC rejected-transaction report obligation and deadline; file if required.",
         "Consider SAR filing; document decision either way."]),
      "",
      runbook("C. Law-enforcement / court-order request",
        "Subpoena, court order, or agency request to freeze, seize or produce records.",
        ["Route immediately to legal; verify authenticity and scope before acting.",
         "Preserve records; execute freeze/seizure only as the order and counsel direct.",
         "Track deadlines, productions and releases in the case file; brief the board/committee as appropriate."]),
      "",
      runbook("D. Unfreeze / release",
        "Delisting, OFAC license, court release, or confirmed false positive.",
        ["Verify the legal basis (license/delisting/order) with counsel.",
         "Dual authorization: BSA/AML officer + legal. Execute release; verify on-chain state.",
         "File any required reports; close the case with full audit trail."]),
      "",
      "## Drills & metrics",
      "- Quarterly tabletop + technical freeze drill on a test address; track time-to-freeze.",
      "- Metrics: freezes/rejects by trigger, report timeliness, drill findings to closure.",
      "", "## Current readiness snapshot",
      "StableReady score: " + result.score + "/100 (" + result.grade + "). Freeze-domain score: " +
      ((result.domains.filter(function (d) { return d.id === "freeze"; })[0] || {}).score) + "/100.",
      "---", "_" + DISCLAIMER + "_"
    ].join("\n");
  }

  function boardReport(result, opts) {
    opts = opts || {};
    var org = opts.agency || opts.org || "StableReady";
    var entity = opts.project || result.entity || "the entity";
    var lines = ["# " + org + " — Stablecoin AML/Sanctions Readiness Board Report: " + entity, "",
      "Prepared " + (opts.date || new Date().toISOString().slice(0, 10)) +
      " · Scored against PROPOSED FinCEN/OFAC requirements (GENIUS Act framework, effective " + EFFECTIVE_DATE + ").", "",
      "## Executive summary",
      "Readiness score **" + result.score + "/100 (" + result.grade + ")** — " + result.label + ". " +
      "Open gaps: " + result.counts.critical + " critical, " + result.counts.high + " high, " +
      result.counts.medium + " medium, " + result.counts.low + " low." +
      (opts.policy ? " Readiness gate: **" + (opts.policy.pass ? "PASS" : "FAIL — " + opts.policy.violations.length + " violation(s)") + "**." : ""), "",
      "## Domain scores", "| Domain | Weight | Score | Worst gap |", "|---|---|---|---|"];
    result.domains.forEach(function (d) {
      lines.push("| " + d.name + " | " + d.weight + "% | " + d.score + "/100 | " + d.worstSeverity + " |");
    });
    lines.push("", "## Priority gaps");
    if (!result.findings.length) lines.push("No gaps against the proposed-rule questionnaire. That is not a compliance certification.");
    result.findings.slice(0, 15).forEach(function (f) {
      lines.push("- **[" + f.severity.toUpperCase() + "] " + f.server + "** — " + f.title + " Fix: " + f.fix);
    });
    lines.push("", "## Remediation roadmap",
      "- **30 days:** close critical gaps; designate owners; adopt freeze/reject runbook; confirm screening provider configuration.",
      "- **60 days:** close high gaps; complete Travel Rule data flows; evidence register populated with artifacts.",
      "- **90 days:** independent testing scheduled; freeze drill completed; board metrics live; re-assess and diff.",
      "- **On final-rule publication:** re-score against final text; update policies within the compliance window.",
      "", "---", "_" + DISCLAIMER + "_");
    return lines.join("\n");
  }

  function markdownReport(result, name) {
    var lines = ["# StableReady Readiness Report" + (name ? " — " + name : ""), "",
      "**Readiness score: " + result.score + "/100 (" + result.grade + ")** — " + result.label,
      "Critical " + result.counts.critical + " · High " + result.counts.high +
      " · Medium " + result.counts.medium + " · Low " + result.counts.low, "", "## Domains"];
    result.domains.forEach(function (d) { lines.push("- " + d.name + ": " + d.score + "/100"); });
    lines.push("", "## Gaps");
    if (!result.findings.length) lines.push("No gaps found against the proposed-rule questionnaire. Not a compliance certification.");
    result.findings.forEach(function (f) {
      lines.push("### [" + f.severity.toUpperCase() + "] " + f.title + " (" + f.server + ")", f.detail, "**Fix:** " + f.fix, "");
    });
    lines.push("---", "_" + DISCLAIMER + "_");
    return lines.join("\n");
  }

  function csvReport(result) {
    function q(v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }
    var lines = [["severity", "domain", "gap", "detail", "fix"].join(",")];
    result.findings.forEach(function (f) { lines.push([f.severity, f.server, f.title, f.detail, f.fix].map(q).join(",")); });
    return lines.join("\n");
  }
  function evidenceCsv(result) {
    function q(v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }
    var lines = [["requirement", "domain", "status", "evidence_expected", "owner", "last_tested", "artifact_link"].join(",")];
    evidenceRegister(result).forEach(function (r) {
      lines.push([r.requirement, r.domain, r.status, r.evidenceExpected, r.owner, r.lastTested, r.artifactLink].map(q).join(","));
    });
    return lines.join("\n");
  }

  function badgeSVG(score, label, opts) {
    opts = opts || {};
    var color = score >= 90 ? "#0e9f8a" : score >= 75 ? "#35b558" : score >= 55 ? "#e0a100" : score >= 35 ? "#e06c00" : "#d33a2c";
    var left = "StableReady";
    var right = score + "/100 · " + grade(score) +
      (opts.policyPass === true ? " · gate PASS" : opts.policyPass === false ? " · gate FAIL" : "") +
      (opts.date ? " · " + opts.date : "");
    var lw = 92, rw = Math.max(74, right.length * 6 + 14), w = lw + rw;
    function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="20" role="img" aria-label="' +
      esc(label || (left + " readiness score " + right)) + '">' +
      '<rect width="' + lw + '" height="20" fill="#0a1622"/>' +
      '<rect x="' + lw + '" width="' + rw + '" height="20" fill="' + color + '"/>' +
      '<circle cx="11" cy="10" r="6" fill="none" stroke="#35d0ba" stroke-width="1.8"/>' +
      '<text x="22" y="14" font-family="Verdana,sans-serif" font-size="10" fill="#fff">' + left + '</text>' +
      '<text x="' + (lw + rw / 2) + '" y="14" text-anchor="middle" font-family="Verdana,sans-serif" font-size="10" fill="#fff">' + esc(right) + '</text></svg>';
  }
  function badgeEmbeds(svg, score) {
    var data = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
    return { markdown: "![StableReady readiness " + score + "/100](" + data + ")",
      html: '<img alt="StableReady readiness ' + score + '/100" src="' + data + '">' };
  }

  /* ---------------- readiness gate (policy) ---------------- */
  var DEFAULT_POLICY = { scoreFloor: 75, maxSeverity: "high", requireFreeze: true,
    requireDomains: ["freeze", "sanctions"], minDomainScore: 60 };
  var SEV_RANK = { low: 1, medium: 2, high: 3, critical: 4 };
  function evaluatePolicy(result, parsed, policy) {
    var p = Object.assign({}, DEFAULT_POLICY, policy || {});
    /* accept legacy field names from shared UI */
    if (policy && policy.requirePinning != null && policy.requireFreeze == null) p.requireFreeze = !!policy.requirePinning;
    var violations = [];
    if (result.score < p.scoreFloor)
      violations.push("Readiness score " + result.score + " is below the gate floor " + p.scoreFloor + ".");
    result.findings.forEach(function (f) {
      if (SEV_RANK[f.severity] > SEV_RANK[p.maxSeverity])
        violations.push("[" + f.severity + "] " + f.title + " (" + f.server + ") exceeds max gap severity '" + p.maxSeverity + "'.");
    });
    (p.requireDomains || []).forEach(function (id) {
      var d = result.domains.filter(function (x) { return x.id === id; })[0];
      if (d && d.score < (p.minDomainScore || 60))
        violations.push("Domain '" + d.name + "' scores " + d.score + "/100, below the required minimum " + (p.minDomainScore || 60) + ".");
    });
    if (p.requireFreeze) {
      var fr = result.controls.filter(function (c) { return c.name === "fr-capability"; })[0];
      if (fr && fr.answer < 2)
        violations.push("Freeze capability is not implemented (fr-capability = " + ANSWER_SCALE[fr.answer].label + "); the gate requires address-level freeze.");
    }
    var seen = {}, uniq = violations.filter(function (v) { if (seen[v]) return false; seen[v] = 1; return true; });
    return { pass: uniq.length === 0, violations: uniq, policy: p };
  }

  function findingKey(f) { return f.severity + "|" + f.server + "|" + f.title; }
  function diffScans(prev, curr) {
    if (!prev) return { scoreDelta: null, newFindings: curr.findings.slice(), resolvedFindings: [], note: "No previous assessment to compare." };
    var prevKeys = {}, currKeys = {};
    prev.findings.forEach(function (f) { prevKeys[findingKey(f)] = f; });
    curr.findings.forEach(function (f) { currKeys[findingKey(f)] = f; });
    return { scoreDelta: curr.score - prev.score,
      newFindings: curr.findings.filter(function (f) { return !prevKeys[findingKey(f)]; }),
      resolvedFindings: prev.findings.filter(function (f) { return !currKeys[findingKey(f)]; }), note: "" };
  }

  function providerQuestionnaire() {
    return [
      { group: "Screening data & lists", questions: [
        "Which sanctions/PEP/adverse-media lists do you cover, and how fast are updates applied?",
        "How do you handle indirect wallet exposure (hops, exposure percentage) and what thresholds do you recommend?",
        "Can we seed test names/addresses to validate detection, and how often is effectiveness tested?"] },
      { group: "Decisioning & workflow", questions: [
        "How are alerts scored, deduplicated and routed; what SLAs and QA sampling do you support?",
        "Can the tool block/freeze or only alert — and how does it integrate with our token/custody controls?",
        "What audit trail is kept for dispositions, list versions and model/threshold changes?"] },
      { group: "Travel Rule & counterparty data", questions: [
        "Which Travel Rule protocols/counterparty networks do you support?",
        "How do you identify counterparty VASPs and handle unhosted-wallet attestations?"] },
      { group: "Operations & assurance", questions: [
        "What are your uptime, latency and support commitments at our request volume?",
        "What security certifications, data-residency options and audit rights do you offer?",
        "How are we notified of list-source, model or ownership changes?"] }
    ];
  }

  function apiSpec() {
    return {
      name: "StableReady API (Enterprise)", version: "1.0.0",
      note: "Specification for the hosted Enterprise API. Keys are hashed, scoped per entity workspace. " +
        "Request allowances: Growth 2,000 requests/mo, Scale 10,000 requests/mo, Enterprise 50,000 requests/mo.",
      endpoints: [
        { method: "POST", path: "/v1/assessments", desc: "Submit questionnaire answers + optional policy excerpt; returns score, domain scores and gaps." },
        { method: "GET", path: "/v1/assessments/{id}", desc: "Fetch a saved assessment." },
        { method: "GET", path: "/v1/assessments/{id}/evidence-register.csv", desc: "Export the evidence register." },
        { method: "POST", path: "/v1/policy-pack", desc: "Generate the wallet/counterparty screening policy pack." },
        { method: "POST", path: "/v1/runbooks/freeze-reject", desc: "Generate the freeze/reject/block runbook pack." },
        { method: "POST", path: "/v1/board-report", desc: "Generate the board report (white-label on Scale+)." },
        { method: "POST", path: "/v1/gate", desc: "Evaluate the readiness gate (score floor, max gap severity, required domains)." }
      ],
      disclaimer: DISCLAIMER
    };
  }

  /* Secret-stripping for community score cards / posts. */
  function stripSecrets(text) {
    return String(text == null ? "" : text)
      .replace(/\b(0x[a-fA-F0-9]{40})\b/g, "[wallet address removed]")
      .replace(/\b(sk|pk|api[_-]?key|token|secret|password)\b\s*[:=]\s*\S+/gi, "$1=[removed]")
      .replace(/\b[A-Za-z0-9+/]{40,}={0,2}\b/g, "[removed]");
  }
  function scoreCard(result, project) {
    return { project: String(project || result.entity || "Readiness assessment").slice(0, 80),
      score: result.score, grade: result.grade,
      counts: result.counts,
      domains: result.domains.map(function (d) { return { name: d.name, score: d.score }; }) };
  }

  /* ---------------- plans ----------------
     Canonical tier gating — identical in UI, README, SALES and listing. */
  var PLANS = {
    growth: { name: "Growth", price: "$999/mo", priceMonthly: 999, requestsPerMonth: 2000,
      features: ["assessment", "gaps", "policy-pack", "inventory", "badge-v2", "workspace", "history",
        "trend", "tasks", "exports-basic", "account", "community", "leaderboard", "recommendations",
        "verses", "verse-favorites", "notifications", "challenges", "bookmarks", "polls", "qa",
        "gamification", "discovery", "reactions"] },
    scale: { name: "Scale", price: "$1,999/mo", priceMonthly: 1999, requestsPerMonth: 10000,
      features: ["assessment", "gaps", "policy-pack", "inventory", "badge-v2", "workspace", "history",
        "trend", "tasks", "exports-basic", "account", "community", "leaderboard", "recommendations",
        "verses", "verse-favorites", "notifications", "challenges", "bookmarks", "polls", "qa",
        "gamification", "discovery", "reactions",
        "multi-client", "multi-entity", "private-spaces", "invites", "announcements", "white-label",
        "board-report", "runbooks", "evidence", "diff", "approvals", "analytics", "integrations",
        "events", "verse-collections"] },
    enterprise: { name: "Enterprise", price: "$2,999/mo", priceMonthly: 2999, requestsPerMonth: 50000,
      features: ["assessment", "gaps", "policy-pack", "inventory", "badge-v2", "workspace", "history",
        "trend", "tasks", "exports-basic", "account", "community", "leaderboard", "recommendations",
        "verses", "verse-favorites", "notifications", "challenges", "bookmarks", "polls", "qa",
        "gamification", "discovery", "reactions",
        "multi-client", "multi-entity", "private-spaces", "invites", "announcements", "white-label",
        "board-report", "runbooks", "evidence", "diff", "approvals", "analytics", "integrations",
        "events", "verse-collections",
        "api", "api-spec", "admin-console", "moderation", "roles", "audit-log", "webhooks",
        "policy", "priority-support"] }
  };
  var PILOT = { days: 14, price: "$999", priceAmount: 999, creditedToMonthOne: true, autoRenew: false };
  function planHas(plan, feature) {
    var p = PLANS[plan] || PLANS.growth;
    return p.features.indexOf(feature) !== -1;
  }

  /* ---------------- synthetic samples (labelled) ---------------- */
  function sampleAnswers(map) {
    var out = {};
    QUESTIONS.forEach(function (qq) { out[qq.id] = map[qq.id] != null ? map[qq.id] : 0; });
    return out;
  }
  var SAMPLE_UNPREPARED = {
    _comment: "SYNTHETIC sample for demonstration — a fictional unprepared issuer. Not a real company.",
    entity: "Synthetic Unprepared Issuer (demo)",
    answers: sampleAnswers({ "aml-program": 1, "aml-cip": 1, "san-customer-screening": 1, "gov-board": 1 }),
    policyExcerpt: "We are building a dollar token. We check customer names when they sign up and we plan to write an AML policy later this year."
  };
  var preparedAnswers = {};
  QUESTIONS.forEach(function (qq, i) { preparedAnswers[qq.id] = i % 5 === 4 ? 2 : 3; });
  var SAMPLE_PREPARED = {
    _comment: "SYNTHETIC sample for demonstration — a fictional prepared issuer. Not a real company.",
    entity: "Synthetic Prepared Issuer (demo)",
    answers: preparedAnswers,
    policyExcerpt: "Our board-approved AML program includes a documented risk assessment, customer identification (CIP) " +
      "and CDD with beneficial owner collection, enhanced due diligence (EDD), a designated BSA officer / compliance officer, " +
      "annual training and independent testing. Our OFAC sanctions compliance program screens customers against the SDN list, " +
      "performs wallet screening and counterparty screening with documented false positive handling, interdiction and " +
      "list update governance, including secondary sanctions review. For the Travel Rule we collect originator and " +
      "beneficiary information above the threshold, identify the counterparty VASP, and apply an unhosted wallet policy " +
      "to each transmittal with information sharing controls. Our smart contract can freeze, block and reject transfers, " +
      "maintains a blacklist, supports pause, seize, burn and reissue under lawful order, and cooperates with law enforcement. " +
      "Transaction monitoring feeds SAR decisioning for suspicious activity including structuring; recordkeeping and retention " +
      "follow a five years / 5 years schedule with case management and CTR assessment. Governance includes board reporting, " +
      "internal audit, vendor and third party oversight, change management, policy approval, metrics and KRI review, and attestation."
  };

  return {
    DOMAINS: DOMAINS, QUESTIONS: QUESTIONS, ANSWER_SCALE: ANSWER_SCALE,
    assess: assess, scan: assess, parseInput: parseInput, grade: grade,
    readinessLabel: readinessLabel, excerptCoverage: excerptCoverage,
    PLANS: PLANS, PILOT: PILOT, planHas: planHas,
    policyPack: policyPack, runbookPack: runbookPack, boardReport: boardReport,
    executiveReport: boardReport, markdownReport: markdownReport,
    csvReport: csvReport, evidenceCsv: evidenceCsv, evidenceRegister: evidenceRegister,
    evidenceChecklist: evidenceChecklist, checklist: evidenceChecklist,
    badgeSVG: badgeSVG, badgeEmbeds: badgeEmbeds,
    DEFAULT_POLICY: DEFAULT_POLICY, evaluatePolicy: evaluatePolicy,
    diffScans: diffScans, remediationTasks: remediationTasks,
    providerQuestionnaire: providerQuestionnaire, vendorQuestionnaire: providerQuestionnaire,
    apiSpec: apiSpec, stripSecrets: stripSecrets, scoreCard: scoreCard,
    SAMPLE_UNPREPARED: SAMPLE_UNPREPARED, SAMPLE_PREPARED: SAMPLE_PREPARED,
    DISCLAIMER: DISCLAIMER, EFFECTIVE_DATE: EFFECTIVE_DATE
  };
});
