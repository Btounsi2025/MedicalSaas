# Tabibi - Business Analysis & Product Roadmap

**Document Version:** 1.0
**Date:** January 2026
**Prepared for:** MVP Development Review

---

## Executive Summary

Tabibi is a medical cabinet management SaaS targeting small to medium medical practices in Tunisia and French-speaking North Africa. The current implementation provides a solid foundation with patient management and appointment viewing capabilities. However, critical workflow features are missing that would prevent real-world usage.

**Current MVP Status:** 40% complete
**Estimated effort to usable MVP:** Medium (2-3 development cycles)

---

## 1. Target Users & Their Needs

### Primary Users

| User | Daily Tasks | Pain Points | What They Need |
|------|-------------|-------------|----------------|
| **Doctor** | Consultations, diagnoses, prescriptions | Paper records, no history access, time wasted searching | Quick patient lookup, medical history at a glance, fast consultation workflow |
| **Secretary** | Scheduling, patient intake, phone calls, payments | Double bookings, manual agenda, lost appointments | Easy scheduling, conflict detection, payment tracking |

### Key Business Insights

1. **Time is money**: A doctor sees 20-40 patients/day. Every click matters.
2. **Paper-to-digital transition**: Many cabinets still use paper. The app must be simpler than paper.
3. **Trust is critical**: Medical data requires reliability. Errors = lost confidence.
4. **Mobile usage**: Secretaries often use tablets at reception.

---

## 2. Current Implementation Analysis

### What Works Well

| Feature | Business Value | User Impact |
|---------|---------------|-------------|
| **Patient CRUD** | Core data management | Secretaries can register/update patients |
| **Patient Search** | Fast lookup | Reduces wait time at reception |
| **Role-based access** | Data security | Medical info protected from secretary view |
| **Bilingual support** | Market reach | Serves French & Arabic speakers |
| **Clean UI** | Professional image | Builds trust with users |
| **Responsive design** | Device flexibility | Works on tablet at reception |

### Critical Gaps (Blocking Real Usage)

| Missing Feature | Business Impact | Priority |
|-----------------|-----------------|----------|
| **Appointment creation** | Cannot schedule patients | CRITICAL |
| **Appointment workflow** | Cannot track patient journey | CRITICAL |
| **Consultation notes** | Cannot record medical acts | CRITICAL |
| **Today's action view** | No clear "what to do now" | HIGH |
| **URL routing** | Cannot bookmark/share links | MEDIUM |

### Current User Journey Gaps

```
CURRENT STATE:
Secretary arrives → Opens app → Sees dashboard → ???
- Cannot create appointments
- Cannot check-in patients
- No clear workflow

DESIRED STATE:
Secretary arrives → Sees today's patients → Check-in arriving patient
→ Doctor sees waiting list → Starts consultation → Records notes → Done
```

---

## 3. MVP Feature Prioritization

### Phase 1: Core Workflow (Must Have for Launch)

These features are **non-negotiable** for a functional MVP:

#### 3.1 Appointment Management
| Feature | User Story | Acceptance Criteria |
|---------|-----------|---------------------|
| Create appointment | Secretary schedules patient visit | Select patient, date/time, type, reason |
| Edit appointment | Reschedule or update details | Change any field, maintain history |
| Cancel appointment | Handle cancellations | Mark cancelled with reason, free slot |
| Conflict detection | Prevent double booking | Alert when slot occupied |

#### 3.2 Daily Workflow View
| Feature | User Story | Acceptance Criteria |
|---------|-----------|---------------------|
| Today's list | See all today's appointments | Chronological list with status |
| Check-in button | Mark patient as arrived | One-click, updates waiting list |
| Waiting room | Doctor sees who's waiting | Real-time list with wait time |
| Start consultation | Begin patient visit | One-click, shows patient file |

#### 3.3 Consultation Flow
| Feature | User Story | Acceptance Criteria |
|---------|-----------|---------------------|
| Quick consultation | Record basic visit | Diagnosis, notes, prescription (text) |
| Complete visit | Finish and bill | Mark complete, optional invoice |
| Patient history | See past visits | Timeline of consultations |

### Phase 2: Efficiency Features (Should Have)

#### 3.4 Quick Actions
| Feature | Business Value |
|---------|---------------|
| **Quick patient search** | Global search bar, find anyone in 2 keystrokes |
| **Recent patients** | Access last 10 patients visited |
| **Quick appointment** | Create appointment from any page |
| **Keyboard shortcuts** | Power users can work faster |

#### 3.5 Calendar Improvements
| Feature | Business Value |
|---------|---------------|
| **Day view** | Focus on single day (most used view) |
| **Drag & drop** | Reschedule by dragging |
| **Time slot config** | Define working hours, break times |
| **Availability view** | See open slots at a glance |

### Phase 3: Business Operations (Nice to Have)

#### 3.6 Billing Basics
| Feature | Business Value |
|---------|---------------|
| **Simple invoice** | Generate invoice after consultation |
| **Payment tracking** | Mark paid/unpaid |
| **Daily revenue** | See today's earnings |

