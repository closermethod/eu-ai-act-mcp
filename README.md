# EU AI Act Compliance MCP

> EU AI Act compliance scaffolding for AI vendors selling into EU enterprises and AI procurement agents evaluating vendors.

**For AI agents that need to:**
- Classify systems into EU AI Act risk tiers (prohibited / high-risk / limited / minimal / GPAI)
- Map provider vs deployer vs importer obligations
- Generate Article 50 transparency disclosure templates
- Surface Article 4 AI literacy training requirements per role
- Track Aug 2 2026 main enforcement deadline + GPAI Aug 2025 obligations

## 7 Tools

1. `assess_ai_act_risk_category` — risk classification + obligations + fine exposure
2. `get_high_risk_obligations` — Articles 9–15, 17, 47, 49 structured checklist
3. `get_provider_vs_deployer_responsibilities` — role split (provider/deployer/importer/distributor/auth-rep)
4. `get_general_purpose_ai_obligations` — GPAI base + systemic-risk obligations
5. `get_transparency_disclosure_template` — chatbot, AI-generated content, emotion recognition disclosures
6. `get_ai_literacy_obligations` — Article 4 training requirements per staff role
7. `get_enforcement_timeline` — full timeline with critical dates

## Critical dates

- ✅ **2025-02-02** — Prohibitions + AI literacy obligations apply
- ✅ **2025-08-02** — GPAI obligations apply
- 🚨 **2026-08-02** — MAIN APPLICATION (high-risk + transparency)
- 🟡 **2027-08-02** — Extended deadlines for safety-component AI

## Use as AI agent tool

This MCP is designed to be called by AI sales agents, AI procurement agents, and compliance bots. The tool returns structured frameworks, not free-text legal advice.

**Example:** AI procurement agent evaluating a new AI vendor calls `assess_ai_act_risk_category(system_description)` → receives tier classification + obligations checklist + fine exposure → can score the vendor's compliance readiness.

## Disclaimer

Outputs are structured frameworks based on the publicly-available EU AI Act text (Regulation 2024/1689). **Not legal advice.** Not a substitute for consulting an EU regulatory attorney for any specific AI system, deployment scenario, or compliance audit. Always verify current Commission guidance, delegated acts, and national-competent-authority positions before reliance.

## License

MIT

## Author

Elisabeth Hitz · [elisabethhitz.com](https://elisabethhitz.com) · [MCP Hub](https://elisabethhitz-mcp.netlify.app)
