export type SceneKind =
  | "maintenance"
  | "safety"
  | "marine"
  | "tracker"
  | "workplace"
  | "integration"
  | "power-platform"
  | "invoice"
  | "analytics"
  | "api"
  | "devops"
  | "backend"
  | "ai-agent";

export interface SceneSpec {
  kind: SceneKind;
  accent: string;
  secondary: string;
  label: string;
}

export const PROJECT_SCENES: Record<string, SceneSpec> = {
  "maintenance-management-system": {
    kind: "maintenance",
    accent: "#38d7be",
    secondary: "#526fe0",
    label: "ASSET CARE",
  },
  "safety-reporting-system": {
    kind: "safety",
    accent: "#f1a94e",
    secondary: "#52c8b3",
    label: "SAFETY SIGNALS",
  },
  "marine-pilot-management-system": {
    kind: "marine",
    accent: "#38c4e6",
    secondary: "#e6a14f",
    label: "MARINE OPERATIONS",
  },
  "tasken-project-tracker": {
    kind: "tracker",
    accent: "#9a7be8",
    secondary: "#4abbd8",
    label: "PROJECT CONTROL",
  },
  "microsoft-365-modern-workplace": {
    kind: "workplace",
    accent: "#8074df",
    secondary: "#46c9b0",
    label: "CONNECTED WORKPLACE",
  },
  "enterprise-microsoft-cloud-integration": {
    kind: "integration",
    accent: "#37aee0",
    secondary: "#58cda5",
    label: "CLOUD INTEGRATION",
  },
  "enterprise-power-platform": {
    kind: "power-platform",
    accent: "#2bc8a7",
    secondary: "#6a80e5",
    label: "LOW-CODE SYSTEMS",
  },
  "intelligent-invoice-automation": {
    kind: "invoice",
    accent: "#e9a94f",
    secondary: "#9476de",
    label: "DOCUMENT INTELLIGENCE",
  },
  "power-bi-performance": {
    kind: "analytics",
    accent: "#e8ab52",
    secondary: "#32baa1",
    label: "ANALYTICS ENGINE",
  },
  "enterprise-api-integration": {
    kind: "api",
    accent: "#3cbddc",
    secondary: "#d9a34e",
    label: "API EXCHANGE",
  },
  "enterprise-alm-devops": {
    kind: "devops",
    accent: "#9c78e0",
    secondary: "#3fbba4",
    label: "DELIVERY PIPELINE",
  },
  "aspnet-core-rest-api-engineering": {
    kind: "backend",
    accent: "#5a87d6",
    secondary: "#41bfaa",
    label: "BACKEND SERVICES",
  },
  "enterprise-ai-agent-engineering": {
    kind: "ai-agent",
    accent: "#a57be4",
    secondary: "#3dbbd9",
    label: "AGENT NETWORK",
  },
};
