import assert from "node:assert/strict";
import test from "node:test";

import builder from "./mod.ts";

const testDirectives = (
  message: string,
  directives: Readonly<Record<string, string[] | string | boolean>>,
  expected: ReadonlyArray<string>,
) => {
  test(`${message} (as object)`, () => {
    const result = builder({ directives });
    const normalized = result.split("; ").sort();
    assert.deepEqual(normalized, expected, message);
  });

  test(`${message} (as Map)`, () => {
    const result = builder({ directives: new Map(Object.entries(directives)) });
    const normalized = result.split("; ").sort();
    assert.deepEqual(normalized, expected, message);
  });
};

testDirectives("no directives", {}, [""]);

testDirectives(
  "directives with camelCased keys",
  {
    whatThe: "heck",
    defaultSrc: "'self'",
    playtimeIsOver: ["star", "fox"],
  },
  ["default-src 'self'", "playtime-is-over star fox", "what-the heck"],
);

testDirectives(
  "directives with dash-separated keys",
  {
    "do-a": "barrel roll",
    "default-src": "'self'",
    "andross-has-ordered-us": ["to", "take", "you", "down"],
  },
  [
    "andross-has-ordered-us to take you down",
    "default-src 'self'",
    "do-a barrel roll",
  ],
);

testDirectives(
  "directives with a mix of key types",
  {
    "hey-einstein": "i'm on your side",
    defaultSrc: "'self'",
    falco: ["lombardi"],
  },
  ["default-src 'self'", "falco lombardi", "hey-einstein i'm on your side"],
);

testDirectives(
  "directives with weird keys",
  {
    "lots--of----dashes": "wow",
    ALLCAPS: "YELLING",
    InotALWAYScapsNOPE: "ok",
  },
  ["allcaps YELLING", "inot-alwayscaps-nope ok", "lots--of----dashes wow"],
);

testDirectives(
  "directives with empty values",
  {
    these: "",
    are: [],
    empty: [""],
    values: true,
  },
  ["are", "empty", "these", "values"],
);

testDirectives(
  "does not include directives if the value is false",
  {
    included: "yes",
    skipped: false,
  },
  ["included yes"],
);

testDirectives(
  "allows directives with names on Object.prototype",
  {
    constructor: "foo",
    hasOwnProperty: "bar",
  },
  ["constructor foo", "has-own-property bar"],
);

test("throws when passed two keys of different types but the same names", () => {
  assert.throws(() => {
    builder({
      directives: { defaultSrc: "'self'", "default-src": "falco.biz" },
    });
  });
});
