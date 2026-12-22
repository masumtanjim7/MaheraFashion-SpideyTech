"use client";

import type { SizeChart, SizeChartRow } from "@/types";
import { CloseIcon, RulerIcon } from "@/components/ui/Icons";

interface Props {
  value: SizeChart;
  onChange: (next: SizeChart) => void;
  availableSizes: string[];
}

const KURTI_PRESET: SizeChartRow[] = [
  { size: "S", chest: '36"', length: '40"', weight: "45–52 kg" },
  { size: "M", chest: '38"', length: '42"', weight: "53–60 kg" },
  { size: "L", chest: '40"', length: '43"', weight: "61–68 kg" },
  { size: "XL", chest: '42"', length: '44"', weight: "69–76 kg" },
  { size: "XXL", chest: '44"', length: '45"', weight: "77–85 kg" },
];

const ABAYA_PRESET: SizeChartRow[] = [
  { size: "52", chest: '40"', length: '52"', weight: "45–55 kg" },
  { size: "54", chest: '42"', length: '54"', weight: "56–65 kg" },
  { size: "56", chest: '44"', length: '56"', weight: "66–75 kg" },
  { size: "58", chest: '46"', length: '58"', weight: "76–88 kg" },
];

export default function SizeChartEditor({ value, onChange, availableSizes }: Props) {
  const toggleEnabled = (enabled: boolean) => {
    let rows = value.rows;
    if (enabled && rows.length === 0) {
      rows =
        availableSizes.length > 0
          ? availableSizes.map((s) => ({ size: s, length: "", weight: "", chest: "" }))
          : [{ size: "M", length: "", weight: "", chest: "" }];
    }
    onChange({ ...value, enabled, rows });
  };

  const updateRow = (idx: number, field: keyof SizeChartRow, val: string) => {
    const rows = value.rows.map((r, i) => (i === idx ? { ...r, [field]: val } : r));
    onChange({ ...value, rows });
  };

  const addRow = () => {
    onChange({
      ...value,
      rows: [...value.rows, { size: "", length: "", weight: "", chest: "" }],
    });
  };

  const removeRow = (idx: number) => {
    onChange({ ...value, rows: value.rows.filter((_, i) => i !== idx) });
  };

  const syncFromSizes = () => {
    if (!availableSizes.length) return;
    const existingMap = new Map(value.rows.map((r) => [r.size.toLowerCase(), r]));
    const rows = availableSizes.map(
      (s) => existingMap.get(s.toLowerCase()) ?? { size: s, length: "", weight: "", chest: "" }
    );
    onChange({ ...value, enabled: true, rows });
  };

  return (
    <div className="rounded-2xl border border-brand-200 bg-brand-50/40 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <RulerIcon width={17} height={17} className="text-brand-700" />
          <div>
            <p className="text-sm font-semibold text-brand-700">Size Chart (Length &amp; Weight)</p>
            <p className="text-[11px] text-foreground/60">
              Turn ON only for products that need a size guide. Leave OFF for sarees, bags, or accessories.
            </p>
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
          <input
            type="checkbox"
            checked={value.enabled}
            onChange={(e) => toggleEnabled(e.target.checked)}
            className="h-4 w-4 accent-brand-700"
          />
          {value.enabled ? "Enabled" : "Disabled"}
        </label>
      </div>

      {value.enabled && (
        <div className="space-y-3 border-t border-brand-200/70 pt-3">
          {/* Quick Presets & Unit */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-foreground/60">Quick Fill:</span>
              {availableSizes.length > 0 && (
                <button
                  type="button"
                  onClick={syncFromSizes}
                  className="rounded-lg border border-brand-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-50"
                >
                  Sync from Sizes
                </button>
              )}
              <button
                type="button"
                onClick={() => onChange({ ...value, enabled: true, rows: KURTI_PRESET.map((r) => ({ ...r })) })}
                className="rounded-lg border border-brand-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-50"
              >
                Kurti / 3-Piece
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...value, enabled: true, rows: ABAYA_PRESET.map((r) => ({ ...r })) })}
                className="rounded-lg border border-brand-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-50"
              >
                Abaya (52–58)
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-[11px] font-semibold text-foreground/60">Unit:</span>
              <select
                value={value.unit}
                onChange={(e) => onChange({ ...value, unit: e.target.value })}
                className="rounded-lg border border-brand-200 bg-white px-2 py-1 text-xs font-semibold text-brand-700 outline-none"
              >
                <option value="inches">Inches</option>
                <option value="cm">CM</option>
              </select>
            </div>
          </div>

          {/* Editable Table */}
          <div className="overflow-x-auto rounded-xl border border-brand-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-100 bg-brand-50/70 text-[11px] uppercase tracking-wider text-brand-700">
                <tr>
                  <th className="px-2.5 py-2">Size *</th>
                  <th className="px-2.5 py-2">Length</th>
                  <th className="px-2.5 py-2">Weight</th>
                  <th className="px-2.5 py-2">Chest (opt.)</th>
                  <th className="w-8 px-2 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-50">
                {value.rows.map((row, idx) => (
                  <tr key={idx}>
                    <td className="p-1.5">
                      <input
                        value={row.size}
                        onChange={(e) => updateRow(idx, "size", e.target.value)}
                        placeholder="M / 54"
                        className="w-20 rounded-lg border border-brand-200 px-2 py-1.5 text-xs font-semibold outline-none focus:border-brand-600"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        value={row.length}
                        onChange={(e) => updateRow(idx, "length", e.target.value)}
                        placeholder='e.g. 42"'
                        className="w-full min-w-[85px] rounded-lg border border-brand-200 px-2 py-1.5 text-xs outline-none focus:border-brand-600"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        value={row.weight}
                        onChange={(e) => updateRow(idx, "weight", e.target.value)}
                        placeholder="e.g. 55–62 kg"
                        className="w-full min-w-[95px] rounded-lg border border-brand-200 px-2 py-1.5 text-xs outline-none focus:border-brand-600"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        value={row.chest || ""}
                        onChange={(e) => updateRow(idx, "chest", e.target.value)}
                        placeholder='e.g. 38"'
                        className="w-full min-w-[80px] rounded-lg border border-brand-200 px-2 py-1.5 text-xs outline-none focus:border-brand-600"
                      />
                    </td>
                    <td className="p-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => removeRow(idx)}
                        aria-label="Remove row"
                        className="grid h-7 w-7 place-items-center rounded-lg text-red-500 hover:bg-red-50"
                      >
                        <CloseIcon width={13} height={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={addRow}
              className="rounded-lg border border-brand-300 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
            >
              + Add Size Row
            </button>

            <input
              value={value.note || ""}
              onChange={(e) => onChange({ ...value, note: e.target.value })}
              placeholder="Optional note (e.g. Measurements may vary by ±0.5 inch)"
              className="flex-1 min-w-[200px] rounded-lg border border-brand-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-brand-600"
            />
          </div>
        </div>
      )}
    </div>
  );
}
