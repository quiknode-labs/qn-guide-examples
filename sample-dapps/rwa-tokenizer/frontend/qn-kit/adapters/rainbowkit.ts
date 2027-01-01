// Quicknode sample app kit: RainbowKit theme. Edit sample-dapps/_qn-app-kit/ and run: node scripts/sync-qn-app-kit.mjs --all
// Copied only into apps that depend on @rainbow-me/rainbowkit.
//
//   <RainbowKitProvider theme={qnRainbowKitTheme()}>
//
// Every value is a kit token (var(--qn-*)), so one static theme serves light and dark: the kit swaps
// the tokens on <html> and the modal follows QnThemeToggle with no React state. Keep it static:
// re-rendering WagmiProvider on a theme change re-runs wagmi's <Hydrate> during render.
// RainbowKit has no font-weight setting; qn-app-shell.css sets `[data-rk] * { font-weight: 400 }`.
// Its built-in strings ("Connect a Wallet") stay title case; the theme can't change them.
import { lightTheme, type Theme } from "@rainbow-me/rainbowkit"

const qn = (name: string) => `var(--qn-${name})`

export function qnRainbowKitTheme(): Theme {
  const base = lightTheme({
    accentColor: qn("primary"),
    accentColorForeground: qn("primary-foreground"),
    borderRadius: "small",
    overlayBlur: "none",
  })

  return {
    ...base,
    colors: {
      ...base.colors,
      accentColor: qn("primary"),
      accentColorForeground: qn("primary-foreground"),
      actionButtonBorder: qn("border"),
      actionButtonBorderMobile: qn("border"),
      actionButtonSecondaryBackground: qn("secondary"),
      closeButton: qn("muted-foreground"),
      closeButtonBackground: qn("secondary"),
      connectButtonBackground: qn("card"),
      connectButtonBackgroundError: qn("destructive"),
      connectButtonInnerBackground: qn("secondary"),
      connectButtonText: qn("foreground"),
      connectButtonTextError: qn("destructive-foreground"),
      connectionIndicator: qn("brand"),
      downloadBottomCardBackground: qn("card"),
      downloadTopCardBackground: qn("secondary"),
      error: qn("destructive"),
      generalBorder: qn("border"),
      generalBorderDim: qn("border"),
      menuItemBackground: qn("accent"),
      modalBackdrop: qn("overlay"),
      modalBackground: qn("popover"),
      modalBorder: qn("border"),
      modalText: qn("popover-foreground"),
      modalTextDim: qn("muted-foreground"),
      modalTextSecondary: qn("muted-foreground"),
      profileAction: qn("secondary"),
      profileActionHover: qn("accent"),
      profileForeground: qn("popover"),
      selectedOptionBorder: qn("ring"),
      standby: qn("warning"),
    },
    fonts: { body: qn("font-sans") },
    radii: {
      actionButton: qn("radius-button"),
      connectButton: qn("radius-button"),
      menuButton: qn("radius-button"),
      modal: qn("radius-button"),
      modalMobile: qn("radius-button"),
    },
    shadows: {
      ...base.shadows,
      connectButton: "none",
      dialog: qn("shadow-popover"),
      profileDetailsAction: "none",
      selectedOption: "none",
      selectedWallet: "none",
      walletLogo: "none",
    },
  }
}
