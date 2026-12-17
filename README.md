# RouteTrust — Passenger-First Travel Platform

**Know your route. Choose your driver. Stay in control of your journey.**

RouteTrust is a passenger-first mobility platform designed to make everyday travel more transparent, informed and secure. It gives passengers greater control over driver selection, route planning, fare agreements and journey sharing.

Unlike a conventional ride-booking experience where passengers have limited control over the assigned driver and journey arrangements, RouteTrust focuses on informed decisions before a journey and visibility throughout the trip.

---

## Project Demo

Watch the 3-minute demonstration of RouteTrust, showcasing its core features and working journey workflow.

[**▶&#x20;**](YOUR_GOOGLE_DRIVE_VIDEO_LINK)[https://drive.google.com/file/d/1P0xAJIIKu8RJTWxF1QoUyMZOyyRfFOo\_/view?usp=sharing](https://drive.google.com/file/d/1P0xAJIIKu8RJTWxF1QoUyMZOyyRfFOo_/view?usp=sharing)

---

## Table of Contents

- [The Problem](#the-problem)
- [Our Approach](#our-approach)
- [Core Features](#core-features)
- [How RouteTrust Works](#how-routetrust-works)
- [Technology Stack](#technology-stack)
- [Implementation Status](#implementation-status)
- [System Architecture](#system-architecture)
- [Database](#database)
- [Security and Privacy](#security-and-privacy)
- [Browser Limitations](#browser-limitations)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [Testing](#testing)
- [Research and Fieldwork](#research-and-fieldwork)
- [Future Scope](#future-scope)
- [Contributing](#contributing)
- [License](#license)

---

## The Problem

Passengers frequently face uncertainty when booking or undertaking everyday journeys.

Some common concerns include:

- Limited control over which driver accepts a ride.
- Difficulty evaluating driver identity and vehicle information before travelling.
- Uncertainty about alternative routes and estimated journey distances.
- Unexpected fare changes or disagreements about journey costs.
- Limited visibility for family members when someone is travelling alone.
- Loss of mobile internet connectivity during a journey.

These issues can affect passenger confidence, particularly when travelling through unfamiliar areas.

## Our Approach

RouteTrust introduces a passenger-controlled journey experience.

The platform is designed around three principles:

1. **Choice:** Passengers should be able to review available drivers before making a decision.
2. **Transparency:** Routes and fares should be discussed and agreed upon before the journey begins.
3. **Visibility:** Passengers should be able to share relevant journey information with trusted contacts.

The objective is not simply to book a ride, but to give passengers more information and control over the entire journey.

---

## Core Features

### 1. Authentication and Role Management

- Passenger and driver registration.
- Login and authentication.
- Role-based experiences.
- Driver profile management.

### 2. Driver Discovery

- Discover drivers using actual database records.
- View available driver profiles.
- Driver opt-in functionality.
- Passenger-controlled driver selection.

Driver information is sourced from registered platform accounts rather than fabricated driver listings.

### 3. Route Planning

- Enter pickup and destination locations.
- Retrieve route information using OSRM.
- Display available route information.
- Provide an honest fallback when route services are unavailable.

Route information is intended to help passengers understand their journey before confirming a ride.

### 4. Fare Agreement

RouteTrust includes a journey request and fare-agreement workflow.

- Passenger sends a journey request.
- Driver reviews the request.
- Driver can respond to the request.
- Passenger and driver proceed through the fare-agreement workflow.
- Agreed journey information is recorded.

The purpose is to establish clearer expectations before the journey starts.

### 5. Journey Management

- Journey status management.
- Real-time updates using Supabase Realtime.
- Foreground browser geolocation tracking.
- Journey event logging.
- Route-deviation detection and sustained deviation logging.

### 6. Family Journey Sharing

Passengers can generate a journey-sharing link for trusted contacts.

Shared journey information can include relevant journey details and location updates.

The implementation uses token-based sharing and an RLS-protected database function to control access.

### 7. Offline SMS Support

RouteTrust generates SMS-compatible location messages through an SMS URI.

This provides a starting point for sharing location information when mobile data is unavailable but cellular SMS service is accessible.

The current browser implementation does not independently transmit background SMS messages.

---

## How RouteTrust Works

```text
Passenger Registration
        |
        v
Enter Pickup and Destination
        |
        v
Explore Available Routes
        |
        v
Discover Registered Drivers
        |
        v
Select a Preferred Driver
        |
        v
Send Journey Request
        |
        v
Driver Responds
        |
        v
Fare Agreement
        |
        v
Journey Confirmation
        |
        v
Foreground Location Tracking
        |
        v
Family Journey Sharing
        |
        v
Journey Completion
```

---

## Technology Stack

| Technology              | Purpose                       |
| ----------------------- | ----------------------------- |
| React                   | Frontend development          |
| TypeScript              | Type safety                   |
| Vite                    | Development and build tooling |
| Tailwind CSS            | Interface styling             |
| Supabase                | Backend infrastructure        |
| Supabase Auth           | Authentication                |
| PostgreSQL              | Relational database           |
| Supabase Realtime       | Live updates                  |
| Row Level Security      | Database access control       |
| OSRM                    | Route planning                |
| Browser Geolocation API | Foreground location tracking  |
| SMS URI                 | SMS message generation        |

---

## Implementation Status

### Functional Core

The following functionality is implemented in the current application:

- Passenger and driver registration/login.
- Driver profile management and opt-in.
- Route planning using OSRM with an honest fallback.
- Driver discovery using real database records.
- Journey request workflow.
- Fare-agreement workflow.
- Journey status management.
- Supabase Realtime updates.
- Family-sharing links with RLS-protected RPC.
- Foreground geolocation tracking.
- Sustained route-deviation logging.
- SMS URI generation.

**Important:** This is the implementation scope, not a claim that every possible production scenario has been independently validated. Refer to the latest testing results for verified behaviour.

---

## System Architecture

```text
             ROUTETRUST USERS
                    |
          +---------+---------+
          |                   |
      Passenger             Driver
          |                   |
          +---------+---------+
                    |
              React Frontend
                    |
             Supabase Client
                    |
          +---------+----------+
          |         |          |
        Auth     Database   Realtime
          |         |          |
          |      PostgreSQL    |
          |         |          |
          |       RLS Policies |
          |                    |
          +--------------------+
                    |
          External Route Service
                   OSRM
```

---

## Database

RouteTrust uses Supabase PostgreSQL for persistent application data.

The database supports the following functional areas:

- User profiles and roles.
- Driver profiles and availability.
- Journey requests.
- Journey routes.
- Fare agreements.
- Journey statuses and events.
- Location updates.
- Family-sharing tokens.
- Emergency and deviation-related events.

Actual table names and relationships are defined in the project's SQL schema and migrations.

### Database Security

Row Level Security (RLS) is used to restrict access to protected records.

The application should ensure that:

- Users can access their own permitted records.
- Drivers can access relevant journey requests.
- Journey-sharing viewers only receive information authorised by a valid sharing mechanism.
- Sensitive database operations are not exposed through unrestricted client access.

---

## Security and Privacy

RouteTrust handles information that can reveal a person's travel activity.

The implementation should follow these principles:

- Request location permission only when needed.
- Share journey information only with intended contacts.
- Avoid exposing private user records.
- Use appropriate database access policies.
- Protect sharing tokens.
- Avoid collecting unnecessary personal information.

Location sharing should be transparent and controlled by the passenger.

---

## Browser Limitations

Some features require native mobile capabilities that ordinary browser applications cannot reliably provide.

| Capability                                | Current Implementation                  |
| ----------------------------------------- | --------------------------------------- |
| Foreground location                       | Implemented through browser geolocation |
| Background GPS                            | Not guaranteed by browser               |
| Automatic background SMS                  | Not implemented                         |
| SMS message generation                    | Implemented through SMS URI             |
| Reliable background battery notifications | Not implemented                         |

These limitations are documented rather than simulated as fully functional features.

### Future Native Application Possibilities

A native Android application could explore:

- Background location services with appropriate permissions.
- SMS transmission subject to Android permissions and platform policies.
- More reliable battery-state monitoring.
- Offline location storage and retry mechanisms.

An SMS message can only be delivered when an appropriate cellular SMS connection is available.

---

## Getting Started

### Prerequisites

Install the following:

- Node.js (LTS recommended).
- npm.
- Git.
- A Supabase project.

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd routetrust
```

Replace the repository URL with your actual GitHub repository URL.

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

Refer to the environment variable section below.

### 4. Configure Supabase

- Create a Supabase project.
- Configure the PostgreSQL schema.
- Apply the required migrations.
- Configure RLS policies.
- Configure authentication settings.
- Set up any required RPC functions.

Use the SQL files included in the repository.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed by Vite.

### 6. Create a Production Build

```bash
npm run build
```

---

## Environment Variables

Example configuration:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_or_publishable_key
```

Use the actual variable names expected by the application.

**Security Notes:**

- Never commit `.env` files.
- Never expose the Supabase service-role key in frontend code.
- Use public client keys only with properly configured RLS policies.

---

## Project Structure

The following is a suggested logical structure. Refer to the actual repository for the implemented directory and file names.

```text
routetrust/
│
├── public/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── layouts/
│   ├── hooks/
│   ├── services/
│   ├── integrations/
│   ├── contexts/
│   ├── types/
│   ├── utils/
│   └── main.tsx
│
├── supabase/
│   ├── migrations/
│   └── schema.sql
│
├── research.md
├── fieldwork.md
├── README.md
├── package.json
└── .env.example
```

---

## Testing

Before submission, verify the following workflows:

- Passenger registration and login.
- Driver registration and login.
- Driver profile updates and opt-in.
- Driver discovery from database records.
- Route planning and fallback behaviour.
- Journey request and driver response.
- Fare agreement.
- Journey status updates.
- Realtime event delivery.
- Family-sharing access restrictions.
- Foreground location updates.
- Route-deviation event logging.
- SMS URI generation.

Testing should include both successful and unsuccessful scenarios, especially access-control checks.

---

## Research and Fieldwork

RouteTrust is being developed as a passenger-first mobility concept informed by commuter experiences and feedback.

The research process focuses on:

- Driver selection preferences.
- Driver identity and vehicle transparency.
- Route awareness.
- Fare predictability.
- Family journey sharing.
- Connectivity-related travel concerns.

Supporting research and fieldwork documentation should be maintained separately:

- `research.md` — problem background, existing solutions, research and analysis.
- `fieldwork.md` — actual observations, interviews and survey methodology.
- Survey results — anonymised aggregate findings from genuine responses.

Only completed research activities and genuinely collected responses should be represented as completed.

---

## Future Scope

Potential future improvements include:

- Native Android application.
- More robust offline location delivery.
- Background GPS tracking with consent.
- Reliable battery-state notifications.
- Improved route-deviation intelligence.
- Additional transport categories.
- More advanced driver verification.
- Emergency assistance workflows.
- Improved route and fare estimation.

These are future possibilities and should not be confused with currently implemented features.

---

## Contributing

Contributions, suggestions and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test your implementation.
5. Submit a pull request.

---

## License

Choose and add an appropriate open-source license before distributing the project. Until then, no reuse permissions should be assumed.

---

**RouteTrust — Developed by RS**

*Your journey. Your choice. Your control.*
