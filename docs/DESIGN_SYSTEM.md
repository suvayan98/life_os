# LifeOS — Design System

Minimalism first, inspired by Linear, Notion, Raycast, Apple, and Stripe.

## Color Tokens

### Light Mode
| Token | Value | Usage |
|---|---|---|
| `--background` | `#F8F9FB` | Main application canvas |
| `--card` | `#FFFFFF` | Cards, panels, modals, popovers |
| `--foreground` | `#171717` | Primary text |
| `--muted-foreground` | `#737373` | Secondary / meta text |
| `--border` | `#E5E7EB` | Soft hairline borders |
| `--accent` | `#6366F1` | Primary indigo accent |
| `--success` | `#16A34A` | Positive trends, completions |
| `--warning` | `#F59E0B` | Pending reviews, medium priority |
| `--danger` | `#EF4444` | Errors, high priority, over budget |

### Dark Mode
| Token | Value | Usage |
|---|---|---|
| `--background` | `#0B0C0F` | Main application canvas |
| `--card` | `#12141A` | Cards, panels, modals |
| `--foreground` | `#F5F5F7` | Primary text |
| `--muted-foreground` | `#9CA3AF` | Secondary text |
| `--border` | `#23262F` | Subtle dark neutral border |
| `--accent` | `#818CF8` | Primary indigo accent (accessible) |

## Typography & Geometry
- **Font**: `Inter` (loaded via `next/font/google`), tabular numerals (`tabular-nums`) for all financial amounts, streaks, and dates.
- **Radius**: `10px`–`14px` (`rounded-xl` for cards, `rounded-lg` for inputs & buttons).
- **Elevation**: Prefer crisp `1px solid` borders over heavy drop shadows.
- **Whitespace**: Generous padding (`p-5` / `p-6`), clear vertical rhythm, scannable hierarchy.
