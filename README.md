
# TutorHub – USTP Villanueva Campus

## Project Description
TutorHub is a mobile application designed to help students discover tutoring sessions and manage their bookings at USTP Villanueva Campus.

## Application Screenshots

### Login Screen
![Login Screen](Screenshots/login.jpg)

### Sessions Screen
![Sessions Screen](Screenshots/sessions.jpg)

### Session Details
![Session Details](Screenshots/session-details.jpg)

### My Bookings
![My Bookings](Screenshots/my-bookings.jpg)

## Features
- Student registration and login
- Browse tutoring sessions
- Search and category filtering
- Book tutoring sessions
- View and manage bookings
- Cancel bookings
- View and update student profile information
- Upload or remove a profile photo
- Check in to a booked session using device location (within 200 meters)
- Receive local reminders 30 minutes before a session when notification permission is available
- Prevent duplicate bookings and overlapping confirmed sessions

## Technologies Used
- React Native
- Expo
- TypeScript
- Supabase
- React Navigation
- Zustand
- TanStack Query
- Jest and Testing Library

## Installation

1. Clone this repository.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Configure your Supabase URL and anon/publishable key.
5. Run `npx expo start`.

## Testing
Run the following commands from the project folder:

```bash
npm test
npx tsc --noEmit
```

Record the actual result before submission; do not report a test as passed unless it was run successfully.

## Project Structure
The project is organized into the following main areas:

- `src/components/` – reusable interface components and the error boundary.
- `src/data/` – authentication context, filter store, and query client.
- `src/hooks/` – reusable TanStack Query hooks.
- `src/navigation/` – navigators and route parameter types.
- `src/screens/` – application screens.
- `src/services/` – Supabase data operations and local reminder storage.
- `src/utils/` – validation, filtering, scheduling, location, image-picker, and notification utilities.
- `supabase/` – database setup files.
- `assets/` – application assets.
- `Screenshots/` – screenshots used in this README.


## Navigation Structure

TutorHub uses React Navigation with a Native Stack Navigator and a Bottom Tab Navigator.

### Root Stack Navigation

The RootNavigator checks the authentication state before displaying the available screens.

**When the user is not logged in:**
- Login
- Register

**When the user is logged in:**
- MainTabs
- SessionDetails
- BookSession

The Splash Screen is displayed while the authentication session is being restored.

### Bottom Tab Navigation

The MainTabs navigator contains three main screens:
- Sessions
- My Bookings
- Profile

The My Bookings tab displays a badge showing the number of confirmed bookings. The badge is hidden when the count is zero.

The BookSession screen is presented as a modal.



### Route Parameters

The application uses TypeScript parameter lists to define and manage navigation routes.

- **Login:** Accepts an optional email parameter to prefill the email field.
- **Register:** Does not require route parameters.
- **MainTabs:** Supports nested bottom tab navigation parameters.
- **SessionDetails:** Receives a required `sessionId` number to identify the selected tutoring session.
- **BookSession:** Receives a required `sessionId` number to identify the tutoring session being booked.
- **Splash:** Does not require route parameters.

Only the session ID is passed to the SessionDetails and BookSession screens. The actual session information is retrieved through the service.

The application uses `RootStackParamList` and `MainTabsParamList` to provide type-safe navigation.


## State Management

TutorHub uses different state management approaches depending on the type of data.

### Authentication Context

The application uses React Context API through `AuthProvider` in `src/data/auth.ts` to manage authentication information.

It maintains the following states:

- `user`: Stores the currently authenticated user.
- `isRestoring`: Indicates whether the saved authentication session is being restored.
- `isAuthenticating`: Indicates whether a sign-in or sign-up request is in progress.

The context provides sign-in, sign-up, sign-out, and refresh-user functions.

The application restores the saved Supabase session when it starts and listens for authentication changes.

The `useAuth` hook provides access to authentication data and ensures it is used within the AuthProvider.


