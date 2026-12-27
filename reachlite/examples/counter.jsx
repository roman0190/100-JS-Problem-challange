/** @jsxImportSource reachlite */
import { createRoot, useState } from "reachlite";
import { Fragment } from "reachlite/jsx-runtime";

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <Fragment>
      <h1>ReachLite counter</h1>
      <p>Count: {count}</p>
      <button onClick={() => setCount((value) => value + 1)}>
        Increase
      </button>
    </Fragment>
  );
}

createRoot(document.getElementById("app")).render(<Counter />);
