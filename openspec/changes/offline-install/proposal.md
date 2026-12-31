# Proposal

## Why
People train where the connection is poor and start from the phone's home screen. An installed application also keeps its data more reliably on an iPhone.

## What Changes
- The application can be installed on phones and computers, with its own icon and window.
- After the first visit everything works without a connection.
- New versions are offered at a good moment, never during a session.
- Instructions for installing, including moving an existing history on an iPhone.

## Capabilities

### New Capabilities
- `offline-install`: installing the application, using it offline and updating it.

### Modified Capabilities
None.

## Non-goals
- **App Store and Google Play:** installing from the browser is enough.
- **Notifications and reminders:** they need a server.
- **Background work, such as sounds with a locked phone:** web applications cannot do it reliably.
- **Automatic backup:** export stays in the person's hands.

## Assumptions
- On an iPhone, an application added to the Home Screen keeps its data apart from Safari, so a history collected in Safari must be moved with a backup file.

## Open questions
None blocking.

## Impact
New folder `src/offline/`, icons and a manifest, a service worker created by the build. New development dependency `vite-plugin-pwa`.