### TanStack Query

TutorHub uses TanStack Query to manage server data and asynchronous requests.

The `src/hooks/useSessions.ts` file contains two custom hooks:

- `useSessionsQuery()` retrieves the list of available tutoring sessions.
- `useSessionQuery(sessionId)` retrieves a specific tutoring session using its ID.

The hooks use query keys to identify and cache session data, while query functions call the corresponding functions from `sessionsService`.

This helps organize server-state management and reduces the need to manually handle data-fetching logic in individual screens.


### Booking Management with TanStack Query

The application uses TanStack Query to manage booking data and booking-related operations through custom hooks in `src/hooks/useBookings.ts`.

The following hooks are implemented:

- `useBookingsQuery()` fetches the authenticated student's bookings.
- `useConfirmedBooking()` finds a confirmed booking for a selected session.
- `useCreateBooking()` validates and creates a booking.
- `useCancelBooking()` cancels a booking and its associated reminder.
- `useCheckInBooking()` updates the booking check-in status.
- `useHasConflict()` checks for schedule conflicts.

### Booking Validation and Conflict Detection

Before creating a booking, the application checks whether:

1. The user is authenticated.
2. The selected session is not full.
3. The student has not already booked the same session.
4. The selected session does not conflict with another confirmed booking.

The `hasConflict()` utility checks for schedule clashes.

If validation succeeds, the booking is saved to Supabase and a session reminder is scheduled.

After successful booking, cancellation, or check-in operations, TanStack Query invalidates the relevant queries to refresh the application data.

### State Management with Zustand

The application uses Zustand to manage the Sessions screen search and category filter states.

The `src/data/filters.ts` file contains the `useFilterStore` store, which manages:

- `query` – stores the search text entered by the user.
- `category` – stores the selected tutoring category.
- `setQuery()` – updates the search text.
- `setCategory()` – updates the selected category.
- `clearFilters()` – resets the search and category filters to their default values.

#### Persistent Filter Storage

The Zustand store uses the `persist` middleware with React Native AsyncStorage. This allows the selected search and category filters to remain saved even after the application is closed and reopened.

The storage key is `tutorhub.filters.v1`.

Only the `query` and `category` values are persisted through the `partialize` option. This keeps the stored data limited to the filter values rather than the store's action functions.

#### Why Zustand Is Used

Zustand provides a simple way to manage filter states separately from the screen components. It also allows filter selections to persist across application restarts through AsyncStorage.

#### Zustand Integration in Sessions Screen

The `SessionsScreen.tsx` component uses the Zustand filter store to manage the search query and selected category.

The screen retrieves the filter states using `useFilterStore` and updates them through `setQuery()` and `setCategory()`.

The `filterSessions()` utility applies the search query and category to the available tutoring sessions. The `useMemo()` hook optimizes filtering by recalculating the visible sessions only when the sessions data, search query, or selected category changes.

Users can also:

- Search sessions by subject or tutor name.
- Filter sessions by tutoring category.
- Clear the search query.
- Reset all active filters using the Clear filters option.
- Refresh the sessions list.
- Retry loading when a network or data-fetching error occurs.

The filtered sessions are displayed using a `FlatList` with individual `SessionCard` components. Selecting a session navigates to the Session Details screen using its session ID.

#### Session Filtering Logic

The `src/utils/filterSessions.ts` file contains the `filterSessions()` utility function used to filter tutoring sessions.

The filtering process includes:

- **Subject Search:** Matches the search query against the session subject.
- **Tutor Search:** Matches the search query against the tutor's name.
- **Case-Insensitive Search:** Converts the search query, subject, and tutor name to lowercase before comparing.
- **Whitespace Handling:** Uses `trim()` to remove leading and trailing spaces from the search query.
- **Category Filter:** Displays all categories when `All` is selected or only sessions belonging to the selected category.
- **Combined Filtering:** A session must satisfy both the category and search conditions to appear in the results.

