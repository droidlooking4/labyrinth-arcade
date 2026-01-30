# Design Guidelines: Labyrinth Arcade Game

## Brand Identity

**Purpose**: A nostalgic arcade labyrinth game where precision tilt control guides a ball through hazard-filled boards.

**Aesthetic Direction**: Retro-futuristic arcade
- Clean geometric shapes with subtle metallic textures
- Bold, high-contrast color scheme reminiscent of 80s arcades
- Satisfying tactile feedback and animations
- Physical materials: brushed metal, neon glow, dark voids

**Memorable Element**: The glowing target hole with animated concentric rings and the realistic metal bar with gradient sheen.

---

## Navigation Architecture

**Root Navigation**: Stack-only (game-centric flow)

**Screen Flow**:
1. **Home** → Entry point, start game or access features
2. **Level Select** → Choose unlocked boards
3. **Game** → Active gameplay
4. **Shop** → Purchase virtual goods
5. **Settings** → Audio, controls, profile (modal)

No authentication required (local progress only).

---

## Screen-by-Screen Specifications

### 1. Home Screen
**Purpose**: Main menu entry point

**Layout**:
- Header: None (full-screen canvas)
- Top safe area inset: `insets.top + Spacing.xl`
- Bottom safe area inset: `insets.bottom + Spacing.xl`
- Non-scrollable full-screen view

**Components**:
- App title (large, centered at top third)
- "Play" button (primary, center)
- "Level Select" button (secondary, below Play)
- "Shop" button (icon + label, top-right corner)
- Settings gear icon (top-left corner)
- Coin/gem display (persistent top-right, below Shop)

**Visual**:
- Background: Dark gradient (top to bottom)
- Decorative: Faint grid pattern or metallic texture overlay
- Empty state: None (always shows menu)

---

### 2. Level Select Screen
**Purpose**: Choose and unlock game boards

**Layout**:
- Header: Default with "Levels" title, back button (left)
- Main content: Scrollable vertical list
- Bottom safe area inset: `insets.bottom + Spacing.xl`

**Components**:
- Grid of level cards (2 columns)
- Each card shows:
  - Level number + name
  - Preview thumbnail (hole pattern)
  - Lock icon (if locked) with unlock price
  - Star rating (0-3 stars based on progress)
  - "Play" or "Unlock" button overlay

**Visual**:
- Locked levels: Desaturated, blurred preview
- Current level: Glowing border
- Empty state: Illustration if no levels configured (should never happen)

---

### 3. Game Screen
**Purpose**: Active gameplay with tilt controls

**Layout**:
- Header: Custom transparent header with pause button (right)
- Top HUD: Level name, target index (e.g., "3/8"), lives (hearts), coins/gems
- Playfield: Centered rectangular area (fills most screen height)
- Bottom controls: Two joysticks (left and right corners)
- Top safe area inset: `headerHeight + Spacing.m`
- Bottom safe area inset: `joystickHeight + Spacing.m`

**Components**:
- **Playfield**: Dark bordered rectangle containing:
  - Background (theme-specific gradient)
  - Holes (circles with drop shadow)
  - Target hole (glowing animated rings)
  - Hazard holes (dark, subtle outline)
  - Plugged holes (with countdown ring overlay)
  - Metal bar (horizontal gradient line, subtle shine)
  - Ball (sphere with metallic gradient)
- **Joysticks**: Circular outer ring + draggable inner handle
- **Pause Modal**: Semi-transparent overlay with Resume/Quit/Settings
- **Success Modal**: "Target Hit!" with coin reward
- **Fail Modal**: "Hole Missed!" with life lost indicator
- **Game Over Modal**: "Out of Lives" with Retry/Quit/Continue options

**Visual**:
- Bar: Gradient from light to dark metallic
- Ball: Radial gradient (white highlight to dark edge)
- Target hole: Pulsing glow with animated concentric rings
- Feedback: Screen shake on fail, particle burst on success

---

### 4. Shop Screen
**Purpose**: Purchase virtual goods (coins/gems)

