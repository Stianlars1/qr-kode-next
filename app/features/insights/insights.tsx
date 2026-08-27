"use client";
import { useEffect, useState } from "react";
import { Insights as InsightsData, fetchInsights } from "./insightsApi";
import "./insights.scss";

const formatCount = (value: number): string =>
  new Intl.NumberFormat("nb-NO").format(value);

export const Insights = () => {
  const [insights, setInsights] = useState<InsightsData | null>(null);

  useEffect(() => {
    let active = true;
    fetchInsights().then((data) => {
      if (active) setInsights(data);
    });
    return () => {
      active = false;
    };
  }, []);

  /* Statistics are a nice-to-have; if Firestore is unreachable the section
     simply stays empty instead of showing a loading state. */
  if (!insights) return null;

  return (
    <p className="insights" role="status">
      <span>
        <strong>{formatCount(insights.generated)}</strong> QR-koder generert
      </span>
      <span aria-hidden="true">-</span>
      <span>
        <strong>{formatCount(insights.downloads)}</strong> nedlastinger
      </span>
      <span aria-hidden="true">-</span>
      <span>
        <strong>{formatCount(insights.addedLogo)}</strong> med logo
      </span>
    </p>
  );
};