The function returns a filtered array of tutoring sessions without modifying the original sessions array.

#### Profile State Management with TanStack Query

The application uses TanStack Query to manage profile data through the `src/hooks/useProfile.ts` file.

The profile management hooks include:

- `useProfileQuery()` – retrieves the profile information of the currently authenticated user.
- `useUpdateProfile()` – updates the user's profile information.
- `useUploadAvatar()` – uploads a new profile photo.
- `useRemoveAvatar()` – removes the existing profile photo.

The hooks use the `useAuth()` context to identify the signed-in user and retrieve the corresponding profile data.

After a successful profile update or profile photo operation, `queryClient.setQueryData()` updates the cached profile information using the user's profile query key.

The hooks also check whether a user is authenticated before allowing profile modifications. If no authenticated user is available, the operation returns an appropriate error message.

#### Profile Service and Supabase Integration

The `src/services/profileService.ts` file handles profile-related operations using the Supabase client.

**Profile Database Operations**

The application uses the `profiles` table to retrieve and manage student information.

- `fetchProfile()` retrieves the signed-in student's profile.
- If a profile record is missing, the service creates it using information from the Supabase Auth account.
- `updateProfile()` saves changes to the student's profile fields.

**Profile Photo Management**

The application uses the Supabase Storage bucket named `avatars`.

- `uploadAvatar()` uploads the selected image using a user-specific storage path.
- The uploaded image's public URL is saved in the `avatar_url` column of the profile record.
- `removeAvatar()` attempts to remove the stored image and clears the profile's avatar URL.

The profile service also handles errors during database and storage operations and returns the updated profile data to the application.

#### TanStack Query Client Configuration

The application uses a shared QueryClient configured in `src/data/queryClient.ts`.

The configuration includes:

- **Query Retry:** Failed queries are retried once.
- **Stale Time:** Query data remains fresh for 30 seconds before becoming stale.
- **Window Focus Refetching:** Automatic refetching when the window gains focus is disabled.
- **Mutation Retry:** Failed mutations are not automatically retried.

The shared QueryClient provides consistent caching and data-fetching behavior across the application.

#### Application Providers and Initialization

The root application is configured in `App.tsx`. It initializes notifications and wraps the application with the required providers.

The provider hierarchy is:

1. `SafeAreaProvider` – manages safe area layout for mobile devices.
2. `ErrorBoundary` – handles errors occurring within the component tree.
3. `QueryClientProvider` – provides the shared TanStack Query client.
4. `AuthProvider` – manages authentication state and user access.
5. `RootNavigator` – displays the appropriate navigation screens.

The application also uses `StatusBar` with a light appearance.

Before rendering the application, `configureNotifications()` is called to initialize the notification configuration.

#### Local Notification and Session Reminder System

TutorHub uses `expo-notifications` to provide local reminders for upcoming tutoring sessions.

The notification system includes:

- **Notification Configuration:** Sets how notifications are displayed.
- **Permission Handling:** Checks existing notification permissions and requests permission when needed.
- **Android Notification Channel:** Creates a channel named `Session reminders`.
- **Session Reminders:** Schedules a local notification 30 minutes before the next session start.
- **Reminder Cancellation:** Cancels a scheduled notification when the corresponding reminder is no longer needed.

Each reminder displays the tutoring subject, tutor name, and room. It also includes the session ID as notification data.

The notification system uses error handling to ensure that notification permission or scheduling failures do not prevent a student from completing a booking.

#### Booking and Notification Integration

The `src/hooks/useBookings.ts` file connects booking operations, schedule conflict detection, Supabase, and local notifications.

**Booking Creation**

Before creating a booking, the application:

1. Checks whether the student is authenticated.
2. Checks whether the selected session is full.
3. Prevents duplicate confirmed bookings.
4. Retrieves the student's existing bookings and available sessions.
5. Checks for schedule conflicts with other confirmed bookings.
6. Inserts the booking into Supabase if all checks pass.
7. Schedules a local session reminder when possible.

