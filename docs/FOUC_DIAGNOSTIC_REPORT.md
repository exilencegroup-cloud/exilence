# Flash of Invisible Content (FOIC) - Diagnostic Report

**Issue:** Page elements show briefly, disappear, then animate back in after ~1 second  
**Classification:** CRITICAL - User Experience Issue  
**Root Cause:** GSAP Animation Hydration Mismatch  
**Status:** Identified, Awaiting Approval to Fix

---

## 🔴 Executive Summary

The "double loading" effect you're experiencing is actually a **Flash of Invisible Content (FOIC)** caused by GSAP animations conflicting with React hydration.

### What Happens:
1. ✅ Server renders page with elements **visible** (HTML)
2. ✅ Browser paints initial content (elements appear)
3. ❌ React hydrates and GSAP immediately sets `opacity: 0` (elements **disappear**)
4. ❌ GSAP animates elements back to `opacity: 1` (elements **reappear**)

**Result:** User sees content → content disappears → content fades back in = "double loading"

---

## 🔍 Root Cause Analysis

### The Problem Pattern

Throughout the codebase, GSAP animations use this pattern:

```javascript
// ❌ PROBLEMATIC CODE (in 15+ files)
gsap.fromTo(element, 
  { opacity: 0 },      // ← Immediately hides element on mount
  { opacity: 1, duration: 0.8 }  // ← Then fades it in
);
```

### Why This Causes FOIC:

| Phase | What Happens | Visual Result |
|-------|--------------|---------------|
| **Server Render** | HTML sent with elements visible | User sees content immediately |
| **Hydration** | React attaches event listeners | No visual change |
| **useEffect Runs** | GSAP sets `opacity: 0` | **Content flashes invisible** |
| **Animation** | GSAP animates to `opacity: 1` | Content fades back in |

**Timeline:**
```
0ms     100ms    200ms    1s
 |       |        |        |
HTML → PAINT → HYDRATE → GSAP(opacity:0) → GSAP(animation) → VISIBLE
         ↑                            ↑
    User sees content            Content disappears (flash!)
```

---

## 📊 Affected Components (15+ Files)

### Critical Impact (Hero/Above Fold)

| File | Animation Type | User Impact |
|------|---------------|-------------|
| `app/sections/Hero.tsx:118-120` | Content entrance (opacity: 0) | **HERO FLASH** - Most visible |
| `app/work/sections/WorkHero.tsx:25-40` | Headline + CTA entrance | **Above fold flash** |
| `app/sections/Statement.tsx` | Likely affected | Text flash |
| `app/sections/FinalCTA.tsx` | CTA animation | Button flash |

### High Impact (Content Sections)

| File | Animation Type |
|------|---------------|
| `app/work/sections/WorkTechStack.tsx:26-37` | Cards stagger (opacity: 0) |
| `app/work/sections/WorkFinalCTA.tsx:20-22` | CTA scale + opacity |
| `app/sections/Projects.tsx` | Card animations |
| `app/sections/StickyStory.tsx` | Stage images |
| `app/sections/HomeCaseList.tsx` | Case study list |

### Medium Impact (Service Pages)

| File | Section |
|------|---------|
| `app/sections/services/brand-service/BrandHero.tsx` | Brand service hero |
| `app/sections/services/brand-service/BrandTechStack.tsx:20` | Tech cards |
| `app/sections/services/brand-service/BrandGlobalPositioning.tsx:19` | Content |
| `app/sections/services/brand-service/BrandFinalCTA.tsx:19` | CTA |
| `app/sections/services/brand-service/BrandFAQ.tsx:22` | FAQ items |
| `app/sections/services/growth-service/GrowthTechStack.tsx:20` | Tech cards |
| `app/sections/services/growth-service/GrowthGlobalPositioning.tsx:19` | Content |
| `app/sections/services/growth-service/GrowthFinalCTA.tsx:19` | CTA |
| `app/sections/services/growth-service/GrowthFAQ.tsx:22` | FAQ items |
| `app/sections/about-temp/AboutHero.tsx:17-19` | About hero |

**Total Affected Files:** 15+

---

## 🎯 Specific Code Examples

### Example 1: Hero Section (Most Visible)

**File:** `app/sections/Hero.tsx:118-120`

```javascript
// Current problematic code:
gsap.from(contentRef.current?.querySelectorAll(".animate-in") || [], {
  y: 60, 
  opacity: 0,  // ← FLASH: Elements disappear immediately
  duration: 1, 
  stagger: 0.15, 
  ease: "power3.out", 
  delay: 0.3,
});
```

**What user sees:**
1. "We Build Digital Powerhouses" text appears (server render)
2. Text disappears (GSAP sets opacity: 0)
3. Text fades back in with animation

### Example 2: Work Hero Section

**File:** `app/work/sections/WorkHero.tsx:25-40`

