export const Fragment = Symbol.for("reachlite.fragment");

export function jsx(type, props, key) {
  return {
    type,
    props: props ?? {},
    key: key ?? props?.key ?? null
  };
}

export const jsxs = jsx;

export function jsxDEV(type, props, key) {
  return jsx(type, props, key);
}

export function createElement(type, props, ...children) {
  const nextProps = { ...(props ?? {}) };
  const key = nextProps.key ?? null;
  delete nextProps.key;

  if (children.length === 1) nextProps.children = children[0];
  if (children.length > 1) nextProps.children = children;

  return jsx(type, nextProps, key);
}