The reminder ID is saved through the reminder store and associated with the booking ID.

**Booking Cancellation**

When a student cancels a booking, the application retrieves the associated reminder ID, cancels the scheduled notification, and updates the booking status to `cancelled` in Supabase.

**Session Check-in**

The `useCheckInBooking()` hook updates a booking through the `markCheckedIn()` service function and refreshes the booking query afterward.

**Cache Updates**

After successful booking creation or cancellation, the application invalidates the booking and session queries to keep the displayed information updated.

#### Local Reminder ID Storage

TutorHub uses React Native AsyncStorage to store local notification IDs associated with booking IDs.

The `src/services/reminderStore.ts` file manages reminder storage through the following functions:

- `getReminderId()` retrieves the notification ID associated with a booking.
- `setReminderId()` saves a notification ID using its booking ID.
- `takeReminderId()` retrieves and removes the saved notification ID.
- `readMap()` reads and validates the stored reminder mapping.
- `writeMap()` saves the updated mapping to AsyncStorage.

The storage key is `tutorhub.reminders.v1`.

Reminder IDs are stored locally on the device and are not uploaded to Supabase. This allows the application to identify which local notification should be cancelled when a booking is cancelled.

#### Schedule Conflict Detection

TutorHub uses the `hasConflict()` function in `src/utils/schedule.ts` to prevent students from booking tutoring sessions with overlapping schedules.

The conflict detection process checks:

- Whether the candidate session and an existing booking have the same date.
- Whether both sessions have different session IDs.
- Whether their start and end times overlap.
- Whether the existing booking has a confirmed status before it is included in the conflict-checking process.

The application uses the following overlap condition:

`A_start < B_end && B_start < A_end`

Sessions that overlap are considered conflicting. However, sessions that end exactly when another session starts are allowed.

If a conflict is found, the function returns the conflicting session. Otherwise, it returns `null`.

This feature helps students avoid scheduling multiple tutoring sessions at the same time.

#### Supabase Booking Service

The `src/services/bookingsService.ts` file handles booking-related database operations through the Supabase client.

The service includes:

- **Fetch Bookings:** Retrieves the signed-in student's booking records from the `bookings` table, ordered by creation date.
- **Insert Booking:** Creates a new booking with a default status of `confirmed`.
- **Update Booking Status:** Changes the booking status and resets its check-in information.
- **Check-in:** Updates the booking's check-in status and records the check-in timestamp.
- **Data Mapping:** Converts Supabase booking records into the application's Booking data structure.

The service also handles database errors, including duplicate booking records and permission-related errors, and provides appropriate error messages to the application.

### Session Service and Supabase Integration

The application retrieves tutoring session information from the Supabase `sessions` table through `src/services/sessionsService.ts`.

**Session Data Conversion**

The `toSession()` function converts database records into the application's `TutoringSession` format. It maps the tutor's name, program, subject, category, room, description, schedule, date, time, and location coordinates.

Available seats are calculated by subtracting the number of booked seats from the session capacity. The result cannot be lower than zero.

**Fetching Sessions**

- `fetchSessions()` retrieves all tutoring sessions from Supabase.
- Sessions are sorted by date and start time in ascending order.
- `fetchSessionById()` retrieves an individual session using its session ID.
- If a session cannot be found, the service returns an appropriate error message.

**TanStack Query Integration**

The `sessionsQueryKey` identifies the session catalogue in the TanStack Query cache. This allows session data to be retrieved and managed consistently throughout the application.

## Application Screens

### Session Details Screen

The `SessionDetailsScreen.tsx` displays detailed information about a selected tutoring session.

**Session Information**

The screen displays the session subject, tutor, program, category, schedule, next session date, room, available seats, and session description.

**Booking Management**

