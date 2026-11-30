# DompetKu Design System (`MASTER.md`)

## 1. Strict 3-Color Palette (`#273043`, `#9197ae`, `#eff6ee`)
DompetKu uses a restrained, high-craft editorial 3-color system (60-30-10 balance) with full Light and Dark theme parity:

- **Ink / Navy (`#273043`)**: Primary ink in Light mode, primary surface in Dark mode, and solid architectural Balance Card anchor in Light mode.
- **Cool Slate Steel (`#9197ae`)**: Hairline structural borders, muted metadata, secondary dividers, and inactive states.
- **Warm Alabaster Paper (`#eff6ee`)**: Primary canvas in Light mode, primary ink in Dark mode, and thermal receipt paper surface.

### Semantic Tokens
| Token | Light Mode (`html.light`) | Dark Mode (`html.dark`) |
| :--- | :--- | :--- |
| `--bg-canvas` | `#eff6ee` | `#1d2433` |
| `--bg-surface` | `#e4ebe6` | `#273043` |
| `--bg-elevated` | `#dae2de` | `#343e54` |
| `--bg-hero` | `#273043` | `#eff6ee` |
| `--fg-primary` | `#273043` | `#eff6ee` |
| `--fg-secondary` | `#454e63` | `#b9bfcf` |
| `--fg-muted` | `#5b647a` | `#9197ae` |
| `--border-subtle` | `rgba(145, 151, 174, 0.38)` | `rgba(145, 151, 174, 0.24)` |
| `--border-strong` | `rgba(39, 48, 67, 0.32)` | `rgba(239, 246, 238, 0.28)` |
| `--accent-primary` | `#273043` | `#eff6ee` |
| `--accent-primary-fg` | `#eff6ee` | `#273043` |

## 2. Typography & Rhythm
- **UI Sans**: `Inter` (`--font-inter`)
- **Tabular / Receipt Mono**: `JetBrains Mono` (`--font-jetbrains-mono`)
- **Numeric Discipline**: All IDR amounts, balances, and receipt columns use `tabular-nums`.
- **Spacing**: `4px / 8px` rhythm; minimum `40px–44px` interactive touch targets (`min-h-11`, `w-10 h-10`) with `gap-2` minimum between adjacent controls.

## 3. Anti-Patterns Avoided
- No neon gradients (`emerald`, `teal`, `amber`, `sky`, `rose`, `purple`) or blurred glow orbs.
- No emojis as structural UI icons — all category and system icons use consistent `1.75px`-stroke `lucide-react` SVGs via `CategoryIcon`.
- No layout-shifting `hover:scale-*` transforms on interactive controls; transitions use `150ms–200ms` color/opacity changes and honor `prefers-reduced-motion`.
