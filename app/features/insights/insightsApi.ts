"use client";
import { doc, getDoc, increment, updateDoc } from "firebase/firestore";
import { db } from "../../components/firebase/firebase";

export interface Insights {
  generated: number;
  downloads: number;
  addedLogo: number;
}

const INSIGHTS_DOC = () => doc(db, "qr-kode", "insights");

export const fetchInsights = async (): Promise<Insights | null> => {
  try {
    const snapshot = await getDoc(INSIGHTS_DOC());
    return (snapshot.data() as Insights) ?? null;
  } catch {
    return null;
  }
};

/* Fire-and-forget stats - never in the way of the download itself. */
export const registerDownload = (withLogo: boolean): void => {
  void updateDoc(INSIGHTS_DOC(), {
    downloads: increment(1),
    generated: increment(1),
    ...(withLogo ? { addedLogo: increment(1) } : {}),
  }).catch(() => {});
};
