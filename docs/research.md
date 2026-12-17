# RouteTrust — Problem Research and Analysis

## 1. Project Overview

RouteTrust is a passenger-first mobility platform designed to give people greater control over their everyday journeys.

The project focuses on four important areas:

- Driver choice and identity transparency.
- Route selection and journey transparency.
- Fare agreement before travelling.
- Journey visibility for trusted family members.

The central idea is simple: passengers should have enough information to make informed decisions before starting a journey and should retain visibility throughout the trip.

## 2. Problem Statement

Using paid transportation can involve uncertainty for passengers.

A passenger may know their destination but may not know the best route. They may have limited information when deciding whether to travel with a particular driver. They may also be concerned about unexpected fare changes or losing contact with family members when mobile internet becomes unavailable.

These concerns can be especially relevant when travelling alone or through unfamiliar areas.

RouteTrust investigates whether a passenger-controlled journey workflow can address some of these concerns.

## 3. Target Users

The initial target audience includes:

1. College students who regularly commute.
2. Female commuters who want greater control over their travel decisions.
3. Parents and family members who want journey visibility.
4. Regular cab, auto-rickshaw and other paid-transport users.

The platform is intended for passengers generally, rather than being restricted to one gender or age group.

## 4. Research Objectives

The research aims to understand:

- Whether passengers prefer choosing drivers after reviewing their profiles.
- How important driver identity and vehicle information are.
- Whether passengers want to compare alternative routes.
- Whether fare agreements before travelling would improve transparency.
- Whether passengers share their journey details with family.
- Whether SMS-based location messages would be useful when mobile internet is unavailable.
- Whether low-battery alerts and last-known location information would be valuable.

## 5. Existing Solutions and Competitor Analysis

RouteTrust is being developed in an existing mobility ecosystem. Several platforms already provide individual features that overlap with the proposed concept.

### 5.1 inDrive

inDrive provides a particularly relevant comparison.

Its city ride workflow allows passengers to enter pickup and destination points, offer a fare, receive driver offers and select among responding drivers using factors such as price, rating and arrival time.

Its documentation also describes fare counteroffers and driver selection.

Source:
https://indrive.com/en-in/help/passengers/how-to-request-an-indrive-ride

https://indrive.com/en-in/help/passengers/how-fares-are-calculated

**Research finding:** Driver choice and fare negotiation are already established features. RouteTrust must not claim these features are individually unique.

### 5.2 Uber

Uber provides several journey-safety features in India, including:

- Sharing live trip status with trusted contacts.
- Safety helpline access.
- Emergency assistance through its safety toolkit.
- Contact anonymisation.

Source:
https://help.uber.com/en/riders/article/about-india-customer-support-

Uber has also announced additional safety preferences and features for riders in India.

Source:
https://www.uber.com/in/en/newsroom/uber-introduces-new-features-to-elevate-safety/

**Research finding:** Family journey sharing and safety assistance are already available in existing ride-hailing services.

### 5.3 Google Maps

Google Maps provides:

- Alternative route suggestions.
- Turn-by-turn navigation.
- Traffic information.
- Route comparisons.

Source:
https://support.google.com/maps/answer/3273406?hl=en-in

**Research finding:** Route comparison and navigation are not unique capabilities.

### 5.4 Research Comparison

| Capability | Existing examples | RouteTrust approach |
|---|---|---|
| Driver selection | inDrive | Driver discovery and passenger selection |
| Fare negotiation | inDrive | Recorded fare-agreement workflow |
| Alternative routes | Google Maps | Route comparison before journey confirmation |
| Family journey sharing | Uber | Token-based journey-sharing link |
| Live journey updates | Uber | Supabase Realtime and foreground location |
| Offline SMS message generation | Separate messaging/location tools may provide related capabilities | SMS URI generation within the journey workflow |

This comparison identifies feature overlap, not proof that no other platform combines these capabilities.

## 6. Identified Product Opportunity

The research does not establish that driver selection, route comparison, fare negotiation or family sharing are individually new.

Instead, RouteTrust explores a unified passenger-controlled workflow:

1. The passenger reviews available route information.
2. The passenger discovers registered drivers.
3. The passenger selects a preferred driver.
4. The driver responds to the journey request.
5. Both parties proceed through a recorded fare-agreement workflow.
6. Journey information can be shared with trusted contacts.
7. Foreground location updates and deviation events provide journey visibility.
8. SMS-compatible messages can be generated for situations where mobile data is unavailable but cellular SMS service is accessible.

The potential distinction is the integration and passenger-oriented workflow, which requires further comparison and real-world validation.

## 7. Survey Research

A Google Forms questionnaire was created:

**RouteTrust — Commuter Travel Experience Survey**

The survey asks about:

- Paid transport usage.
- Driver comfort and selection.
- Identity verification.
- Route changes.
- Route comparisons.
- Fare transparency.
- Family sharing.
- Offline SMS updates.
- Low-battery location alerts.

### Initial response

At the time of the first response summary shared during development, the form had received one response.

The respondent reported:

- Daily paid-transport usage.
- Cab as their most-used transport.
- Having felt uncomfortable with an assigned driver.
- A preference for choosing a driver after viewing their profile.
- Driver identity verification being very important.
- No reported experience of a driver taking an unnecessarily longer route.
- Interest in alternative route comparisons.
- Interest in comparing estimated fares.
- Having paid more than expected.
- Always sharing travel details with family or friends.
- Interest in family access to driver and vehicle information.
- Interest in offline SMS updates.
- Interest in low-battery alerts.
- Driver identity as their biggest travel concern.

The optional open-ended improvement question had no response.

### Interpretation

This initial response supports further investigation of driver identity, passenger choice, route information and family visibility.

However, one response cannot establish general commuter preferences or validate market demand.

The findings are preliminary and should not be treated as representative of all passengers.

## 8. Technical Feasibility

The project uses technologies that support a functional web-based prototype.

| Technology | Application |
|---|---|
| React | User interface |
| TypeScript | Type safety |
| Supabase Auth | User registration and login |
| PostgreSQL | Persistent data storage |
| Supabase Realtime | Live journey updates |
| Row Level Security | Protected data access |
| OSRM | Route information |
| Browser Geolocation API | Foreground location tracking |
| SMS URI | SMS message generation |

The browser implementation has limitations involving background GPS, automatic SMS transmission and reliable battery monitoring. These capabilities are not represented as fully implemented features.

## 9. Research Limitations

The current research has the following limitations:

- The initial survey sample is very small.
- One response cannot represent the wider commuter population.
- The survey contains self-reported experiences.
- Competitor research is based on published product documentation.
- Further in-person conversations and observations are needed.
- The uniqueness of the combined workflow has not been conclusively established.

## 10. Conclusion

RouteTrust investigates how a passenger-first approach can improve control and transparency during everyday journeys.

Existing platforms already provide several individual capabilities proposed by RouteTrust. Therefore, the project does not claim to invent driver selection, fare negotiation, navigation or journey sharing.

Its focus is to bring these capabilities together into a coherent passenger-controlled journey workflow and evaluate whether that approach addresses genuine commuter concerns.

Further field research, testing and competitor evaluation are required before making broader claims about its effectiveness or uniqueness.