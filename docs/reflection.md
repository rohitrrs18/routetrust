# RouteTrust – Project Reflection

## 1. From an Idea to a Practical Solution

While working on RouteTrust, I learned that identifying a problem is only the first step in building a useful application. I initially thought about creating a platform for booking rides, but while researching existing applications and collecting commuter responses, I realised that the problem was broader than booking a vehicle.

Passengers may want more control over driver selection, route decisions, fare agreements and journey sharing. This helped me shape RouteTrust around the passenger's experience rather than simply creating another ride-booking application.

## 2. Understanding Existing Solutions

Researching existing applications helped me understand that many features I initially considered are already available individually. For example, some platforms allow passengers to choose between driver offers, while navigation applications provide alternative routes.

This taught me not to claim that an existing feature is completely new. Instead, I focused on how these capabilities could work together in a passenger-oriented workflow.

## 3. Putting the Technology Together

During development, I worked with React, TypeScript and Supabase to build the application structure and manage user data.

I explored authentication for passenger and driver accounts, database relationships, driver discovery, journey requests, fare agreements and real-time status updates.

I also worked with mapping and route-planning technologies to display route options. Integrating browser geolocation and journey-sharing functionality helped me understand how frontend permissions, backend security and real-time communication work together.

## 4. Challenges and Technical Limitations

One important challenge was understanding the difference between a feature that looks possible in a user interface and one that can actually work on a device.

For example, a browser can access location with permission, but it cannot guarantee continuous background tracking. Similarly, generating an SMS message is different from automatically delivering it when there is no network.

I learned to document these limitations honestly instead of presenting incomplete functionality as a working feature.

Another challenge was designing the journey workflow so that passengers and drivers could agree on important details before the journey started.

## 5. Future Scope and Enhancements

In the future, RouteTrust could be extended with:

- A native Android application for more reliable background location functionality.
- Improved offline location-sharing mechanisms.
- Stronger driver verification workflows.
- More advanced route deviation analysis.
- Emergency assistance and trusted-contact notifications.
- Better fare estimation through reliable data sources.
- More extensive testing with real commuters and drivers.

These improvements could make the platform more practical for everyday use.

## 6. What This Project Taught Me

This project helped me understand that software development involves more than writing code. It requires researching the problem, understanding users, evaluating existing solutions, choosing suitable technologies and testing whether the application works as expected.

I also learned the importance of distinguishing between completed features, technical limitations and future improvements.

Overall, RouteTrust helped me connect technical development with a real-world transportation problem and understand how a software solution should be designed around the people who will use it.