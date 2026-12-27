import test from "node:test";
import assert from "node:assert/strict";
import { createRoot } from "../src/renderer.js";
import { jsx } from "../src/jsx-runtime.js";
import { useEffect, useState } from "../src/hooks.js";

class FakeNode {
  constructor(ownerDocument) {
    this.ownerDocument = ownerDocument;
    this.childNodes = [];
    this.parentNode = null;
  }

  appendChild(node) {
    if (node.isFragment) {
      for (const child of [...node.childNodes]) this.appendChild(child);
      node.childNodes = [];
      return node;
    }
    node.parentNode = this;
    this.childNodes.push(node);
    return node;
  }

  replaceChildren(...nodes) {
    this.childNodes = [];
    for (const node of nodes) this.appendChild(node);
  }

  get textContent() {
    return this.childNodes.map((node) => node.textContent).join("");
  }
}

class FakeText extends FakeNode {
  constructor(ownerDocument, value) {
    super(ownerDocument);
    this.value = value;
  }

  get textContent() {
    return this.value;
  }
}

class FakeElement extends FakeNode {
  constructor(ownerDocument, tagName) {
    super(ownerDocument);
    this.tagName = tagName;
    this.attributes = new Map();
    this.listeners = new Map();
    this.style = { setProperty() {} };
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  addEventListener(name, callback) {
    this.listeners.set(name, callback);
  }

  dispatch(name) {
    this.listeners.get(name)?.({ type: name, target: this });
  }
}

class FakeDocument {
  createElement(tagName) {
    return new FakeElement(this, tagName);
  }

  createTextNode(value) {
    return new FakeText(this, value);
  }

  createDocumentFragment() {
    const fragment = new FakeNode(this);
    fragment.isFragment = true;
    return fragment;
  }
}

function createContainer() {
  const document = new FakeDocument();
  return new FakeElement(document, "root");
}

test("createRoot renders a function component and updates useState", async () => {
  const container = createContainer();

  function Counter() {
    const [count, setCount] = useState(0);
    return jsx("button", {
      onClick: () => setCount((value) => value + 1),
      children: String(count)
    });
  }

  const root = createRoot(container);
  root.render(jsx(Counter, {}));
  assert.equal(container.textContent, "0");

  container.childNodes[0].dispatch("click");
  await new Promise((resolve) => queueMicrotask(resolve));
  assert.equal(container.textContent, "1");

  root.unmount();
  assert.equal(container.textContent, "");
});

test("useEffect cleanup runs when a root unmounts", () => {
  const container = createContainer();
  const events = [];

  function Example() {
    useEffect(() => {
      events.push("mounted");
      return () => events.push("cleaned");
    }, []);
    return jsx("p", { children: "ready" });
  }

  const root = createRoot(container);
  root.render(jsx(Example, {}));
  assert.deepEqual(events, ["mounted"]);

  root.unmount();
  assert.deepEqual(events, ["mounted", "cleaned"]);
});

test("createRoot reuses the same root for a container", () => {
  const container = createContainer();
  assert.equal(createRoot(container), createRoot(container));
});
