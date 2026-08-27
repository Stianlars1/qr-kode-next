import { Header } from "./components/header/header";
import { Generator } from "./features/generator/generator";
import "./page.scss";

export default function Home() {
  return (
    <main className="page">
      <Header />
      <Generator />
    </main>
  );
}