- Displays a Booked badge when the student has an existing confirmed booking.
- Provides a Book Session button when the student has not booked the session.
- Disables booking when the session is fully booked.
- Allows students to cancel an existing booking after confirmation.

**Location-Based Check-In**

The application uses Expo Location to request foreground location permission and retrieve the student's current coordinates. It calculates the distance between the student's location and the tutoring room using the Haversine distance utility.

Check-in is accepted only when the student is within the configured check-in radius. The screen displays an appropriate message when location permission is unavailable, room coordinates are missing, or the student is outside the allowed radius.

**Reminder Management**

The screen displays the current reminder status. Students can schedule a local reminder 30 minutes before the session or cancel an existing reminder. The screen also displays loading and feedback messages while reminder actions are processed.

**Error Handling**

The screen provides a loading indicator while retrieving session information and an error view with a Retry action when the session cannot be loaded.

### Book Session Screen

The `BookSessionScreen.tsx` allows authenticated students to submit a booking request for a selected tutoring session.

**Booking Form**

The form includes the following fields:

- **Student ID:** Automatically populated using the authenticated user's profile. It accepts numeric input with a maximum length of 10 digits.
- **Topic:** Allows students to describe the topic they need help with. The minimum required length is 5 characters.

**Form Validation**

The application uses `validateStudentId()` and `validateTopic()` from `src/utils/validation.ts` to validate the submitted information. Validation errors are displayed beside the corresponding form fields.

**Booking Submission**

When the student confirms the booking, the screen calls `useCreateBooking()` to process the request.

The booking process handles errors such as unavailable sessions, duplicate bookings, and schedule conflicts. If the booking succeeds, a confirmation dialog appears and the student is returned to the previous screen.

**Notifications**

The screen informs students that a local session reminder can be scheduled 30 minutes before the session when notifications are permitted.

**User Experience**

The screen includes a session summary, loading indicator, error banner, and keyboard-aware layout to make the booking process easier to use.

### My Bookings Screen

The `MyBookingsScreen.tsx` allows students to view and manage their tutoring session bookings.

**Own Enhancement: Bookings Grouped by Weekday**

Bookings are organized into weekday sections from Monday to Sunday based on the scheduled session date. This makes it easier for students to view their weekly tutoring schedule and identify which bookings belong to each day. The screen uses React Native's `SectionList` to display the grouped bookings.

**Booking Information**

Each booking card displays the session subject, tutor, schedule, requested topic, and Student ID. It also displays the check-in status when the student has successfully checked in.

**Booking Status**

- Displays the total number of confirmed bookings.
- Shows cancelled bookings with a Cancelled badge.
- Visually distinguishes cancelled bookings from active bookings.

**Booking Management**

Students can cancel an active booking after confirming the cancellation through a confirmation dialog. The cancellation process also clears the associated local session reminder.

**Navigation**

Selecting a booking card opens its Session Details screen using the associated session ID. Students without bookings can use the Browse Sessions button to navigate to the Sessions tab.

**Data and Refreshing**

The screen uses TanStack Query through `useBookingsQuery()` and `useSessionsQuery()` to retrieve booking and session information. Pull-to-refresh reloads both data sources.

**Error Handling**

The screen provides loading indicators, an error message with a Retry action, and an empty state when no bookings are available.

### Profile Screen

The `ProfileScreen.tsx` allows students to view and manage their TutorHub account information.

**Account Information**

The profile displays the student's full name, Student ID, email address, campus, program, year level, and bio.

**Profile Management**

Students can edit their personal and academic information through the Edit Profile feature. The application validates the required fields before saving changes.

The email address is displayed as read-only and cannot be edited through the profile form.

**Profile Photo Management**

Students can:
- Select a profile photo from their device gallery.
- Take a photo using their device camera.
- Remove an existing profile photo and restore the default avatar.

Profile photos are uploaded using the profile upload functionality and stored through Supabase Storage.

**Data Management**

