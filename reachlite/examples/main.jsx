import { createRoot, useOnlineStatus, useState } from "reachlite";

function App() {
  const online = useOnlineStatus();
  const [count, setCount] = useState(0);

  return (
    <main style={{ fontFamily: "system-ui", maxWidth: "640px", margin: "48px auto", padding: "24px" }}>
      <h1>ReachLite</h1>
      <p>JSX UI + offline-first browser utilities</p>
      <p>
        Network: <strong>{online ? "Online" : "Offline"}</strong>
      </p>
      <section>
        <h2>Interactive component</h2>
        <p>Count: {count}</p>
        <button onClick={() => setCount((value) => value + 1)}>
          Increase
        </button>
      </section>
      <p>Try switching your device to airplane mode to see the network status update.</p>
    </main>
  );
}

createRoot(document.getElementById("app")).render(<App />);
