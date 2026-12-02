import { renderBrandPngIcon } from "@/lib/pwa/renderIcon";

export const dynamic = "force-static";

export function GET() {
  return renderBrandPngIcon(512);
}
