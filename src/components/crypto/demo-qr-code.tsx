"use client";

import { useMemo } from "react";
import QRCode from "qrcode";
import { CryptoTokenIcon } from "@/components/ui/crypto-icons";
import type { CryptoTicker } from "@/data/crypto-catalog";

/**
 * Generates a real deterministic vector QR matrix purely encoding a clearly
 * tagged DEMO URI (`VAULTLINE_DEMO_PAYMENT:...`) so it visually demonstrates a
 * live checkout QR without pointing to any real blockchain wallet.
 */
export function DemoPaymentQrCode({
  ticker,
  network,
  address,
  amountUsd,
}: {
  ticker: CryptoTicker;
  network: string;
  address: string;
  amountUsd: number;
}) {
  const { size, darkCells } = useMemo(() => {
    const safeUsd = Number.isFinite(amountUsd) && amountUsd > 0 ? amountUsd : 250;
    const payload = `VAULTLINE_DEMO_ONLY:${ticker}:${network}:${address}?simulated_usd=${safeUsd.toFixed(
      2
    )}`;
    const qr = QRCode.create(payload, { errorCorrectionLevel: "M" });
    const count = qr.modules.size;
    const cells: Array<{ x: number; y: number }> = [];
    const center = count / 2;
    const cutoutRadius = count * 0.14;

    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        // Leave a small clean center clearing for the official token mark
        const dx = col + 0.5 - center;
        const dy = row + 0.5 - center;
        if (Math.hypot(dx, dy) < cutoutRadius) continue;

        if (qr.modules.get(row, col)) {
          cells.push({ x: col, y: row });
        }
      }
    }
    return { size: count, darkCells: cells };
  }, [ticker, network, address, amountUsd]);

  const quietMargin = 2;
  const viewBoxSize = size + quietMargin * 2;

  return (
    <div className="inline-flex flex-col items-center gap-2 rounded-2xl border border-[#dbe3ee] bg-white p-3.5 shadow-xs">
      <div className="relative h-36 w-36 sm:h-40 sm:w-40 flex items-center justify-center rounded-xl bg-white p-1.5 ring-1 ring-[#e2e8f0]">
        <svg
          viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
          className="h-full w-full"
          role="img"
          aria-label={`Sample DEMO QR code for ${ticker} on ${network}`}
        >
          <rect
            x="0"
            y="0"
            width={viewBoxSize}
            height={viewBoxSize}
            fill="#ffffff"
          />
          {darkCells.map((cell) => (
            <rect
              key={`${cell.x}-${cell.y}`}
              x={cell.x + quietMargin}
              y={cell.y + quietMargin}
              width="0.92"
              height="0.92"
              rx="0.2"
              fill="#0A2540"
            />
          ))}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white p-1 shadow-sm ring-1 ring-[#e2e8f0]">
            <CryptoTokenIcon symbol={ticker} className="h-full w-full" />
          </div>
        </div>
      </div>

      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800">
        SAMPLE QR · DEMO ONLY
      </span>
    </div>
  );
}
