export interface ToolExecutionResult {
  name: string;
  result: Record<string, unknown>;
}

export const argusToolDeclarations = [
  {
    name: "getSystemTelemetry",
    description:
      "Returns live ARGUS runtime telemetry including server time (IST), deployment environment, Redis status, and active AI routing.",
    parameters: {
      type: "OBJECT",
      properties: {},
    },
  },
  {
    name: "runProgram12A",
    description:
      "Runs diagnostic routine Program 12A and returns simulated drift, subsystem health, and latency metrics.",
    parameters: {
      type: "OBJECT",
      properties: {},
    },
  },
  {
    name: "calculateExpression",
    description: "Safely evaluates a mathematical expression for quick calculations.",
    parameters: {
      type: "OBJECT",
      properties: {
        expression: {
          type: "STRING",
          description: "The math expression to evaluate, e.g., '(250 * 1.18) + 40'",
        },
      },
      required: ["expression"],
    },
  },
];

export async function executeArgusTool(
  name: string,
  args: Record<string, unknown>
): Promise<ToolExecutionResult> {
  if (name === "getSystemTelemetry") {
    const now = new Date();
    const istTime = now.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "medium",
    });

    return {
      name,
      result: {
        status: "NOMINAL",
        timestampIST: istTime,
        environment: process.env.VERCEL_ENV || "local",
        persistence: process.env.UPSTASH_REDIS_REST_URL
          ? "UPSTASH_REDIS_CONNECTED"
          : "MEMORY_FALLBACK",
        primaryEngine: "gemini-3.8-flash",
        failoverEngine: "groq/llama-3.3-70b-versatile",
      },
    };
  }

  if (name === "runProgram12A") {
    const driftPercent = Math.floor(Math.random() * 15) + 22; // 22–36%
    return {
      name,
      result: {
        program: "12A",
        status: "COMPLETE",
        drift: `${driftPercent}%`,
        recommendation:
          driftPercent > 30
            ? "Recalibration advised before next cycle."
            : "Within acceptable tolerance.",
      },
    };
  }

  if (name === "calculateExpression") {
    const raw = String(args.expression || "").trim();
    if (!/^[0-9+\-*/().\s]+$/.test(raw)) {
      return { name, result: { error: "Invalid characters in expression." } };
    }
    try {
      const value = Function(`"use strict"; return (${raw})`)();
      return { name, result: { expression: raw, value } };
    } catch {
      return { name, result: { error: "Failed to evaluate expression." } };
    }
  }

  return { name, result: { error: `Unknown tool: ${name}` } };
}
