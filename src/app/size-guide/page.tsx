import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = { title: "Size Guide" };

const ROWS = [
  ["35", "2.5", "5", "22.5"], ["36", "3.5", "6", "23.0"], ["37", "4.5", "7", "23.8"],
  ["38", "5.5", "8", "24.5"], ["39", "6.5", "9", "25.2"], ["40", "7", "9.5", "25.9"],
  ["41", "8", "10.5", "26.6"], ["42", "9", "11.5", "27.3"], ["43", "9.5", "12", "28.0"],
  ["44", "10.5", "13", "28.7"], ["45", "11.5", "14", "29.4"], ["46", "12", "14.5", "30.1"],
];

export default function SizeGuidePage() {
  return (
    <InfoPage title="Size Guide" breadcrumb="Size Guide">
      <p>Measure your foot from heel to longest toe while standing, then match the length to the table below. If you fall between two sizes, take the larger one.</p>
      <table className="w-full border-collapse text-[13px] max-w-[620px]">
        <thead><tr className="border-b border-ink text-left text-ink font-bold uppercase text-[12px]"><th className="py-2">EU</th><th className="py-2">UK</th><th className="py-2">US</th><th className="py-2">Foot length (cm)</th></tr></thead>
        <tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line">{r.map((c, i) => <td key={i} className="py-2 text-ink">{c}</td>)}</tr>)}</tbody>
      </table>
      <h2>Junior sizes</h2>
      <p>Junior footwear runs from EU 22 (toddlers) to EU 34. School shoes and trainers with adjustable straps offer extra room for growth.</p>
      <h2>Fit</h2>
      <p>Regular Fit follows standard proportions. Wide Fit adds width across the forefoot — look for the fit label on each product card.</p>
    </InfoPage>
  );
}