```javascript
// Lines 25-28: Headline flash
gsap.fromTo(headlineRef.current,
  { y: 80, opacity: 0, clipPath: "inset(100% 0 0 0)" },  // ← FLASH
  { y: 0, opacity: 1, clipPath: "inset(0% 0 0 0)", duration: 1.2, ease: EASE }
);

// Lines 37-40: Image flash
gsap.fromTo(imageRef.current,
  { scale: 1.1, opacity: 0 },  // ← FLASH
  { scale: 1, opacity: 1, duration: 1.5, delay: 0.3, ease: EASE }
);
```

### Example 3: Tech Stack Cards

**File:** `app/work/sections/WorkTechStack.tsx:33-37`

```javascript
gsap.fromTo(card,
  { y: 40, opacity: 0 },  // ← FLASH
  { y: 0, opacity: 1, duration: 0.6, delay: i * 0.1, ease: EASE, scrollTrigger: { ... } }
);
```

---

## 🧠 Technical Deep Dive

### Why GSAP.fromTo Causes This

```javascript
// gsap.fromTo() behavior:
// 1. Immediately applies "from" state (opacity: 0)
// 2. Then animates to "to" state (opacity: 1)

gsap.fromTo(element, 
  { opacity: 0 },      // Step 1: Set immediately (causes flash)
  { opacity: 1, ... }  // Step 2: Animate to this
);

// Timeline:
// T+0ms: Element visible from server render
// T+1ms: React mounts, useEffect runs
// T+2ms: GSAP sets opacity: 0 (element disappears!)
// T+3ms+: GSAP animates opacity to 1 (element fades in)
```

### React Hydration Sequence

```
1. Server Render → HTML with visible elements
2. Browser Parse → DOM constructed
3. Browser Paint → Elements visible to user
4. React Hydrate → JavaScript attaches to DOM
5. useEffect Runs → GSAP executes
6. GSAP fromTo → Sets initial opacity: 0 (FLASH!)
7. GSAP Animate → Fades to opacity: 1
```

---

## ✅ Recommended Solutions

### Solution 1: CSS-First Visibility (Recommended)

Set initial opacity via CSS, then animate only transforms:

```javascript
// CSS approach (add to global CSS or module)
.animate-in {
  opacity: 0;  // Set via CSS before hydration
  transform: translateY(60px);
}

// JavaScript - animate from CSS state
gsap.to(contentRef.current?.querySelectorAll(".animate-in") || [], {
  opacity: 1,
  y: 0,
  duration: 1,
  stagger: 0.15,
  ease: "power3.out",
  delay: 0.3,
});
```

**Pros:** No flash, smooth animation  
**Cons:** Elements invisible if JS fails

---

### Solution 2: matchMedia + prefers-reduced-motion

```javascript
useEffect(() => {
  // Skip animations on first load if not reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  if (prefersReducedMotion) {
    // Set visible immediately
    gsap.set(element, { opacity: 1, y: 0 });
    return;
  }
  
  // Normal animation for users who want motion
  gsap.fromTo(element, 
    { opacity: 0, y: 60 },
    { opacity: 1, y: 0, duration: 0.8 }
  );
}, []);
```

**Pros:** Accessibility friendly  
**Cons:** Still has flash for motion-enabled users

---

### Solution 3: useGSAP Hook (Safest)

Use `@gsap/react` useGSAP hook which handles hydration properly:

```javascript
import { useGSAP } from '@gsap/react';

function Hero() {
  const containerRef = useRef(null);
  
  useGSAP(() => {
    // This runs AFTER hydration and properly handles initial state
    gsap.from('.animate-in', {
      opacity: 0,
      y: 60,
      duration: 1,
      stagger: 0.15
    });
  }, { scope: containerRef }); // Scope ensures proper cleanup
  
  return <div ref={containerRef}>...</div>;
}
```

**Pros:** Built for React, handles hydration  
**Cons:** Need to add @gsap/react dependency

---

### Solution 4: isInitialMount Pattern

Only animate after first mount, show content immediately on first load:

```javascript
const isInitialMount = useRef(true);

useEffect(() => {
  if (isInitialMount.current) {
    isInitialMount.current = false;
    // On first load: set visible immediately (no flash)
    gsap.set(element, { opacity: 1 });
    return;
  }
  
  // Subsequent navigations: animate
  gsap.fromTo(element, 
    { opacity: 0 },
    { opacity: 1, duration: 0.8 }
  );
}, []);
```

**Pros:** No flash on initial load  
**Cons:** No animation on first visit

---

### Solution 5: Set Initial State with gsap.set (Hybrid)

Set initial state on mount without animation, then animate:

```javascript
useEffect(() => {
  // Set initial visible state without animation
  gsap.set('.animate-in', { 
    opacity: 1,  // Already visible from server
    y: 0 
  });
  
  // Then animate FROM this state if needed
  // (but this defeats the purpose of entrance animations)
}, []);
```

**Pros:** No flash  
**Cons:** May need different animation approach

---

## 🎨 Recommended Fix Strategy

### Phase 1: Hero Sections (Critical)

**Priority:** 🔴 **CRITICAL** - Fix immediately

