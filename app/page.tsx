import { CrossLink } from "./components/crosslink/crosslink";
import { Header } from "./components/header/header";
import { Generator } from "./features/generator/generator";
import { Guide } from "./features/guide/guide";
import { Insights } from "./features/insights/insights";
import "./page.scss";

export default function Home() {
  return (
    <main className="page">
      <Header />
      <Generator />
      <Insights />
      <Guide />
      <CrossLink />
    </main>
  );
}
