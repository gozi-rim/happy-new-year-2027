import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "edge";

const STOCK_THEME = {
  stone: {
    bg: "#f7f7f5",
    fg: "#121212",
    dim: "#75706f",
    muted: "#5b5756",
    border: "rgba(18, 18, 18, 0.14)",
  },
  carbon: {
    bg: "#121212",
    fg: "#eaeaea",
    dim: "#75706f",
    muted: "#acaba9",
    border: "rgba(234, 234, 234, 0.18)",
  },
  linen: {
    bg: "#efefed",
    fg: "#121212",
    dim: "#5b5756",
    muted: "#5b5756",
    border: "rgba(18, 18, 18, 0.18)",
  },
} as const;

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const rawTo = (searchParams.get("to") ?? "").trim().slice(0, 40);
  const rawFrom = (searchParams.get("from") ?? "").trim().slice(0, 40);
  const rawWish = (searchParams.get("wish") ?? "").trim().slice(0, 90);
  const rawStock = searchParams.get("stock") ?? "stone";

  const stock =
    rawStock === "carbon" || rawStock === "c"
      ? STOCK_THEME.carbon
      : rawStock === "linen" || rawStock === "l"
      ? STOCK_THEME.linen
      : STOCK_THEME.stone;

  const heading = rawTo ? `Happy New Year, ${rawTo}` : "Happy New Year";
  const wish = rawWish || "here is to a great 2027";
  const sender = rawFrom || "Gozirim";
  const displayDate = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(new Date());

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          backgroundColor: stock.bg,
          padding: "36px",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            border: `2px solid ${stock.border}`,
            borderRadius: "16px",
            padding: "48px 56px",
          }}
        >
          {/* Top row */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "22px",
                fontWeight: 500,
                letterSpacing: "0.08em",
                color: stock.muted,
                textTransform: "uppercase",
              }}
            >
              {displayDate}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "88px",
                fontWeight: 700,
                letterSpacing: "-0.055em",
                lineHeight: 0.9,
                color: stock.fg,
              }}
            >
              2027
            </div>
          </div>

          {/* Center headline */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              marginTop: "12px",
              marginBottom: "12px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: rawTo.length > 18 ? "52px" : "62px",
                fontWeight: 700,
                letterSpacing: "-0.035em",
                lineHeight: 1.06,
                color: stock.fg,
              }}
            >
              {heading}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: wish.length > 36 ? "40px" : "48px",
                fontWeight: 600,
                letterSpacing: "-0.03em",
                lineHeight: 1.12,
                color: stock.dim,
              }}
            >
              {wish}
            </div>
          </div>

          {/* Bottom attribution */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
              borderTop: `1.5px solid ${stock.border}`,
              paddingTop: "24px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: "24px",
                fontWeight: 500,
                color: stock.muted,
              }}
            >
              {`From ${sender}`}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "24px",
                fontWeight: 700,
                letterSpacing: "-0.03em",
                color: stock.fg,
              }}
            >
              2027.gozirim.tech
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