**Layout**:
- Header: Default with "Shop" title, back button (left)
- Main content: Scrollable vertical list
- Bottom safe area inset: `insets.bottom + Spacing.xl`

**Components**:
- Currency balance display (top, below header)
- Category tabs: "Plugs" | "Unlocks"
- Item cards:
  - Icon (plug, key, etc.)
  - Name + description
  - Price (coin or gem icon + amount)
  - "Buy" button
- Purchase confirmation modal

**Visual**:
- Cards: Surface color with border, not elevated
- Disabled items (insufficient funds): Reduced opacity
- Empty state: "All items purchased!" with celebration illustration

---

### 5. Settings Screen (Modal)
**Purpose**: Adjust preferences

**Layout**:
- Native modal presentation
- Header: "Settings" with close button (right)
- Main content: Scrollable form
- Bottom safe area inset: `insets.bottom + Spacing.xl`

**Components**:
- Profile section: Avatar, display name
- Audio toggles: Music, Sound Effects
- Control sensitivity slider
- Reset progress button (destructive, with confirmation)
- App version (footer)

**Visual**:
- Grouped list style (iOS) or card sections (Android)

---

## Color Palette

**Primary**: `#FF6B35` (vibrant orange - arcade neon)
**Secondary**: `#00D9FF` (cyan - target glow)
**Accent**: `#FFD23F` (gold - coins/success)

**Background**: `#0A0E27` (deep navy, almost black)
**Surface**: `#1A1F3A` (dark blue-grey for cards)
**Surface Variant**: `#2A2F4A` (lighter surface)

**Text Primary**: `#FFFFFF`
**Text Secondary**: `#A0A8C0` (muted blue-grey)

**Semantic**:
- Success: `#4ECDC4` (teal)
- Error: `#FF006E` (bright pink)
- Warning: `#FFA630` (amber)

**Game Elements**:
- Bar: `#C0C5D0` (light metallic grey)
- Ball: `#E8EBF0` (polished steel)
- Hazard Hole: `#1A1F3A` with `#FF006E` outline
- Target Hole: `#00D9FF` glow
- Plugged Hole: `#FFD23F` outline

---

## Typography

**Font**: System default (SF Pro on iOS, Roboto on Android) for legibility

**Type Scale**:
- **Display** (App title): 48pt, Bold
- **H1** (Screen titles): 28pt, Bold
- **H2** (Section headers): 22pt, Semibold
- **Body** (Descriptions): 16pt, Regular
- **Caption** (Labels): 14pt, Medium
- **Button**: 18pt, Semibold

---

## Visual Design

**Icons**: Use Feather icons from `@expo/vector-icons`
**Touchables**: All buttons have pressed state (scale 0.95, opacity 0.8)
**Floating Action**: Joystick handles use subtle shadow (offset: {0, 2}, opacity: 0.15, radius: 4)

---

## Assets to Generate

**Required**:
1. `icon.png` - App icon: Metallic ball on tilted bar
2. `splash-icon.png` - Launch icon: Same as app icon
3. `empty-shop.png` - Shop empty state: Open treasure chest
4. `level-preview-1.png` - Level 1 thumbnail: Simple hole pattern
5. `level-preview-2.png` - Level 2 thumbnail: Medium hole pattern
6. `level-preview-3.png` - Level 3 thumbnail: Complex hole pattern

**Recommended**:
7. `avatar-default.png` - Default user avatar: Arcade joystick icon
8. `success-celebration.png` - Success modal: Confetti burst
9. `game-over.png` - Game over modal: Fallen ball in hole
10. `plug-icon.png` - Shop item: Wooden/metal plug
11. `key-icon.png` - Shop item: Golden key

**WHERE USED**:
- 1-2: Device home and splash
- 3: Shop screen when all purchased
- 4-6: Level Select cards
- 7: Settings profile section
- 8: Success modal background
- 9: Game over modal background
- 10-11: Shop item cards

All illustrations should use the color palette with retro-futuristic style (geometric, clean lines, subtle gradients).