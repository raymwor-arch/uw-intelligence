import assert from "node:assert/strict";
import { test } from "node:test";
import { runSelfChecks } from "./self-check.ts";

test("stage 1 deterministic self-checks", () => {
  const failed = runSelfChecks().filter((check) => !check.pass);
  assert.deepEqual(
    failed.map((check) => ({ id: check.id, detail: check.detail })),
    [],
  );
});