The screen uses TanStack Query hooks to retrieve, update, upload, and remove profile information. After saving profile changes, the authenticated user information is refreshed.

**Navigation and Authentication**

The Profile screen provides navigation to My Bookings and a Logout button. Logout requires confirmation before the application signs out the authenticated user.

**Error Handling**

The screen provides loading indicators, permission messages, upload error alerts, validation messages, and retry functionality when profile information cannot be loaded.

**About TutorHub**

TutorHub connects USTP Villanueva Campus students with peer tutors. Student profiles, photos, and bookings are stored through their Supabase accounts.

### Login Screen

The `LoginScreen.tsx` allows registered students to securely sign in to their TutorHub accounts.

**Login Form**

The screen contains two input fields:

- **Email:** Accepts the student's registered email address.
- **Password:** Accepts the account password and provides a Show/Hide Password option.

**Form Validation**

The application uses `validateEmail()` and `validatePassword()` from `src/utils/validation.ts` to validate the input before authentication.

**Authentication**

When the student selects Sign In, the screen calls the `signIn()` function from `useAuth()` to authenticate the account.

**Error Handling**

If authentication fails, an error message is displayed on the screen. A loading indicator is also displayed while the authentication process is running.

**Navigation**

Students who do not have an account can navigate to the Register screen using the Create an account link. The screen can also receive an email address through navigation parameters to prefill the email field.

### Registration Screen

The `RegisterScreen.tsx` allows new students to create a TutorHub account using Supabase Authentication.

**Registration Form**

The registration form collects the following information:

- Full Name
- Student ID
- Email Address
- Password
- Confirm Password

**Form Validation**

The application uses validation functions from `src/utils/validation.ts` to check the full name, Student ID, email address, password, and password confirmation before submitting the registration form.

The Student ID accepts numeric input with a maximum length of 10 digits. The password confirmation must match the entered password.

**Account Creation**

When the student selects Create Account, the screen calls the `signUp()` function from `useAuth()` to create the account through Supabase Authentication.

**Email Confirmation**

If email confirmation is enabled, the application informs the student that a confirmation link has been sent to their email address. After confirmation, the student can return to the Login screen.

If email confirmation is not required, the application displays an account-created message.

**Error Handling and Navigation**

Registration errors are displayed on the screen. Existing users can navigate to the Login screen using the Sign In link.

## Form Validation

TutorHub uses reusable validation functions in `src/utils/validation.ts` to check user input before submitting forms. Each validator returns a friendly error message when the input is invalid or `undefined` when it is valid.

### Validation Rules

| Field | Validation Rule |
|---|---|
| Email | Required and must follow a valid email format. |
| Password | Required and must contain at least 6 characters. |
| Confirm Password | Required and must match the password. |
| Full Name | Required and must contain at least 3 characters. |
| Student ID | Required and must contain exactly 10 digits. |
| Topic | Required and must contain at least 5 characters. |
| Optional Text | May be empty; if provided, it must contain at least 2 characters. |

### Reusable Validation Functions

- `isValidEmail()` checks whether an email follows the required format.
- `validateRequired()` checks whether a field is empty.
- `validateEmail()` validates email input.
- `validatePassword()` checks the minimum password length.
- `validateConfirmPassword()` checks whether passwords match.
- `validateFullName()` validates the user's full name.
- `validateStudentId()` checks the 10-digit student ID format.
- `validateTopic()` validates the booking topic.
- `validateOptionalText()` checks optional text fields.
- `hasNoErrors()` checks whether all form validation results are valid.

These reusable validators help maintain consistent input validation and provide clear feedback to users.

## Error Handling

TutorHub uses a reusable Error Boundary component located in `src/components/ErrorBoundary.tsx` to catch unexpected rendering errors and display a friendly error screen instead of leaving the application blank.

### Error Boundary Features

