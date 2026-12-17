#!/usr/bin/env node
'use strict';
/**
 * StableReady Stablecoin AML Readiness MCP server (free, MIT).
 * Free MCP server for stablecoin AML/sanctions readiness: 36-control assessment across 6 domains, evidence checklist, screening policy pack and freeze/reject runbooks. Proposed-rule basis, not legal advice.
 * Honest limits: Readiness and documentation aid based on proposed FinCEN/OFAC rules under the GENIUS Act. Not legal advice, not a certification, and not a screening service; wallet/counterparty screening data comes from your own provider.
 * Zero dependencies; stdio JSON-RPC transport. Logs go to stderr only.
 */

const core = require('./lib/core.js');
const SERVER_NAME = 'stableready-mcp';
const INSTRUCTIONS = 'Free stablecoin AML/sanctions readiness tools based on proposed FinCEN/OFAC rules. Not legal advice, not a certification, not a screening service.';
const FUNNEL = 'Need multi-entity workspaces, board reports, evidence registers and approval workflow? StableReady rental: https://stableready-demo.pages.dev/ (Growth $999/mo, Scale $1,999/mo, Enterprise $2,999/mo; 14-day paid pilot $999 credited to month one).';
const assessInput = {
  answers: { type: 'object', description: 'Map of control id to maturity 0-3 (0 not started, 1 planned, 2 documented, 3 documented and tested). Unknown ids are ignored; missing controls score as not started.' },
  entity: { type: 'string', description: 'Optional entity name for reports.' },
  policyExcerpt: { type: 'string', description: 'Optional policy text excerpt; coverage of expected policy topics is blended into the assessment.' },
  sample: { type: 'string', enum: ['unprepared', 'prepared'], description: 'Use a labelled synthetic sample instead of answers.' },
};
function assessFrom(args) {
  if (args.sample === 'unprepared') return core.assess(core.SAMPLE_UNPREPARED);
  if (args.sample === 'prepared') return core.assess(core.SAMPLE_PREPARED);
  return core.assess({ answers: args.answers || {}, entity: args.entity || '',
    policyExcerpt: args.policyExcerpt || '' });
}
const TOOLS = [
  { name: 'assess_readiness',
    description: 'Score stablecoin AML/sanctions readiness 0-100 over 36 controls in 6 weighted domains (AML program and CIP/CDD, sanctions, Travel Rule, freeze/reject/block capability, SAR and recordkeeping, governance), mapped to the proposed FinCEN/OFAC framework under the GENIUS Act. Returns domain scores, severity gaps with fixes and an evidence checklist. Readiness aid based on proposed rules — not legal advice or certification.',
    inputSchema: { type: 'object', properties: assessInput },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (args) => { const r = assessFrom(args); return { score: r.score, grade: r.grade, label: r.label,
      entity: r.entity, counts: r.counts, domains: r.domains, findings: r.findings,
      effectiveDate: r.effectiveDate, syntheticSample: args.sample || null,
      disclaimer: r.disclaimer, note: FUNNEL }; } },
  { name: 'evidence_checklist',
    description: 'Return the evidence checklist for an assessment: the document or record expected for each control, its current maturity state, blockers first — the list an auditor or banking partner will ask for.',
    inputSchema: { type: 'object', properties: assessInput },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (args) => { const r = assessFrom(args);
      return { score: r.score, grade: r.grade, checklist: core.evidenceChecklist(r),
        syntheticSample: args.sample || null, disclaimer: r.disclaimer }; } },
  { name: 'screening_policy_pack',
    description: 'Generate a wallet and counterparty screening policy pack in Markdown (screening points, list handling, escalation, recordkeeping), tailored with the assessment entity and gaps. Template documentation — screening data itself comes from your provider.',
    inputSchema: { type: 'object', properties: assessInput },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (args) => { const r = assessFrom(args);
      return { score: r.score, policyPack: core.policyPack(r),
        syntheticSample: args.sample || null, disclaimer: r.disclaimer, note: FUNNEL }; } },
  { name: 'runbook_pack',
    description: 'Generate freeze / reject / block runbooks in Markdown: triggers, decision roles, execution steps, customer communication and recordkeeping for impermissible stablecoin transactions.',
    inputSchema: { type: 'object', properties: assessInput },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (args) => { const r = assessFrom(args);
      return { score: r.score, runbookPack: core.runbookPack(r),
        syntheticSample: args.sample || null, disclaimer: r.disclaimer, note: FUNNEL }; } },
];

function handle(msg) {
  const { id, method, params } = msg;
  const reply = result => ({ jsonrpc: '2.0', id, result });
  const fail = (code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });
  switch (method) {
    case 'initialize':
      return reply({
        protocolVersion: (params && params.protocolVersion) || '2025-06-18',
        capabilities: { tools: {} },
        serverInfo: { name: SERVER_NAME, version: '1.0.0' },
        instructions: INSTRUCTIONS + ' ' + FUNNEL,
      });
    case 'ping': return reply({});
    case 'tools/list':
      return reply({ tools: TOOLS.map(({ run, ...t }) => t) });
    case 'tools/call': {
      const tool = TOOLS.find(t => t.name === (params && params.name));
      if (!tool) return fail(-32602, 'Unknown tool: ' + (params && params.name));
      try {
        const out = tool.run((params && params.arguments) || {});
        return reply({ content: [{ type: 'text', text: JSON.stringify(out, null, 2) }], structuredContent: out, isError: false });
      } catch (e) {
        return reply({ content: [{ type: 'text', text: 'Error: ' + e.message }], isError: true });
      }
    }
    default:
      if (id === undefined) return null;
      return fail(-32601, 'Method not found: ' + method);
  }
}

if (require.main === module) {
  let buf = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => {
    buf += chunk;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line) continue;
      try {
        const out = handle(JSON.parse(line));
        if (out) process.stdout.write(JSON.stringify(out) + '\n');
      } catch (e) { console.error(SERVER_NAME + ':', e.message); }
    }
  });
  console.error(SERVER_NAME + ' running on stdio');
}

module.exports = { TOOLS, handle };
