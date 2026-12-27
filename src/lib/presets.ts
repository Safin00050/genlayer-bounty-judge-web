export interface RubricPreset {
  name: string;
  title: string;
  rewardLabel: string;
  description: string;
  passingScore: number;
  criterionPassScore: number;
  revisionFloor: number;
  criteria: {
    id: string;
    requirement: string;
    weight: number;
    mandatory: boolean;
  }[];
  plainTextRubric: string;
}

export const BOUNTY_PRESETS: RubricPreset[] = [
  {
    name: "Intelligent Contract Documentation",
    title: "Write a GenLayer Contract Technical Guide",
    rewardLabel: "100 GEN settled off chain by creator",
    description:
      "Publish a clear public guide explaining an Intelligent Contract architecture, lifecycle transitions, validator consensus logic, and local testing commands.",
    passingScore: 70,
    criterionPassScore: 60,
    revisionFloor: 40,
    criteria: [
      {
        id: "architecture",
        requirement: "Clearly explains contract purpose, storage fields, and public write or view methods",
        weight: 40,
        mandatory: true,
      },
      {
        id: "consensus",
        requirement: "Explains how non deterministic calls and validator agreement rules work",
        weight: 35,
        mandatory: false,
      },
      {
        id: "reproducibility",
        requirement: "Includes concrete test commands and deployment steps a builder can run",
        weight: 25,
        mandatory: false,
      },
    ],
    plainTextRubric:
      "Clear contract architecture and public methods (40%, mandatory). Validator consensus explanation (35%). Concrete build and test commands (25%).",
  },
  {
    name: "Security Audit Memo",
    title: "Audit a Public Smart Contract Repository",
    rewardLabel: "250 USDC paid upon approval",
    description:
      "Deliver a public security review covering access control checks, prompt injection boundaries, state machine invariants, and concrete remediation steps.",
    passingScore: 75,
    criterionPassScore: 65,
    revisionFloor: 45,
    criteria: [
      {
        id: "access_control",
        requirement: "Verifies caller authorization rules and role separation across all write paths",
        weight: 35,
        mandatory: true,
      },
      {
        id: "injection_defense",
        requirement: "Reviews how untrusted web content and user inputs are isolated from model prompts",
        weight: 35,
        mandatory: true,
      },
      {
        id: "remediations",
        requirement: "Provides concrete code level fixes with clear severity notes",
        weight: 30,
        mandatory: false,
      },
    ],
    plainTextRubric:
      "Caller access control audit (35%, mandatory). Prompt injection isolation review (35%, mandatory). Actionable remediation notes (30%).",
  },
  {
    name: "SDK Integration Tutorial",
    title: "Build a Minimal Studionet Client Example",
    rewardLabel: "75 GEN sponsor grant",
    description:
      "Publish an open source tutorial showing how to read contract state, send signed transactions, and inspect consensus receipts on GenLayer Studionet.",
    passingScore: 70,
    criterionPassScore: 60,
    revisionFloor: 40,
    criteria: [
      {
        id: "working_code",
        requirement: "Shows complete TypeScript or Python client setup with real contract calls",
        weight: 50,
        mandatory: true,
      },
      {
        id: "receipt_handling",
        requirement: "Demonstrates waiting for consensus acceptance and handling error states",
        weight: 30,
        mandatory: false,
      },
      {
        id: "clarity",
        requirement: "Readable walkthrough with minimal boilerplate and working links",
        weight: 20,
        mandatory: false,
      },
    ],
    plainTextRubric:
      "Complete client code with live contract calls (50%, mandatory). Receipt and error handling (30%). Clear readable walkthrough (20%).",
  },
];