- **Error Detection:** Uses `getDerivedStateFromError()` to detect rendering errors.
- **Error Logging:** Uses `componentDidCatch()` to log the error message and component stack through `console.warn()`.
- **Friendly Error Screen:** Displays a message explaining that TutorHub could not show the screen.
- **Error Details:** Shows the error message to help identify the problem.
- **Try Again:** Provides a button that clears the error state and attempts to render the application again.

The Error Boundary wraps the main application providers in `App.tsx`, helping prevent unexpected rendering errors from displaying a blank screen.

## Profile Image Selection

TutorHub uses Expo Image Picker in `src/utils/imagePicker.ts` to allow students to select or capture a profile photo.

### Image Picker Features

- **Gallery Selection:** `pickPhotoFromLibrary()` requests media library permission and opens the device gallery.
- **Camera Capture:** `takePhotoWithCamera()` requests camera permission and opens the device camera.
- **Square Cropping:** Allows users to crop images into a 1:1 square format.
- **Image Quality:** Uses a quality setting of 0.7.
- **Permission Handling:** Returns a denied status when the required permission is not granted.
- **Cancellation Handling:** Returns a cancelled status when the user closes the picker without selecting an image.
- **Error Handling:** Returns a readable error message if the image cannot be read or the picker encounters an error.

### Photo Pick Result

The image picker returns one of four possible statuses:

| Status | Description |
|---|---|
| `selected` | An image was successfully selected and its URI is returned. |
| `cancelled` | The user cancelled the image selection. |
| `denied` | The required device permission was not granted. |
| `error` | An error occurred while opening or reading the image. |

This approach allows the Profile screen to handle image selection outcomes clearly without treating user cancellation as an error.

## Location-Based Check-In and Distance Calculation

TutorHub uses the Haversine formula in `src/utils/haversine.ts` to calculate the distance in meters between two geographical coordinates. This is used by the on-site check-in feature.

### Distance Calculation Features

- **Haversine Formula:** Calculates the great-circle distance between two latitude and longitude coordinates.
- **Earth Radius:** Uses an Earth radius of 6,371,000 meters.
- **Check-In Radius:** Students must be within 200 meters of the designated location to qualify for check-in.
- **Distance Validation:** `isWithinCheckInRadius()` determines whether the calculated distance is within the allowed radius.
- **Distance Formatting:** `formatDistance()` displays distances in meters or kilometers.

### Main Functions

| Function | Purpose |
|---|---|
| `haversineDistance()` | Calculates the distance between two coordinates. |
| `isWithinCheckInRadius()` | Checks whether the distance is 200 meters or less. |
| `formatDistance()` | Formats the distance into meters or kilometers. |

This feature helps verify that students are physically near the designated tutoring location before completing an on-site check-in.

## Location-Based Check-In Implementation

TutorHub implements location-based check-in in `src/screens/SessionDetailsScreen.tsx` using the Expo Location library and the Haversine distance calculation.

### Check-In Process

1. The student opens the details of a booked tutoring session.
2. The student taps the **Check In** button.
3. The application checks whether the session has valid room coordinates.
4. The application requests foreground location permission.
5. If permission is granted, it retrieves the device's current location using balanced accuracy.
6. The Haversine formula calculates the distance between the student's location and the tutoring room.
7. The application checks whether the student is within the allowed 200-meter radius.
8. If the distance requirement is satisfied, the booking is updated as checked in.

### Location and Permission Handling

- If room coordinates are unavailable, check-in is not allowed.
- If location permission is denied but can be requested again, the application displays a permission message.
- If location access is permanently blocked, the application offers an option to open device settings.
- If the student is outside the allowed radius, the application displays the calculated distance.
- If check-in succeeds, the application displays the room, distance, and check-in time.
- Errors are handled with readable messages.

This feature helps ensure that students complete check-in near their designated tutoring room.

## Reminder Management Hook

TutorHub uses `src/hooks/useReminder.ts` to retrieve and manage locally stored notification IDs associated with student bookings.

### `useReminderId()` Features

