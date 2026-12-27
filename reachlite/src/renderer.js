import { Fragment } from "./jsx-runtime.js";
import { setActiveComponent } from "./hooks.js";

const roots = new WeakMap();

function isVNode(value) {
  return value !== null && typeof value === "object" && "type" in value && "props" in value;
}

function appendChildren(document, parent, children, path, build) {
  const values = Array.isArray(children) ? children : [children];
  values.forEach((child, index) => {
    const key = isVNode(child) && child.key != null ? String(child.key) : String(index);
    parent.appendChild(build(child, `${path}.${key}`));
  });
}

function setStyle(element, style) {
  if (!style || typeof style !== "object") return;
  for (const [name, value] of Object.entries(style)) {
    if (value == null || typeof value === "boolean") continue;
    const property = name.startsWith("--") || name.includes("-")
      ? name
      : name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
    element.style.setProperty(property, typeof value === "number" && value !== 0 && !["opacity", "zIndex", "fontWeight", "lineHeight", "flex", "order"].includes(name) ? `${value}px` : String(value));
  }
}

function setProperty(element, name, value) {
  if (name === "children" || name === "key" || name === "ref" || name === "dangerouslySetInnerHTML") return;
  if (name === "className") name = "class";
  if (name === "htmlFor") name = "for";

  if (/^on[A-Z]/.test(name) && typeof value === "function") {
    element.addEventListener(name.slice(2).toLowerCase(), value);
    return;
  }

  if (name === "style") {
    setStyle(element, value);
    return;
  }

  if (value == null || value === false) {
    element.removeAttribute(name);
    return;
  }

  if (value === true) {
    element.setAttribute(name, "");
    return;
  }

  if (name === "value" || name === "checked" || name === "selected") {
    element[name] = value;
    return;
  }

  if (typeof value === "function" || typeof value === "object") return;
  element.setAttribute(name, String(value));
}

function buildNode(root, value, path, activeInstances) {
  const document = root.container.ownerDocument ?? globalThis.document;

  if (value == null || typeof value === "boolean") return document.createTextNode("");
  if (typeof value === "string" || typeof value === "number") {
    return document.createTextNode(String(value));
  }

  if (Array.isArray(value)) {
    const fragment = document.createDocumentFragment();
    appendChildren(document, fragment, value, path, (child, childPath) => buildNode(root, child, childPath, activeInstances));
    return fragment;
  }

  if (!isVNode(value)) {
    throw new TypeError("ReachLite render() expects JSX nodes, strings, numbers, arrays, or null.");
  }

  const { type, props = {} } = value;

  if (type === Fragment) {
    const fragment = document.createDocumentFragment();
    appendChildren(document, fragment, props.children, path, (child, childPath) => buildNode(root, child, childPath, activeInstances));
    return fragment;
  }

  if (typeof type === "function") {
    let instance = root.instances.get(path);
    if (!instance || instance.type !== type) {
      if (instance) cleanupInstance(instance);
      instance = { type, hooks: [], hookIndex: 0 };
      root.instances.set(path, instance);
    }

    activeInstances.add(path);
    instance.hookIndex = 0;
    const previous = root.activeInstance;
    root.activeInstance = instance;
    setActiveComponent({ root, instance });

    let output;
    try {
      output = type({ ...props, children: props.children });
    } finally {
      root.activeInstance = previous;
      setActiveComponent(previous ? { root, instance: previous } : null);
    }

    return buildNode(root, output, `${path}.render`, activeInstances);
  }

  if (typeof type !== "string") {
    throw new TypeError("JSX element type must be a string, function, or Fragment.");
  }

  const element = document.createElement(type);
  for (const [name, propValue] of Object.entries(props)) {
    if (name === "dangerouslySetInnerHTML") {
      if (propValue?.__html != null) element.innerHTML = String(propValue.__html);
      continue;
    }
    setProperty(element, name, propValue);
  }

  if (!props.dangerouslySetInnerHTML) {
    appendChildren(document, element, props.children, path, (child, childPath) => buildNode(root, child, childPath, activeInstances));
  }

  if (typeof props.ref === "function") props.ref(element);
  else if (props.ref && typeof props.ref === "object") props.ref.current = element;

  return element;
}

function cleanupInstance(instance) {
  for (const hook of instance.hooks) {
    if (hook?.kind === "effect" && typeof hook.cleanup === "function") {
      hook.cleanup();
      hook.cleanup = undefined;
    }
  }
}

export function createRoot(container) {
  if (!container || typeof container.replaceChildren !== "function") {
    throw new TypeError("createRoot(container) expects a DOM element.");
  }

  const existing = roots.get(container);
  if (existing) return existing;

  const root = {
    container,
    instances: new Map(),
    pendingEffects: [],
    currentVNode: null,
    scheduled: false,
    render(vnode) {
      root.currentVNode = vnode;
      root.performRender();
    },
    performRender() {
      const activeInstances = new Set();
      root.pendingEffects = [];
      const output = buildNode(root, root.currentVNode, "root", activeInstances);
      container.replaceChildren(output);

      for (const [path, instance] of root.instances) {
        if (!activeInstances.has(path)) {
          cleanupInstance(instance);
          root.instances.delete(path);
        }
      }

      for (const pending of root.pendingEffects) {
        if (typeof pending.hook.cleanup === "function") pending.hook.cleanup();
        const cleanup = pending.effect();
        pending.hook.cleanup = typeof cleanup === "function" ? cleanup : undefined;
      }
    },
    schedule() {
      if (root.scheduled) return;
      root.scheduled = true;
      queueMicrotask(() => {
        root.scheduled = false;
        root.performRender();
      });
    },
    unmount() {
      for (const instance of root.instances.values()) cleanupInstance(instance);
      root.instances.clear();
      container.replaceChildren();
      roots.delete(container);
    }
  };

  roots.set(container, root);
  return root;
}
