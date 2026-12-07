import { describe, it, expect } from 'vitest'
import arkiteConfig from './tailwind-preset'
import { cssVars, readStylesheet } from './theme/__fixtures__/css-vars'

/**
 * The radius scale is written twice: `@theme` in styles/index.css (what the
 * components are compiled against) and `borderRadius` in the JS preset (what a
 * consumer on `@config "@arkite-ui/core/tailwind"` gets). Same `--radius` must
 * give the same `rounded-lg/md/sm` either way, so the two are held to the same
 * expression text rather than to "roughly equivalent" math.
 */
describe('tailwind preset radius scale', () => {
  const theme = cssVars(readStylesheet(), '@theme')
  const { borderRadius } = arkiteConfig.theme.extend

  it.each(['lg', 'md', 'sm'] as const)('borderRadius.%s matches its --radius-* token', (step) => {
    expect(borderRadius[step]).toBe(theme[`radius-${step}`])
  })

  it('defines exactly the three steps the stylesheet derives from --radius', () => {
    expect(Object.keys(borderRadius).sort()).toEqual(['lg', 'md', 'sm'])
    expect(Object.keys(theme).filter((key) => key.startsWith('radius-'))).toHaveLength(3)
  })

  it('floors md and sm instead of letting a small --radius go to zero or below', () => {
    expect(borderRadius.md).toBe('max(calc(var(--radius) - 2px), min(var(--radius), 2px))')
    expect(borderRadius.sm).toBe('max(calc(var(--radius) - 4px), min(var(--radius), 2px))')
  })
})

/**
 * Everything in the preset besides the radius scale, held to its 0.24.0 value.
 * The preset is deprecated: it is documented, not developed, so any change
 * here is a change to a public export and needs a deliberate snapshot update
 * and a changeset.
 */
describe('tailwind preset outside the radius scale', () => {
  it('keeps every other setting as shipped', () => {
    const { borderRadius: _radius, ...extend } = arkiteConfig.theme.extend
    expect({
      darkMode: arkiteConfig.darkMode,
      content: arkiteConfig.content,
      plugins: arkiteConfig.plugins,
      extendKeys: Object.keys(arkiteConfig.theme.extend),
      extend,
    }).toMatchInlineSnapshot(`
      {
        "content": [],
        "darkMode": "class",
        "extend": {
          "boxShadow": {
            "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.18)",
            "lg": "0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.05)",
            "md": "0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.05)",
            "sm": "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
            "sticky-header": "0 1px 0 0 hsl(var(--border))",
            "sticky-left": "-2px 0 4px -2px rgb(0 0 0 / 0.1)",
            "xl": "0 20px 25px -5px rgb(0 0 0 / 0.08), 0 8px 10px -6px rgb(0 0 0 / 0.04)",
            "xs": "0 1px 2px 0 rgb(0 0 0 / 0.03)",
          },
          "colors": {
            "accent": {
              "DEFAULT": "hsl(var(--accent))",
              "foreground": "hsl(var(--accent-foreground))",
            },
            "background": "hsl(var(--background))",
            "border": "hsl(var(--border))",
            "card": {
              "DEFAULT": "hsl(var(--card))",
              "foreground": "hsl(var(--card-foreground))",
            },
            "chart-1": "hsl(var(--chart-1))",
            "chart-2": "hsl(var(--chart-2))",
            "chart-3": "hsl(var(--chart-3))",
            "chart-4": "hsl(var(--chart-4))",
            "chart-5": "hsl(var(--chart-5))",
            "destructive": {
              "DEFAULT": "hsl(var(--destructive))",
              "border": "hsl(var(--destructive-border))",
              "foreground": "hsl(var(--destructive-foreground))",
              "soft": "hsl(var(--destructive-soft))",
              "soft-foreground": "hsl(var(--destructive-soft-foreground))",
            },
            "foreground": "hsl(var(--foreground))",
            "info": {
              "DEFAULT": "hsl(var(--info))",
              "border": "hsl(var(--info-border))",
              "foreground": "hsl(var(--info-foreground))",
              "soft": "hsl(var(--info-soft))",
              "soft-foreground": "hsl(var(--info-soft-foreground))",
            },
            "input": "hsl(var(--input))",
            "link": "hsl(var(--link, var(--primary)))",
            "muted": {
              "DEFAULT": "hsl(var(--muted))",
              "foreground": "hsl(var(--muted-foreground))",
            },
            "primary": {
              "DEFAULT": "hsl(var(--primary))",
              "foreground": "hsl(var(--primary-foreground))",
            },
            "ring": "hsl(var(--ring))",
            "secondary": {
              "DEFAULT": "hsl(var(--secondary))",
              "foreground": "hsl(var(--secondary-foreground))",
            },
            "status-away": "hsl(var(--status-away))",
            "status-busy": "hsl(var(--status-busy))",
            "status-offline": "hsl(var(--status-offline))",
            "status-online": "hsl(var(--status-online))",
            "success": {
              "DEFAULT": "hsl(var(--success))",
              "border": "hsl(var(--success-border))",
              "foreground": "hsl(var(--success-foreground))",
              "soft": "hsl(var(--success-soft))",
              "soft-foreground": "hsl(var(--success-soft-foreground))",
            },
            "warning": {
              "DEFAULT": "hsl(var(--warning))",
              "border": "hsl(var(--warning-border))",
              "foreground": "hsl(var(--warning-foreground))",
              "soft": "hsl(var(--warning-soft))",
              "soft-foreground": "hsl(var(--warning-soft-foreground))",
            },
          },
          "fontFamily": {
            "mono": [
              "JetBrains Mono",
              "Menlo",
              "Monaco",
              "monospace",
            ],
            "sans": [
              "Inter",
              "-apple-system",
              "BlinkMacSystemFont",
              "Segoe UI",
              "Roboto",
              "sans-serif",
            ],
          },
          "fontSize": {
            "2xs": [
              "0.625rem",
              {
                "lineHeight": "0.875rem",
              },
            ],
          },
          "transitionDuration": {
            "fast": "100ms",
            "normal": "150ms",
            "slow": "300ms",
          },
          "transitionTimingFunction": {
            "DEFAULT": "cubic-bezier(0.4, 0, 0.2, 1)",
            "bounce": "cubic-bezier(0.34, 1.56, 0.64, 1)",
            "in": "cubic-bezier(0.4, 0, 1, 1)",
            "out": "cubic-bezier(0, 0, 0.2, 1)",
          },
        },
        "extendKeys": [
          "colors",
          "borderRadius",
          "fontFamily",
          "fontSize",
          "boxShadow",
          "transitionTimingFunction",
          "transitionDuration",
        ],
        "plugins": [],
      }
    `)
  })
})