- **Retrieve Reminder ID:** Uses `getReminderId()` from `reminderStore.ts` to retrieve the notification ID associated with a booking.
- **Loading State:** Tracks whether the reminder information is still being loaded.
- **Reload Function:** Provides a `reload()` function to trigger another retrieval.
- **Booking Validation:** Returns `null` when no booking ID is provided.
- **Cleanup Handling:** Uses an active flag to prevent state updates after the effect has been cleaned up.

### Returned Values

| Value | Purpose |
|---|---|
| `reminderId` | Stores the notification ID or `null` if none exists. |
| `isLoading` | Indicates whether the reminder ID is being retrieved. |
| `reload` | Reloads the saved reminder information. |

This hook keeps reminder information synchronized with the local reminder storage used by TutorHub.

## Supabase Setup

TutorHub uses Supabase Authentication, database tables, and Storage. To configure a local copy:

1. Create or open the Supabase project used by the application.
2. In the Supabase SQL Editor, run the database setup script included in `supabase/` (if the project contains `schema.sql`).
3. In the project settings/API section, copy the Project URL and the publishable/anon client key.
4. Copy `.env.example` to `.env` in the project root and enter the values required by the example file.
5. Restart Expo after changing environment variables.

**Security:** Never commit `.env`, service-role keys, passwords, or other secrets. Only the example environment file should be included in the repository. Database access must be protected by the project's Supabase Row Level Security policies.

## Running the Application

```bash
npm install
npx expo start
```

Scan the Expo QR code with Expo Go on an Android device, or use an available emulator. Make sure the device and development computer can reach the development server.

## PIT Submission Details — Complete Before Submitting

Fill in only details that have been personally verified. Do not leave example credentials or untested claims in the submitted README.

- **GitHub repository:** https://github.com/caasalanbryan/IT313_Caasalan_VinceBryant_TutorHub
- **Demo account:** Add the instructor-approved demo email and password here, or state that the instructor should register a test account. Do not publish a personal account password.
- **Automated test result:** Replace this line with the actual result of `npm test`.
- **TypeScript check:** Replace this line with the actual result of `npx tsc --noEmit`.
- **Expo/EAS preview build:** [TutorHub Android APK Preview](https://expo.dev/accounts/bryancaasalan/projects/tutorhub/builds/a2d0c76d-54d7-446f-92ec-4bff46155772) — Successfully built and tested on an Android device.


### Debugging and Problem-Solving Record

- **Problem:** While adding the SessionsScreen automated tests, the test cases initially failed because the testing render result was handled incorrectly. TypeScript also reported errors involving the required navigation route parameter and incomplete mocked query results.

- **Investigation:** Reviewed the SessionsScreen component, useSessions hook, session service, TutoringSession type, package.json, and existing screen tests. Ran Jest and TypeScript checks to identify the issues.

- **Solution:** Updated the SessionsScreen test setup to use asynchronous rendering, supplied the required navigation and route props, and corrected the mocked query return types.

- **Verification:** Ran `npm test -- --runInBand`, which passed all 10 test suites and 51 tests. Also ran `npx tsc --noEmit`, which completed without TypeScript errors.


### Final Submission Checklist

- [ ] Confirm all four screenshots load from the `Screenshots/` folder.
- [ ] Include the complete project source and required Supabase schema/setup file.
- [ ] Include `eas.json` if required by the PIT instructions.
- [ ] Include `.env.example`; exclude `.env`, `node_modules`, and secret keys.
- [ ] Run the test and TypeScript commands and record their real results.
- [ ] Add a real demo-account instruction and preview-build link, if available.
- [ ] Review the GitHub repository access and confirm the instructor can open it.
- [ ] Ensure the commit history contains meaningful development commits; empty commits do not demonstrate development work.

## Testing

TutorHub uses Jest and React Native Testing Library for component,
screen, and utility testing.

### Run Tests

```bash
npm test -- --runInBand