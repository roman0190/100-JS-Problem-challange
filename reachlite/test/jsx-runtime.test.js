import test from "node:test";
import assert from "node:assert/strict";
import { createElement, Fragment, jsx, jsxs } from "../src/jsx-runtime.js";
import { useState, useEffect, useMemo, useRef } from "../src/hooks.js";

test("jsx creates an element descriptor", () => {
  const node = jsx("h1", { children: "Hello" });
  assert.equal(node.type, "h1");
  assert.equal(node.props.children, "Hello");
  assert.equal(node.key, null);
});

test("jsxs supports multiple children and Fragment", () => {
  const node = jsxs(Fragment, { children: [jsx("span", { children: "A" }), jsx("span", { children: "B" })] });
  assert.equal(node.type, Fragment);
  assert.equal(node.props.children.length, 2);
});

test("createElement preserves keys and variadic children", () => {
  const node = createElement("ul", { key: "list" },
    createElement("li", null, "One"),
    createElement("li", null, "Two")
  );
  assert.equal(node.key, "list");
  assert.equal(node.props.children.length, 2);
});

test("hooks fail with a useful message outside a component render", () => {
  for (const hook of [useState, useEffect, useMemo, useRef]) {
    assert.throws(() => hook(() => {}), /only be called while a function component is rendering/);
  }
});
