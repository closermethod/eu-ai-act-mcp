/**
 * EU AI Act Compliance MCP Server v1.0
 *
 * For AI vendors selling into EU enterprises and AI procurement agents
 * evaluating vendors. Returns structured EU AI Act compliance scaffolding:
 * risk-tier classification, provider/deployer obligations, GPAI rules,
 * transparency disclosures, AI literacy requirements, enforcement timeline.
 *
 * Built ahead of August 2, 2026 main enforcement date.
 *
 * DISCLAIMER: This MCP returns structured frameworks based on the
 * publicly-available EU AI Act text (Regulation 2024/1689). Not legal advice.
 * Not a substitute for consulting an EU regulatory attorney for any specific
 * AI system, deployment scenario, or compliance audit. Always verify current
 * Commission guidance, delegated acts, and national-competent-authority
 * positions before reliance.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

// =====================================================
// SERVER METADATA
// =====================================================
const MCP_META = {
  server: "eu-ai-act-mcp",
  version: "1.0.0",
  last_verified: "2026-Q2",
  regulation: "Regulation (EU) 2024/1689 — Artificial Intelligence Act",
  main_enforcement_date: "2026-08-02",
  author: "Elisabeth Hitz",
  homepage: "https://elisabethhitz-mcp.netlify.app",
  github: "https://github.com/closermethod/eu-ai-act-mcp",
  jurisdiction_caveat: "Outputs are structured frameworks based on the publicly-available EU AI Act text. Not legal advice. Consult an EU regulatory attorney for specific compliance audits. Verify current Commission guidance + delegated acts.",
} as const;

// =====================================================
// RISK-TIER CLASSIFICATION
// =====================================================
const RISK_CATEGORIES = {
  prohibited: {
    tier: "Prohibited",
    enforcement_date: "2025-02-02",
    description: "AI systems with unacceptable risk to fundamental rights",
    examples: [
      "Subliminal manipulation causing physical/psychological harm",
      "Exploitation of vulnerabilities of specific groups (age, disability, socio-economic status)",
      "Social scoring by public authorities",
      "Real-time remote biometric identification in public spaces (with narrow exceptions)",
      "Predictive policing based solely on profiling",
      "Untargeted scraping of facial images for facial recognition databases",
      "Emotion recognition in workplaces and educational institutions (with exceptions)",
      "Biometric categorization systems inferring race, political opinions, religion, sex life",
    ],
    obligation: "DO NOT BUILD. DO NOT DEPLOY. DO NOT SELL.",
    fine_exposure: "Up to €35M or 7% of global annual turnover (whichever higher)",
  },
  high_risk: {
    tier: "High-Risk",
    enforcement_date: "2026-08-02",
    description: "AI systems posing significant risk to health, safety, or fundamental rights",
    annex_iii_categories: [
      "Biometric identification + categorization",
      "Critical infrastructure management (water, gas, electricity, road traffic)",
      "Education + vocational training (admissions, scoring, exam monitoring)",
      "Employment + worker management (recruitment, performance, dismissal)",
      "Access to essential public + private services (credit scoring, health/life insurance pricing, benefits eligibility)",
      "Law enforcement (risk assessment, polygraph, evidence reliability)",
      "Migration, asylum, border control",
      "Administration of justice + democratic processes",
    ],
    typical_obligations: [
      "Risk management system (Article 9)",
      "Data governance + training data quality (Article 10)",
      "Technical documentation (Article 11)",
      "Record-keeping + automatic logs (Article 12)",
      "Transparency to deployers (Article 13)",
      "Human oversight (Article 14)",
      "Accuracy, robustness, cybersecurity (Article 15)",
      "Quality management system (Article 17)",
      "Conformity assessment + CE marking before EU market placement",
      "EU declaration of conformity (Article 47)",
      "Registration in EU database (Article 49)",
    ],
    fine_exposure: "Up to €15M or 3% of global annual turnover for non-compliance with Article 5/9/10",
  },
  limited_risk: {
    tier: "Limited-Risk (Transparency)",
    enforcement_date: "2026-08-02",
    description: "AI systems requiring transparency obligations",
    obligations: [
      "Inform users they are interacting with AI (Article 50.1) — chatbots, voice assistants",
      "Label AI-generated/manipulated content as artificial (Article 50.2) — deepfakes, synthetic media",
      "Disclose emotion recognition / biometric categorization to subjects",
    ],
    fine_exposure: "Up to €15M or 3% of global annual turnover",
  },
  minimal_risk: {
    tier: "Minimal-Risk",
    description: "AI systems posing minimal/no risk (most B2B AI, including AI sales agents that don't fall under high-risk Annex III)",
    obligations: [
      "Voluntary codes of conduct encouraged",
      "AI literacy obligations (Article 4) for all providers + deployers regardless of risk tier",
    ],
    fine_exposure: "None directly — but AI literacy non-compliance may compound under other articles",
  },
  general_purpose_ai: {
    tier: "General-Purpose AI (GPAI)",
    enforcement_date: "2025-08-02",
    description: "AI models with systemic capabilities (e.g., GPT-4, Claude, Gemini)",
    base_obligations: [
      "Technical documentation including training process + data summary",
      "Information for downstream providers integrating the model",
      "Copyright compliance policy (training data)",
      "Public summary of training data",
    ],
    systemic_risk_threshold: "10^25 FLOPs cumulative compute used in training (presumption of systemic risk)",
    systemic_risk_obligations: [
      "Model evaluation + adversarial testing (red-teaming)",
      "Risk assessment + mitigation",
      "Serious incident reporting to Commission",
      "Cybersecurity protections",
      "Energy consumption reporting",
    ],
    fine_exposure: "Up to €15M or 3% of global annual turnover",
  },
} as const;

// =====================================================
// PROVIDER vs DEPLOYER RESPONSIBILITIES
// =====================================================
const ROLES = {
  provider: {
    role: "Provider",
    definition: "Develops AI system and places it on EU market under own name/trademark",
    primary_obligations: [
      "Conformity assessment before market placement",
      "Quality management system",
      "Technical documentation + record-keeping",
      "EU declaration of conformity",
      "CE marking",
      "Registration in EU database",
      "Post-market monitoring + corrective actions",
      "Cooperation with national competent authorities",
    ],
    typical_examples: ["Anthropic, OpenAI, Google for foundation models", "AI SDR / AI BDR vendors who develop their own models or fine-tunes"],
  },
  deployer: {
    role: "Deployer (formerly 'User' in early drafts)",
    definition: "Uses AI system under own authority within EU (excluding personal non-professional use)",
    primary_obligations: [
      "Use AI system as instructed by provider",
      "Human oversight assignment to competent personnel",
      "Monitor system operation + report risks",
      "Inform workers + workers' representatives of high-risk AI deployment",
      "Conduct fundamental rights impact assessment (FRIA) for certain high-risk uses",
      "Cooperate with authorities + retain logs",
    ],
    typical_examples: ["Enterprise customers using AI sales agents in EU", "HR teams using AI recruitment tools", "Banks using AI credit scoring"],
  },
  importer: {
    role: "Importer",
    definition: "Established in EU and places third-country AI system on EU market",
    primary_obligations: [
      "Verify provider performed conformity assessment + drew up technical docs",
      "Ensure CE marking + EU declaration of conformity present",
      "Ensure registration in EU database",
      "Withhold market placement if non-compliant",
    ],
  },
  distributor: {
    role: "Distributor",
    definition: "Makes AI system available on EU market (other than provider/importer)",
    primary_obligations: [
      "Verify CE marking + EU declaration",
      "Ensure storage/transport conditions don't compromise compliance",
      "Withhold + take corrective action if non-compliant",
    ],
  },
  authorized_representative: {
    role: "Authorized Representative",
    definition: "Required for non-EU providers placing high-risk AI on EU market",
    primary_obligations: [
      "Hold technical documentation + EU declaration of conformity",
      "Cooperate with competent authorities",
      "Terminate mandate + inform Commission if provider acts contrary to obligations",
    ],
  },
} as const;

// =====================================================
// TRANSPARENCY DISCLOSURE TEMPLATES (Article 50)
// =====================================================
const TRANSPARENCY_TEMPLATES = {
  chatbot: {
    when_required: "AI system is intended to interact directly with natural persons",
    minimum_disclosure: "Inform the natural person they are interacting with an AI system, unless this is obvious from context to a reasonably well-informed person.",
    template: "You are interacting with an AI assistant ([System Name]) provided by [Provider Name]. Responses are AI-generated and may contain inaccuracies. Verify critical information independently.",
    placement: "Visible at conversation start + accessible during interaction",
    accessibility_note: "Must comply with EU accessibility requirements (WCAG 2.1 AA recommended)",
  },
  ai_generated_content: {
    when_required: "AI system generates synthetic audio, image, video, or text content (deepfakes, AI-written articles, etc.)",
    minimum_disclosure: "Mark output as artificially generated/manipulated, in machine-readable + (where appropriate) human-perceivable form.",
    template_visual: "Watermark or tag: 'AI-Generated Content — produced by [System Name] on [Date]'",
    template_text: "Disclosure paragraph at top of AI-written articles: 'This content was generated by [System Name] (AI). It has [/has not] been reviewed and edited by a human.'",
    technical_marking: "C2PA content credentials or equivalent industry standard recommended for image/video",
  },
  emotion_recognition: {
    when_required: "AI system performs emotion recognition or biometric categorization on natural persons",
    minimum_disclosure: "Inform persons exposed to the system of its operation. Process personal data lawfully.",
    template: "Notice: This system uses emotion recognition / biometric categorization. By [continuing/proceeding], you acknowledge this disclosure. You may opt out at [link].",
    additional_obligation: "GDPR Article 9 special category processing rules apply",
  },
} as const;

// =====================================================
// AI LITERACY OBLIGATIONS (Article 4)
// =====================================================
const AI_LITERACY = {
  scope: "All providers AND deployers of AI systems must ensure sufficient AI literacy among their staff and persons dealing with operation/use on their behalf, regardless of risk tier.",
  enforcement_date: "2025-02-02",
  by_role: {
    sales_team: {
      role: "Sales / SDR / AE",
      minimum_literacy: [
        "Understand AI system being sold (provider) or used (deployer) in customer-facing context",
        "Distinguish AI vs human responses in customer interactions",
        "Recognize when transparency disclosure is required (chatbot deployment)",
        "Know escalation path for AI errors / customer complaints about AI",
      ],
      training_recommendation: "1-2 hour onboarding + quarterly refresher",
    },
    engineering_team: {
      role: "Engineering / ML",
      minimum_literacy: [
        "Risk classification of systems built (high-risk vs limited vs minimal)",
        "Documentation requirements (technical file, model card, dataset documentation)",
        "Bias testing + adversarial evaluation methods",
        "Logging + record-keeping obligations",
      ],
      training_recommendation: "Half-day workshop + ongoing review process at each system release",
    },
    leadership: {
      role: "Founders / C-Suite / Compliance leads",
      minimum_literacy: [
        "Conformity assessment process for high-risk systems",
        "Provider vs deployer obligations distinction",
        "Fine exposure ranges (up to 7% global revenue)",
        "Authorized representative requirement (non-EU providers)",
        "Liability allocation between provider/deployer/importer/distributor",
      ],
      training_recommendation: "Half-day with regulatory counsel + annual update",
    },
    customer_facing_ops: {
      role: "Customer Success / Support",
      minimum_literacy: [
        "How to identify + escalate AI compliance complaints",
        "Customer transparency disclosure language",
        "Documentation of AI-related incidents",
      ],
      training_recommendation: "1-hour onboarding + script reference",
    },
  },
} as const;

// =====================================================
// ENFORCEMENT TIMELINE
// =====================================================
const ENFORCEMENT_TIMELINE = {
  "2024-08-01": "EU AI Act enters into force (Regulation 2024/1689 published in EU Official Journal)",
  "2025-02-02": [
    "Prohibitions on prohibited AI practices apply (Article 5)",
    "AI literacy obligations apply (Article 4) — providers + deployers must ensure staff AI literacy",
  ],
  "2025-08-02": [
    "GPAI provider obligations apply (Articles 51-56)",
    "Penalties + governance structure operational",
    "Codes of practice obligations begin",
    "Member States must designate competent authorities",
  ],
  "2026-08-02": [
    "MAIN APPLICATION DATE",
    "High-risk AI obligations apply (Annex III categories)",
    "Transparency obligations apply (Article 50)",
    "Conformity assessment + CE marking required for new high-risk systems",
    "EU database registration operational",
  ],
  "2027-08-02": [
    "Extended deadline for high-risk AI in safety components of regulated products (Annex I)",
    "Pre-existing GPAI models brought to market before 2025-08-02 must achieve compliance",
  ],
  "2030+": [
    "Pre-existing high-risk AI systems placed on market before 2026-08-02 may have transition periods (case-by-case)",
  ],
} as const;

// =====================================================
// GPAI SYSTEMIC-RISK SCORING
// =====================================================
const GPAI_SYSTEMIC_RISK_INDICATORS = {
  presumption_threshold: {
    metric: "Cumulative compute (FLOPs) used in training",
    threshold: "10^25 FLOPs",
    note: "Crossing this triggers presumption of systemic risk; provider must comply with additional obligations or rebut the presumption.",
  },
  qualitative_factors: [
    "Number of registered EU end-users (proxy for societal reach)",
    "Modalities (text, image, audio, video, multi-modal)",
    "Capability benchmarks (reasoning, coding, scientific)",
    "Reach across critical sectors (healthcare, finance, education, public administration)",
    "Adaptability + agentic capabilities (autonomous tool use, planning)",
    "Open-source vs proprietary distribution",
  ],
  designation_authority: "European Commission, advised by AI Office + scientific panel of independent experts",
  current_designations: {
    note: "List evolving. As of Q2 2026, expected designations include: GPT-4-class models, Claude-3+-class models, Gemini-Ultra-class, certain open-weight frontier models. Final list maintained by Commission.",
  },
} as const;

// =====================================================
// MCP SERVER SETUP
// =====================================================
const server = new Server(
  { name: "eu-ai-act-mcp", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// =====================================================
// TOOLS LIST
// =====================================================
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "assess_ai_act_risk_category",
      description: "Classifies an AI system into the EU AI Act risk tier (prohibited / high-risk / limited-risk / minimal-risk / GPAI). Returns the tier classification with reasoning, applicable obligations, and fine exposure.",
      inputSchema: {
        type: "object",
        properties: {
          system_description: { type: "string", description: "Plain-language description of the AI system, its purpose, deployment context, and intended end-users." },
          deployment_sector: { type: "string", description: "Sector where the AI is deployed (e.g. employment, education, finance, healthcare, marketing, sales, B2B SaaS, customer service)." },
          end_users: { type: "string", description: "Who interacts with the system (e.g. enterprise B2B users, EU consumers, employees, regulated professionals)." },
        },
        required: ["system_description"],
      },
    },
    {
      name: "get_high_risk_obligations",
      description: "Returns the structured list of obligations applicable to a high-risk AI system per the EU AI Act (Articles 9-15, 17, 47, 49). Includes risk management, data governance, technical docs, logging, transparency, human oversight, accuracy/robustness, QMS, conformity assessment, declaration of conformity, EU database registration.",
      inputSchema: {
        type: "object",
        properties: {
          system_type: { type: "string", description: "Type of high-risk AI system (e.g. employment AI, credit scoring, biometric ID, etc.)" },
        },
        required: [],
      },
    },
    {
      name: "get_provider_vs_deployer_responsibilities",
      description: "Returns the split of responsibilities between provider, deployer, importer, distributor, and authorized representative for a given AI system role.",
      inputSchema: {
        type: "object",
        properties: {
          role: { type: "string", description: "One of: provider, deployer, importer, distributor, authorized_representative", enum: ["provider", "deployer", "importer", "distributor", "authorized_representative"] },
          system_type: { type: "string", description: "Type of AI system (high-risk / limited / minimal / GPAI)" },
        },
        required: ["role"],
      },
    },
    {
      name: "get_general_purpose_ai_obligations",
      description: "Returns GPAI obligations for foundation model providers, including base obligations and systemic-risk obligations triggered by 10^25 FLOPs threshold.",
      inputSchema: {
        type: "object",
        properties: {
          model_capabilities: { type: "string", description: "Description of model capabilities (modalities, parameters, training compute, distribution)." },
          systemic_risk_designation: { type: "string", description: "Whether the model has been designated as systemic-risk by Commission. Enum: yes / no / under_review", enum: ["yes", "no", "under_review"] },
        },
        required: ["model_capabilities"],
      },
    },
    {
      name: "get_transparency_disclosure_template",
      description: "Returns Article 50 transparency disclosure templates for chatbots, AI-generated content, emotion recognition, or biometric categorization. Includes minimum disclosure text + placement guidance.",
      inputSchema: {
        type: "object",
        properties: {
          system_type: { type: "string", description: "One of: chatbot / ai_generated_content / emotion_recognition / biometric_categorization", enum: ["chatbot", "ai_generated_content", "emotion_recognition", "biometric_categorization"] },
          deployment_context: { type: "string", description: "Specific deployment context (e.g. EU consumer-facing chatbot, AI-written marketing content, workplace emotion monitoring)." },
        },
        required: ["system_type"],
      },
    },
    {
      name: "get_ai_literacy_obligations",
      description: "Returns Article 4 AI literacy training requirements for staff role (sales / engineering / leadership / customer success / etc.). Includes minimum literacy topics + recommended training cadence.",
      inputSchema: {
        type: "object",
        properties: {
          staff_role: { type: "string", description: "Role of staff: sales_team / engineering_team / leadership / customer_facing_ops / etc.", enum: ["sales_team", "engineering_team", "leadership", "customer_facing_ops"] },
        },
        required: ["staff_role"],
      },
    },
    {
      name: "get_enforcement_timeline",
      description: "Returns the EU AI Act enforcement timeline showing which provisions apply when (Feb 2025 prohibitions, Aug 2025 GPAI rules, Aug 2026 main application, Aug 2027 extended deadlines).",
      inputSchema: {
        type: "object",
        properties: {
          provision: { type: "string", description: "Optional: filter to a specific provision (e.g. 'high_risk', 'gpai', 'transparency', 'literacy', 'prohibitions'). Omit to return full timeline." },
        },
        required: [],
      },
    },
  ],
}));

// =====================================================
// TOOL CALL HANDLER
// =====================================================
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const name = request.params.name;
  const args = (request.params.arguments || {}) as any;

  let result: any;

  switch (name) {
    case "assess_ai_act_risk_category": {
      const desc = (args.system_description || "").toLowerCase();
      const sector = (args.deployment_sector || "").toLowerCase();
      const users = (args.end_users || "").toLowerCase();
      let tier: keyof typeof RISK_CATEGORIES = "minimal_risk";
      const reasoning: string[] = [];

      // Prohibited markers
      if (/social scoring|subliminal|emotion recognition.*workplace|emotion recognition.*school|untargeted scrap.*facial|predictive policing.*profiling/i.test(desc + sector)) {
        tier = "prohibited";
        reasoning.push("System description contains markers of prohibited AI practices under Article 5.");
      }
      // High-risk Annex III markers
      else if (/credit scor|insurance pric|hiring|recruitment|exam|admission|biometric|critical infrastructure|migration|asylum|polygraph|justice|election|water|gas|electricity/i.test(desc + sector + users)) {
        tier = "high_risk";
        reasoning.push("System falls under Annex III high-risk categories (employment, credit, biometric, critical infrastructure, justice, etc.).");
      }
      // GPAI markers
      else if (/foundation model|llm|large language|gpt|claude|gemini|general.purpose.ai|gpai/i.test(desc)) {
        tier = "general_purpose_ai";
        reasoning.push("System appears to be a general-purpose AI model.");
      }
      // Limited-risk transparency markers
      else if (/chatbot|conversational ai|deepfake|synthetic media|ai.generated content|generative/i.test(desc)) {
        tier = "limited_risk";
        reasoning.push("System triggers Article 50 transparency obligations (interactive AI / synthetic content).");
      }
      // Minimal otherwise
      else {
        reasoning.push("System does not fall under prohibited, high-risk Annex III, GPAI, or limited-risk transparency categories. Defaults to minimal-risk classification.");
        reasoning.push("REMINDER: Article 4 AI literacy obligations still apply regardless of risk tier.");
      }

      result = {
        meta: MCP_META,
        classification: RISK_CATEGORIES[tier],
        reasoning,
        next_steps: [
          tier === "prohibited" ? "STOP. Do not build/deploy/sell. Article 5 prohibits this system." : "",
          tier === "high_risk" ? "Plan for conformity assessment + CE marking before EU market placement (deadline 2026-08-02)." : "",
          tier === "general_purpose_ai" ? "Determine if systemic-risk threshold (10^25 FLOPs) triggered; comply with Articles 51-56." : "",
          tier === "limited_risk" ? "Implement Article 50 transparency disclosures." : "",
          "Implement Article 4 AI literacy training for all relevant staff (deadline 2025-02-02 already passed).",
        ].filter(Boolean),
      };
      break;
    }

    case "get_high_risk_obligations": {
      result = {
        meta: MCP_META,
        risk_tier: RISK_CATEGORIES.high_risk,
        critical_articles: [
          "Article 9 — Risk management system (continuous, iterative, documented)",
          "Article 10 — Data governance (training/validation/test data quality, bias mitigation)",
          "Article 11 + Annex IV — Technical documentation",
          "Article 12 — Record-keeping (automatic logs, traceability)",
          "Article 13 — Transparency to deployers (instructions for use)",
          "Article 14 — Human oversight (designated competent persons)",
          "Article 15 — Accuracy, robustness, cybersecurity",
          "Article 17 — Quality management system",
          "Article 47 — EU declaration of conformity",
          "Article 49 — Registration in EU database",
        ],
        pre_market_steps: [
          "1. Risk management system established + documented",
          "2. Training data quality + bias assessment per Article 10",
          "3. Technical documentation drafted per Annex IV",
          "4. Conformity assessment (internal control or notified body, depending on system type)",
          "5. EU declaration of conformity drafted + signed",
          "6. CE marking applied",
          "7. Registration in EU AI database",
          "8. Post-market monitoring plan in place",
        ],
        ongoing_obligations: [
          "Logging + record-keeping for traceability",
          "Serious incident reporting to national competent authority within 15 days",
          "Post-market monitoring + corrective actions",
          "Cooperation with authorities on documentation requests",
          "Periodic re-assessment if substantial modification",
        ],
      };
      break;
    }

    case "get_provider_vs_deployer_responsibilities": {
      const role = (args.role || "provider") as keyof typeof ROLES;
      result = {
        meta: MCP_META,
        role: ROLES[role] || ROLES.provider,
        cross_role_notes: [
          "Provider can become deployer when also using its own AI internally — both sets of obligations apply.",
          "Non-EU providers MUST appoint authorized representative for high-risk systems (Article 22).",
          "Substantial modification by a deployer can convert deployer into provider (Article 25).",
        ],
      };
      break;
    }

    case "get_general_purpose_ai_obligations": {
      const designation = args.systemic_risk_designation || "no";
      result = {
        meta: MCP_META,
        gpai_tier: RISK_CATEGORIES.general_purpose_ai,
        base_obligations: RISK_CATEGORIES.general_purpose_ai.base_obligations,
        systemic_risk_obligations: designation === "yes" ? RISK_CATEGORIES.general_purpose_ai.systemic_risk_obligations : ["Not currently designated as systemic-risk. Monitor Commission designations."],
        threshold_indicators: GPAI_SYSTEMIC_RISK_INDICATORS,
        codes_of_practice: "GPAI providers may comply via approved codes of practice (developed by AI Office). Adherence to a code creates presumption of compliance.",
      };
      break;
    }

    case "get_transparency_disclosure_template": {
      const t = (args.system_type || "chatbot") as keyof typeof TRANSPARENCY_TEMPLATES;
      result = {
        meta: MCP_META,
        article_reference: "Article 50 — Transparency Obligations for Certain AI Systems",
        template: TRANSPARENCY_TEMPLATES[t] || TRANSPARENCY_TEMPLATES.chatbot,
        cross_compliance_notes: [
          "GDPR transparency obligations (Articles 12-14) apply in parallel.",
          "Consumer law (UCPD, Digital Services Act) may impose additional disclosure requirements.",
          "Sector-specific rules (financial services, healthcare) may require enhanced disclosures.",
        ],
      };
      break;
    }

    case "get_ai_literacy_obligations": {
      const role = (args.staff_role || "sales_team") as keyof typeof AI_LITERACY.by_role;
      result = {
        meta: MCP_META,
        article: "Article 4 — AI Literacy",
        scope: AI_LITERACY.scope,
        enforcement_date: AI_LITERACY.enforcement_date,
        role_specific: AI_LITERACY.by_role[role] || AI_LITERACY.by_role.sales_team,
        documentation_recommendation: "Maintain training records per role/employee for audit purposes.",
      };
      break;
    }

    case "get_enforcement_timeline": {
      const provision = (args.provision || "").toLowerCase();
      let filtered = ENFORCEMENT_TIMELINE;
      if (provision) {
        const f: Record<string, any> = {};
        for (const [date, items] of Object.entries(ENFORCEMENT_TIMELINE)) {
          const itemsArr = Array.isArray(items) ? items : [items];
          const matches = itemsArr.filter(s => s.toLowerCase().includes(provision));
          if (matches.length > 0) f[date] = matches;
        }
        filtered = f as any;
      }
      result = {
        meta: MCP_META,
        regulation: "Regulation (EU) 2024/1689",
        timeline: filtered,
        critical_dates: {
          already_in_force: "2025-02-02 — Prohibitions + AI literacy",
          imminent: "2026-08-02 — High-risk + transparency obligations (MAIN APPLICATION)",
        },
      };
      break;
    }

    default:
      result = { error: `Unknown tool: ${name}` };
  }

  return {
    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
  };
});

// =====================================================
// START SERVER
// =====================================================
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("EU AI Act Compliance MCP Server v1.0.0 running on stdio");
}

main().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});
