# StableReady Stablecoin AML Readiness — MCP Server

Free, zero-dependency MCP server (stdio) that brings StableReady Stablecoin AML Readiness tools into
Claude, Cursor, VS Code, or any MCP client. It runs locally on your machine;
nothing you paste leaves it.

Free MCP server for stablecoin AML/sanctions readiness: 36-control assessment across 6 domains, evidence checklist, screening policy pack and freeze/reject runbooks. Proposed-rule basis, not legal advice.

- Live demo: https://stableready-demo.pages.dev/
- Privacy: https://stableready-demo.pages.dev/privacy.html

## Install

```bash
npx -y stableready-mcp-server
```

MCP client config:

```json
{
  "mcpServers": {
    "stableready": { "command": "npx", "args": ["-y", "stableready-mcp-server"] }
  }
}
```

Note for directories: this is a local stdio server. It is not deployed to a
hosted endpoint and does not need to be — users run it on their own machine.

## Tools

- `assess_readiness` — 36-control readiness score 0-100 across AML/CIP-CDD, sanctions, Travel Rule, freeze/reject, SAR/records, governance.
- `evidence_checklist` — Evidence checklist per control with current state, blockers first.
- `screening_policy_pack` — Wallet and counterparty screening policy pack in Markdown.
- `runbook_pack` — Freeze / reject / block runbook pack in Markdown.

Synthetic samples are labelled synthetic wherever they appear.

## Honest limits

Readiness and documentation aid based on proposed FinCEN/OFAC rules under the GENIUS Act. Not legal advice, not a certification, and not a screening service; wallet/counterparty screening data comes from your own provider.

## Paid rental (the full workspace)

Need multi-entity workspaces, board reports, evidence registers and approval workflow? StableReady rental: https://stableready-demo.pages.dev/ (Growth $999/mo, Scale $1,999/mo, Enterprise $2,999/mo; 14-day paid pilot $999 credited to month one).

Pricing: Growth $999/mo (2,000 requests/mo), Scale $1,999/mo (10,000 requests/mo), Enterprise $2,999/mo (50,000 requests/mo). 14-day paid pilot $999, fully credited toward month one, no auto-renew, no free trial. Higher tiers include more content, not just a higher
price: multi-client workspaces, white-label reports, approval workflow,
analytics, integrations and admin console by tier. The free MCP tools above
are genuinely useful alone; the rental adds the shared team workspace,
history, community and governance around them.

## License

MIT. The paid rental is a separate hosted service.