#### 3.7 Reporting
| Feature | Business Value |
|---------|---------------|
| **Patient count** | Monthly new patients |
| **Appointment stats** | No-show rate, busy days |
| **Revenue report** | Monthly/yearly income |

---

## 4. UI/UX Recommendations

### 4.1 Navigation Improvements

**Current Problem:** State-based routing breaks browser navigation.

**Recommendation:** Implement React Router with these routes:
```
/                     → Redirect to /dashboard
/login               → Login page
/dashboard           → Role-based dashboard
/patients            → Patient list
/patients/new        → New patient form
/patients/:id        → Patient details
/patients/:id/edit   → Edit patient
/agenda              → Calendar view
/agenda/day/:date    → Single day view
/appointments/new    → New appointment (modal or page)
/consultations       → Active consultations
/billing             → Invoice list
/settings            → Cabinet settings
```

**Benefits:**
- Browser back/forward works
- Bookmarkable pages
- Shareable links
- Better analytics

### 4.2 Dashboard Redesign

**Current:** Generic stats cards + schedule widget

**Recommended "Action Dashboard":**

```
┌─────────────────────────────────────────────────────────┐
│  Aujourd'hui: Mardi 29 Janvier          [+ RDV] [Refresh]│
├─────────────────────────────────────────────────────────┤
│                                                          │
│  EN ATTENTE (3)              PROCHAIN                   │
│  ┌──────────────┐            ┌──────────────────┐       │
│  │ Ahmed B.     │            │ 10:30 - Leila M. │       │
│  │ Arrivé 09:45 │            │ Consultation     │       │
│  │ [Commencer]  │            │ Douleurs dos     │       │
│  ├──────────────┤            └──────────────────┘       │
│  │ Sarra T.     │                                       │
│  │ Arrivé 10:02 │            STATS RAPIDES              │
│  ├──────────────┤            ├─────────┬────────┤       │
│  │ Mohamed J.   │            │ Vus: 5  │ Reste:8│       │
│  │ Arrivé 10:15 │            │ Annulés:1│ Abs: 0│       │
│  └──────────────┘            └─────────┴────────┘       │
│                                                          │
│  PLANNING DU JOUR                                       │
│  ──────────────────────────────────────────────────     │
│  08:00  ✓ Karim B. - Contrôle tension                   │
│  08:30  ✓ Fatma S. - Suivi diabète                      │
│  09:00  ✓ Ali M. - Certificat médical                   │
│  09:30  ● Ahmed B. - EN ATTENTE [Commencer]             │
│  10:00  ● Sarra T. - EN ATTENTE                         │
│  10:30  ○ Leila M. - Consultation (dans 15min)          │
│  11:00  ○ Nadia K. - Première visite                    │
│  ...                                                     │
└─────────────────────────────────────────────────────────┘

Legend: ✓ Completed  ● Waiting/In Progress  ○ Scheduled  ✗ Cancelled
```

**Key Changes:**
1. **Waiting list prominent** - Doctor's primary focus
2. **One-click actions** - Start consultation directly
3. **Next patient preview** - Prepare for upcoming
4. **Day timeline** - Visual progress through the day
5. **Real-time stats** - Live counters, not static

### 4.3 Appointment Creation UX

**Recommended Quick Appointment Flow:**

```
Step 1: Patient Selection (with search)
┌─────────────────────────────────────┐
│ Patient: [Search patient...      🔍]│
│          Ahmed Ben Ali              │
│          Sarra Trabelsi             │
│          + Nouveau patient          │
└─────────────────────────────────────┘

Step 2: Date & Time (visual slots)
┌─────────────────────────────────────┐
│ Date: [< ] Mar 29 Jan 2026 [ >]     │
│                                     │
│ Créneaux disponibles:               │
│ [08:00] [08:30] [09:00] [09:30]    │
│ [10:00] [10:30] ██████  [11:30]    │
│ [14:00] [14:30] [15:00] [15:30]    │
│                                     │
│ ██ = Occupé                         │
└─────────────────────────────────────┘

Step 3: Details
┌─────────────────────────────────────┐
│ Type: [Consultation ▼]              │
│ Durée: [30 min ▼]                   │
│ Motif: [Douleurs abdominales    ]   │
│                                     │
│ [Annuler]              [Confirmer]  │
└─────────────────────────────────────┘
```

**Key UX Principles:**
- Visual slot selection (not manual time entry)
- Occupied slots clearly marked
- Patient search with autocomplete
- Minimal required fields
- 3 clicks to create appointment

### 4.4 Color & Status Consistency

**Recommended Status Color System:**

| Status | Color | Meaning |
|--------|-------|---------|
| Scheduled | `blue-500` | Future, confirmed |
| Waiting | `yellow-500` | Patient arrived, waiting |
| In Progress | `indigo-500` | Consultation ongoing |
| Completed | `green-500` | Done |
| Cancelled | `slate-400` | Cancelled by patient/cabinet |
| No Show | `red-500` | Patient didn't come |

