import "./App.css";
import Scene from "./Scene";

function ThreeCanvas() {
  return <Scene debug />;
}

export default function App() {
  return (
    <main className="App">
      <ThreeCanvas />
    </main>
  );
}
