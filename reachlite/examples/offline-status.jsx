/** @jsxImportSource reachlite */
import { createRoot, useOnlineStatus } from "reachlite";
import { Fragment } from "reachlite/jsx-runtime";

function NetworkStatus() {
  const online = useOnlineStatus();

  return (
    <Fragment>
      <h2>Connection status</h2>
      <p>{online ? "You are online" : "You are offline"}</p>
    </Fragment>
  );
}

createRoot(document.getElementById("app")).render(<NetworkStatus />);
