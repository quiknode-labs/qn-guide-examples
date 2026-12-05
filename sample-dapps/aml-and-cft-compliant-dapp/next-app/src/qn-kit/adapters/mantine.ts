// Quicknode sample app kit: Mantine theme. Edit sample-dapps/_qn-app-kit/ and run: node scripts/sync-qn-app-kit.mjs --all
//
//   <MantineProvider theme={qnMantineTheme} cssVariablesResolver={qnMantineCssVariables}>
//
// Every value is a kit token (var(--qn-*)), so one static theme follows the kit's light/dark toggle
// (the kit swaps the tokens on <html>); Mantine's own colour scheme can stay "light".
import {
  createTheme,
  defaultVariantColorsResolver,
  type CSSVariablesResolver,
  type MantineColorsTuple,
} from "@mantine/core";

const qn = (name: string) => `var(--qn-${name})`;
const tuple = (value: string) => Array(10).fill(value) as unknown as MantineColorsTuple;

export const qnMantineTheme = createTheme({
  primaryColor: "qn",
  primaryShade: 6,
  colors: {
    qn: tuple(qn("primary")),
    // Mantine hard-codes gray steps for disabled buttons and inputs; point them at kit tokens.
    gray: [
      qn("card"), qn("muted"), qn("muted"), qn("border"), qn("input"),
      qn("muted-foreground"), qn("muted-foreground"), qn("foreground"), qn("foreground"), qn("foreground"),
    ] as unknown as MantineColorsTuple,
  },
  fontFamily: qn("font-sans"),
  fontFamilyMonospace: qn("font-mono"),
  // One weight: hierarchy comes from size and colour.
  headings: {
    fontFamily: qn("font-sans"),
    fontWeight: "400",
    sizes: {
      h1: { fontSize: "28px", fontWeight: "400" },
      h2: { fontSize: "22px", fontWeight: "400" },
      h3: { fontSize: "22px", fontWeight: "400" },
      h4: { fontSize: "16px", fontWeight: "400" },
    },
  },
  // Kit type ladder: label 11, meta 13, body 14, card title 16, section 22.
  fontSizes: { xs: "11px", sm: "13px", md: "14px", lg: "16px", xl: "22px" },
  radius: { xs: "2px", sm: "4px", md: "4px", lg: "4px", xl: "4px" },
  defaultRadius: "sm",
  shadows: { xs: "none", sm: "none", md: "none", lg: "none", xl: "none" },
  // Primary actions are moss (light) / paper (dark); outline and subtle buttons are the kit's secondary/ghost.
  variantColorResolver: (input) => {
    if (input.color && input.color !== "qn") return defaultVariantColorsResolver(input);
    switch (input.variant) {
      case "filled":
        return { background: qn("primary"), hover: qn("primary-hover"), color: qn("primary-foreground"), border: "transparent" };
      case "outline":
      case "default":
        return { background: qn("card"), hover: qn("accent"), color: qn("foreground"), border: `1px solid ${qn("border")}` };
      case "light":
      case "subtle":
        return { background: "transparent", hover: qn("accent"), color: qn("foreground"), border: "transparent" };
      default:
        return defaultVariantColorsResolver(input);
    }
  },
});

const vars = {
  "--mantine-color-body": qn("background"),
  "--mantine-color-text": qn("foreground"),
  "--mantine-color-dimmed": qn("muted-foreground"),
  "--mantine-color-default": qn("field"),
  "--mantine-color-default-hover": qn("accent"),
  "--mantine-color-default-color": qn("foreground"),
  "--mantine-color-default-border": qn("field-edge"),
  "--mantine-color-placeholder": qn("muted-foreground"),
  "--mantine-color-anchor": qn("foreground"),
  "--mantine-color-error": qn("destructive"),
  "--mantine-color-disabled": qn("muted"),
  "--mantine-color-disabled-color": qn("muted-foreground"),
  "--mantine-color-disabled-border": qn("border"),
};

export const qnMantineCssVariables: CSSVariablesResolver = () => ({ variables: {}, light: vars, dark: vars });
