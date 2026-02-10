# DinoStream - Mobile Video Player Application

A high-performance, mobile-first video player application inspired by YouTube. Built with React, TypeScript, and Tailwind CSS.

## 🚀 Features

### 1. **Video Feed (Home Page)**
- **Immersive Layout:** Scrollable video feed grouped by categories (Social Media AI, AI Income, etc.).
- **Responsive Design:** Optimized for mobile (1 column), tablet (2 columns), and desktop (3 columns).
- **Video Cards:** Custom cards with hover effects, thumbnails, and duration badges.

### 2. **Global Player Overlay (Picture-in-App)**
- **Persistent Playback:** The video player is decoupled from the page router. You can navigate the app while the video continues to play.
- **Global Context:** Powered by `VideoContext` to manage state across the application.

### 3. **Drag-to-Minimize (PiP)**
- **Gesture Control:** **Drag the full-screen player DOWN** to minimize it to the bottom-right corner.
- **Docked Mode:** The video shrinks and stays docked while you browse the feed.
- **Restore:** Tap the docked video to restore it to full screen.
- **Smooth Animations:** Powered by `framer-motion` for 60fps gesture physics.

### 4. **Custom Video Controls**
- Built from scratch (no default browser controls) for a unified design.
- **Play/Pause**
- **Seek Bar** (Draggable progress)
- **Skip ±10s** (Forward/Rewind) with **visual feedback** (animated "+10" / "-10" badge on tap).
- **Picture-in-Picture (PiP):** Browser PiP button when supported; video continues in a floating window.
- **Auto-hide** controls after 3 seconds of inactivity.

### 5. **In-Player Video List (Reveal)**
- **Swipe/click to reveal:** Tap "Up next" to expand or collapse the related video list below the player.
- **Same category only:** List shows only videos from the current video’s category.
- **Switch on tap:** Selecting a video switches playback immediately and updates the list.

### 6. **Mini-Player (Drag-to-Minimize)**
- **Title in mini-player:** Video title is shown in the docked mini-player bar.
- **Play/Pause & Close** in the minimized view; tap anywhere to restore full screen.

### 7. **Auto-Play Next (Bonus)**
- When a video **ends**, the next video in the same category is queued.
- **2-second countdown** overlay with "Up next in X" and the next video title.
- **Cancel** button to stop the countdown and stay on the current (ended) video.

### 8. **Virtualization (Bonus)**
- **Lazy section rendering:** Category sections use `IntersectionObserver` so only sections near the viewport are rendered.
- Reduces DOM size and improves scroll performance on large feeds.

---

## 🛠️ Tech Stack

- **Framework:** [React](https://react.dev/) (Vite)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Routing:** [React Router DOM](https://reactrouter.com/)

---

## 🏃‍♂️ How to Run

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository** (or unzip):
   ```bash
   cd frontend-assignment
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```
   *(Note: If you encounter PowerShell execution policy errors on Windows, try running commands in `cmd` or use `cmd /c "npm install"`)*

3. **Start Development Server:**
   ```bash
   npm run dev
   ```

4. **Open in Browser:**
   Visit `http://localhost:5173`

---

## 📂 Project Structure

```
src/
├── components/
│   ├── VideoCard.tsx           # Feed item component
│   ├── VideoPlayerOverlay.tsx  # Global player (drag, countdown, reveal list, PiP)
│   ├── CustomControls.tsx      # Custom Play/Pause/Seek/Skip/PiP UI
│   └── VirtualizedSection.tsx  # Lazy-rendered category section
├── context/
│   └── VideoContext.tsx        # Global state (activeVideo, play, minimize)
├── hooks/
│   └── useInView.ts            # Intersection Observer for virtualization
├── pages/
│   └── HomePage.tsx            # Main video feed
├── utils/
│   └── getNextInCategory.ts    # Next-video helper for auto-play
├── data.ts                     # Mock data provided in assignment
├── types.ts                    # TypeScript interfaces
├── App.tsx                     # Layout & Provider setup
└── main.tsx                    # Entry point
```

## 🧠 Architecture Decisions

### Global Overlay Pattern
Instead of using a Route for the video player (e.g., `/watch/:id`), I implemented the player as a **Global Overlay** inside `App.tsx`. 
- **Why?** A route transition would unmount the player when returning to the Home feed.
- **Benefit:** This allows the "Persistent Mini-Player" feature where the video keeps playing while the user scrolls the feed.

### Animation Strategy
Used `framer-motion` for the drag gestures.
- **Drag Constraints:** Calculated to snap between "Full Screen" (y: 0) and "Docked" (y: 100%ish).
- **Animate Prop:** Used to smoothly transition `width`, `height`, `borderRadius`, and `position` based on the `isMinimized` state.

---

## ✅ Evaluation Checklist

- [x] **Video Feed:** Display categories and videos.
- [x] **Play Video:** Clicking opens player.
- [x] **Custom Controls:** Play/Pause, Seek, Skip ±10s (with visual feedback), PiP.
- [x] **Drag-to-Minimize:** Drag down to dock; mini-player shows title.
- [x] **Persistent Playback:** Video runs while browsing list.
- [x] **Related Videos:** Reveal via "Up next" toggle; same category; tap to switch.
- [x] **Auto-Play Next:** 2s countdown with cancel when video ends.
- [x] **Virtualization:** Lazy-rendered sections with Intersection Observer.
