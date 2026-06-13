# MISSION100 UI/UX Design System Guidelines

This document outlines the core UI/UX principles, design tokens, and component guidelines used throughout the **MISSION100** healthcare application.

## 1. Design Philosophy
The MISSION100 app embraces a **Premium Glassmorphic Aesthetic**. The goal is to make healthcare feel modern, approachable, and highly professional. We achieve this by moving away from clinical, sterile designs and introducing warmth, depth, and clarity through soft gradients, translucent layers, and vibrant, optimistic colors.

## 2. Core Colors

> [!NOTE]
> The primary palette leans heavily on reassuring blues (trust, medical) and energetic greens (health, wellness), accented by warm gold for premium interactions.

- **Backgrounds**: Soft Cool Gray (`#F8FAFC`) to Off-White (`#F9FAFB`). Never stark white.
- **Primary Trust Blue**: Used for primary actions, badges, and headers (`#2563EB`, `#3B82F6`).
- **Deep Navy Blue**: Used for dark accents and text (`#1E3A8A`).
- **Wellness Green**: Used for confirmations, health metrics, and positive actions (`#16A34A`, `#22C55E`).
- **Premium Gold**: Used for highlighting important interactive elements, like "Join Video Call" or the Profile ring (`#F59E0B`, `#D97706`).
- **Danger/Alert Red**: Used sparingly for logout and emergency actions (`#DC2626`, `#EF4444`).
- **Typography**: High-contrast dark gray for primary text (`#111827`) and muted gray for secondary text (`#4B5563`, `#6B7280`).

## 3. Typography
- **Font Family**: `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
- **Headers**: Heavily weighted (Weight 800/900). Often uppercase for section titles to denote importance.
- **Body**: Clean and highly readable (Weight 500/600), utilizing line-heights of `1.4` to `1.5` for accessibility.

## 4. Component Guidelines

### Glassmorphism & Cards
> [!TIP]
> The core visual identity relies on floating cards with depth rather than flat borders.

- **Standard Cards**: Solid white (`#FFFFFF`) with a very soft, spread-out box shadow (e.g., `box-shadow: 0 4px 15px rgba(0,0,0,0.03)`).
- **Premium Glass Cards** (Seen on the Profile page):
  - Background: `rgba(255, 255, 255, 0.9)`
  - Backdrop Filter: `blur(10px)`
  - Border: Soft colored translucency (e.g., `1px solid rgba(234, 179, 8, 0.2)`)
  - Border Radius: Large pill-like curves (`borderRadius: 30px`)

### Buttons
- **Primary Action Buttons**: Full-width, heavy gradients (e.g., Deep Blue to Bright Blue, or Amber to Deep Gold). Deep drop shadows reflecting the button's color.
- **Secondary Buttons**: Pill-shaped (`borderRadius: 20px`), usually with a soft colored background (`#EFF6FF`) and colored text instead of solid fills.

### Iconography
- **Style**: Clean, medium-weight (`strokeWidth: 2` to `2.5`) outline SVGs.
- **Presentation**: Icons are rarely placed alone; they are almost always housed inside a circular or rounded-square colored background (e.g., a blue icon sits inside a very light blue `#DBEAFE` circle).

## 5. Key Layout Structures

### Sticky Headers
All pages feature a sticky or fixed top header housing the logo, user identity, and top-level actions (Notifications, Emergency Call). 

### Horizontal Scroll Chips
Used extensively for filtering (e.g., Appointments "All / Upcoming", Health Feed "Diet / Videos"). These ensure the vertical scroll remains uncluttered.

### Interactive Micro-Animations
> [!IMPORTANT]
> The AI Assistant page relies heavily on state feedback.

- Typing indicators utilize a staggered pulse animation.
- Image carousels (Dashboard) utilize `opacity` transitions (`0.8s ease-in-out`) to gently fade between professional medical photography rather than harsh sliding.

## 6. Accessibility (A11y) Focus
- High contrast ratios maintained for all reading text.
- Large tap targets for all mobile bottom-nav icons and grid action buttons (minimum `44x44px` clickable areas).
- Information hierarchy is strictly enforced using font-weight scaling (e.g., 900 for names, 800 for sub-headers, 600 for body).

## 7. Changelog (Today's Updates)
The following core screens were entirely redesigned today to precisely match the premium design vision:

1. **Dashboard (Home Page)**
   - Added a top Location Selector and Search Bar for quick navigation.
   - Converted the static hero banner into an auto-playing **Image Carousel Slider** featuring 3 ultra-realistic, professional medical facility photos.
   - Implemented a clean, soft-outline 3x2 Action Grid.
   - Refined the Upcoming Appointment card with a bold, full-width gold gradient "Join Video Call" button.
   - Added a Cardiac Wellness challenge gauge using CSS/SVG progress rings.

2. **Appointments Page**
   - Built a custom pill-shaped search bar alongside horizontal scrolling filter chips.
   - Created distinct white appointment cards with soft drop shadows.
   - Implemented dynamic split-action buttons for different appointment types (e.g., "Join Call" vs "View Directions").
   - Integrated AI-generated photorealistic doctor avatars.

3. **AI Health Assistant Page**
   - Engineered a custom chat interface with distinct styling for user (gray) and AI (blue) message bubbles.
   - Created rich AI Output Cards (Summary, Next Step, Doctor Suggestion) to present structured medical data beautifully.
   - Built a sticky bottom input area with a custom CSS "Typing..." staggered pulse animation.

4. **Health Feed & Wellness Page**
   - Designed a unified, Instagram-like scrolling feed combining rich media and data.
   - Created highly-styled content cards for Video Guides (with duration/play overlays) and Articles (with category badges).
   - Engineered dynamic dashboard cards including a Daily Diet Plan (with a circular Nutrition Score gauge) and a Weight Management card (featuring an inline SVG line graph).

5. **My Profile Page**
   - Designed the ultimate premium glassmorphic UI screen.
   - Built the "First 5 Priority" list using frosted glass cards (`backdrop-filter`) accented with very subtle golden/bronze borders.
   - Integrated a glowing gold ring around the user's avatar and a deep blue gradient "Edit Profile" button.
   - Added a mini detailed expanded view for the "Health Hub" row, showcasing a miniature Blood Pressure line graph and Health Analytics score inside the row itself.
   - Structured a clean, solid white "Account & More" settings card at the bottom.
