// Quicknode sample app kit: what goes in <head>. Edit sample-dapps/_qn-app-kit/ and run: node scripts/sync-qn-app-kit.mjs --all
// A server component (no "use client"), so Next.js renders it once into <head>. Helpers live in theme.ts.
import { QN_FONTS_HREF, qnThemeScript, type QnThemeDefault } from "./theme";

/** Next.js: render inside <head> in the root layout. Loads the kit fonts and sets the theme before paint. */
export function QnThemeScript({ defaultTheme = "system", fonts = true }: { defaultTheme?: QnThemeDefault; fonts?: boolean }) {
  return (
    <>
      {fonts ? (
        <>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
          <link rel="stylesheet" href={QN_FONTS_HREF} />
        </>
      ) : null}
      <script dangerouslySetInnerHTML={{ __html: qnThemeScript(defaultTheme) }} />
    </>
  );
}