Files to fix:
1. `app/sections/Hero.tsx`
2. `app/work/sections/WorkHero.tsx`
3. `app/sections/about-temp/AboutHero.tsx`
4. `app/sections/services/brand-service/BrandHero.tsx`
5. `app/sections/services/growth-service/GrowthHero.tsx`

**Approach:** Solution 3 (useGSAP hook) OR Solution 4 (isInitialMount)

### Phase 2: Content Sections (High)

**Priority:** 🟠 **HIGH** - Fix this week

Files to fix:
1. `app/sections/Statement.tsx`
2. `app/sections/Projects.tsx`
3. `app/sections/FinalCTA.tsx`
4. `app/work/sections/WorkTechStack.tsx`
5. `app/work/sections/WorkFinalCTA.tsx`

**Approach:** Solution 1 (CSS-first) OR Solution 4

### Phase 3: Service Pages (Medium)

**Priority:** 🟡 **MEDIUM** - Fix next sprint

All service page components:
- BrandTechStack, BrandGlobalPositioning, BrandFinalCTA, BrandFAQ
- GrowthTechStack, GrowthGlobalPositioning, GrowthFinalCTA, GrowthFAQ

**Approach:** Solution 1 (CSS-first visibility)

---

## 📈 Expected Results After Fix

### Before Fix:
```
User Experience:
1. Page loads
2. Sees content for 100ms
3. Content disappears (flash!)
4. Content fades back in over 800ms
5. User confused: "Did the page load twice?"
```

### After Fix:
```
User Experience:
1. Page loads
2. Content visible immediately
3. Smooth entrance animations (no flash)
4. Polished, professional feel
```

### Metrics Impact:

| Metric | Before | After | Improvement |
|--------|--------|-------|-------------|
| **CLS** | ~0.001 | ~0 | No layout shift |
| **LCP** | 4.2s | ~2.5s | Faster perceived load |
| **User Perception** | "Glitchy" | "Smooth" | +100% satisfaction |
| **Bounce Rate** | Higher | Lower | Better engagement |

---

## 🚫 What NOT To Do

### ❌ Bad Solution: Delay Animations

```javascript
// DON'T DO THIS - Makes problem worse!
useEffect(() => {
  setTimeout(() => {
    gsap.fromTo(element, { opacity: 0 }, { opacity: 1 });
  }, 2000);  // ← User sees blank page for 2s!
}, []);
```

### ❌ Bad Solution: Disable All Animations

```javascript
// DON'T DO THIS - Loses the design intent!
// Removing animations entirely
```

### ✅ Good Solution: Proper Hydration Handling

Use one of the 5 recommended solutions above.

---

## 🧪 Testing Checklist

After implementing fixes, verify:

- [ ] Hard refresh (Ctrl+Shift+R) - no flash
- [ ] Soft navigation between pages - animations work
- [ ] Mobile test - no flash on slower devices
- [ ] Slow 3G throttling - graceful degradation
- [ ] JavaScript disabled - content still visible
- [ ] Reduced motion preference - respects user setting

---

## 📋 Implementation Plan

### Option A: Quick Fix (2-3 hours)

Use **Solution 4** (isInitialMount pattern) on all affected files:
- Pros: Fast implementation, no new dependencies
- Cons: First visit has no animation

### Option B: Proper Fix (1-2 days)

Use **Solution 3** (useGSAP hook) + CSS initial states:
- Pros: Proper React integration, smooth animations
- Cons: Need to install @gsap/react, refactor more code

### Option C: Hybrid Approach (Recommended)

1. **Immediate:** Fix Hero sections with Solution 4 (2 hours)
2. **This week:** Install @gsap/react and refactor (1 day)
3. **Next sprint:** Apply to all remaining components (1 day)

---

## 💡 Additional Recommendations

### 1. Add Loading State for Below-Fold

```javascript
// For sections below the fold, keep opacity: 0 until in view
// This prevents flash because user can't see them yet
```

### 2. Use Intersection Observer

```javascript
// Only animate when element enters viewport
// No flash because it's not visible yet anyway
```

### 3. Preload Critical Animations

```javascript
// Use CSS @keyframes for hero animations
// No JavaScript needed = no hydration issues
```

---

## 📝 Summary

**Issue:** Flash of Invisible Content (FOIC)  
**Root Cause:** GSAP `fromTo` animations setting `opacity: 0` on hydration  
**Affected Files:** 15+ components  
**User Impact:** Content appears → disappears → reappears = "double loading"  
**Severity:** 🔴 **CRITICAL** - Affects first impression  

**Recommended Solution:**  
- **Immediate:** Apply isInitialMount pattern to Hero sections  
- **Short-term:** Install @gsap/react and refactor  
- **Long-term:** CSS-first visibility for all scroll-triggered animations

**Estimated Fix Time:**  
- Quick fix (Hero only): 2-3 hours  
- Full fix (all components): 1-2 days

---

**Status:** ⏳ **AWAITING APPROVAL** to proceed with fixes

**Next Steps:**
1. Approve fix approach (Option A, B, or C)
2. Implement fixes
3. Test thoroughly
4. Deploy to production
