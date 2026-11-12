import { ImageResponse } from "next/og";

const ALLOWED = new Set([180, 192, 512]);

/** App icons are drawn in code, so the repository carries no binary image assets. */
export async function GET(req: Request, ctx: { params: Promise<{ size: string }> }) {
  const { size: raw } = await ctx.params;
  const size = Number(raw);
  if (!ALLOWED.has(size)) return new Response("Not found", { status: 404 });
  const maskable = new URL(req.url).searchParams.has("maskable");
  const inner = Math.round(size * (maskable ? 0.56 : 0.74));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(160deg, #0d1f38 0%, #040b17 70%)",
          borderRadius: maskable ? 0 : size * 0.22,
        }}
      >
        <svg width={inner} height={inner} viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="44" fill="none" stroke="#e3c888" strokeWidth="3" />
          <circle cx="50" cy="50" r="33" fill="none" stroke="#3fd0c9" strokeWidth="1.5" />
          <path d="M50 12 L57 50 L50 88 L43 50 Z" fill="#e3c888" />
          <path d="M12 50 L50 43 L88 50 L50 57 Z" fill="#3fd0c9" opacity="0.9" />
          <circle cx="50" cy="50" r="6" fill="#040b17" stroke="#f0dcae" strokeWidth="2" />
        </svg>
      </div>
    ),
    { width: size, height: size, headers: { "Cache-Control": "public, max-age=604800, immutable" } },
  );
}