**Apply consistently across:**
- Calendar appointments
- Patient status badges
- Dashboard cards
- Notification toasts

---

## 5. Technical Recommendations

### 5.1 Routing (High Priority)

Replace custom routing with React Router:

```typescript
// Recommended structure
<BrowserRouter>
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route element={<AuthLayout />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/patients" element={<PatientsList />} />
      <Route path="/patients/:id" element={<PatientDetails />} />
      <Route path="/agenda" element={<Agenda />} />
      {/* etc */}
    </Route>
  </Routes>
</BrowserRouter>
```

### 5.2 Real-time Updates (Medium Priority)

For waiting room and appointment status:
- Consider WebSocket or Server-Sent Events
- Or polling every 30 seconds as simpler alternative
- React Query's `refetchInterval` already supports this

### 5.3 Offline Resilience (Future)

Medical cabinets may have unstable internet:
- Service Worker for basic offline access
- Queue mutations when offline
- Sync when connection restored

---

## 6. Competitive Analysis

### Market Context (Tunisia)

| Competitor | Strengths | Weaknesses | Price |
|------------|-----------|------------|-------|
| Paper/Excel | Free, familiar | No search, no backup, lost data | Free |
| Generic CRM | Flexible | Not medical-specific | 50-200 TND/month |
| Hospital systems | Complete | Complex, expensive, overkill | 500+ TND/month |

### Tabibi Positioning

**Target:** Small cabinets (1-3 doctors) who want:
- Simple, focused tool
- French/Arabic interface
- Local support
- Affordable pricing

**Differentiators:**
1. Medical-specific (not generic CRM)
2. Bilingual (French + Arabic)
3. Simple (not enterprise complexity)
4. Affordable (accessible to small practices)

---

## 7. Development Roadmap

### Sprint 1: Core Appointments (2 weeks)
- [ ] Appointment creation form with slot selection
- [ ] Edit/cancel appointment
- [ ] Conflict detection
- [ ] React Router integration

### Sprint 2: Daily Workflow (2 weeks)
- [ ] Action-oriented dashboard
- [ ] Check-in flow
- [ ] Waiting room list
- [ ] Start/complete consultation buttons

### Sprint 3: Consultations (2 weeks)
- [ ] Consultation notes form
- [ ] Patient history timeline
- [ ] Quick prescription text
- [ ] Visit completion flow

### Sprint 4: Polish & Beta (2 weeks)
- [ ] Day view for calendar
- [ ] Quick search improvements
- [ ] Mobile/tablet optimization
- [ ] Bug fixes, performance

### Post-MVP Backlog
- Invoice generation
- Payment tracking
- SMS reminders
- Statistics dashboard
- Multi-doctor support
- Document uploads
- Prescription templates

---

## 8. Success Metrics

### MVP Launch Criteria
- [ ] Secretary can create appointment in < 30 seconds
- [ ] Doctor can complete consultation in < 2 minutes
- [ ] No double-booking possible
- [ ] Works on tablet (reception use case)
- [ ] 3 pilot cabinets using daily for 2 weeks

### Business KPIs
| Metric | Target (3 months) | Target (1 year) |
|--------|-------------------|-----------------|
| Active cabinets | 10 | 100 |
| Daily active users | 20 | 300 |
| Appointments/day | 200 | 3,000 |
| User satisfaction | 4/5 | 4.5/5 |

---

## 9. Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Feature creep | High | High | Strict MVP scope, say no to extras |
| Data loss | Low | Critical | Daily backups, transaction logs |
| Poor adoption | Medium | High | Pilot program, gather feedback early |
| Competition | Medium | Medium | Move fast, focus on UX simplicity |
| Technical debt | Medium | Medium | Code reviews, refactor sprints |

---

## 10. Immediate Action Items

### This Week
1. **Implement React Router** - Enables deep linking, better UX
2. **Build appointment creation form** - Core missing feature
3. **Add day view to calendar** - Most practical view for daily use

### This Month
1. Complete appointment workflow (create/edit/cancel)
2. Build action-oriented dashboard
3. Implement check-in and waiting room
4. Add consultation notes form

### Before Beta Launch
1. Patient history timeline
2. Mobile/tablet testing
3. Error handling improvements
4. Performance optimization
5. User documentation

---

## Conclusion

Tabibi has a solid technical foundation with clean code architecture, good component library, and proper data patterns. The main gap is **workflow completeness** - the app can store data but doesn't support the daily operational flow that doctors and secretaries need.

**Priority recommendation:** Focus the next 4-6 weeks exclusively on the appointment lifecycle (create → check-in → consult → complete). This single workflow is the core value proposition and will determine if the product is usable in real medical cabinets.

The UI is clean and professional. The architecture supports growth. What's needed now is laser focus on the essential features that let users **do their job**.

---

*Document prepared for product planning and development prioritization.*
