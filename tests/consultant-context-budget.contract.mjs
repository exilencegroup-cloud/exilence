import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const routeSource = readFileSync(join(root, "app/api/consultant/route.ts"), "utf8");

assert.match(
  routeSource,
  /OPENAI_CONSULTANT_MODEL/,
  "consultant route should make the OpenAI model configurable"
);

assert.match(
  routeSource,
  /gpt-5\.4-mini/,
  "consultant route should default to a larger-context chat model"
);

assert.doesNotMatch(
  routeSource,
  /model:\s*"gpt-4"/,
  "consultant route should not use the old 8K-context gpt-4 model"
);

assert.match(
  routeSource,
  /trimConsultantHistory/,
  "consultant route should trim chat history before sending it to OpenAI"
);

assert.doesNotMatch(
  routeSource,
  /\.\.\.\(history\s*\|\|\s*\[\]\)/,
  "consultant route should not forward unbounded incoming history"
);

assert.doesNotMatch(
  routeSource,
  /max_tokens:\s*6000/,
  "consultant route should not reserve 6000 output tokens for short chat replies"
);
