# Sync sends an outbox of user actions, never a comparison of states

If sync compared the local and remote states, an IndexedDB wiped by the system would look the same as a user who removed everything, and the empty state would delete the remote data. We decided that a Linked app records each explicit user action as a Change in an Outbox, in the same transaction as the local write, and sends only those Changes to the Sync server. The app always starts the sync; the server never reaches the device.

A wipe also deletes the Outbox and the Sync key, so a wiped app is Unlinked and cannot send anything. Only explicit actions recorded while Linked can remove Owner data.

## Considered Options

- **Send the whole state and let the server compare.** Rejected: an empty or partial state reads as deletions unless guard rules are added, and those rules fail at the edges.

## Consequences

- **Linking:** an Unlinked app records no Changes. When it links, its current picks, acknowledgements and favorites are copied into the Outbox as additions only, so activity from before linking (including data from before sync existed) can add to the Owner but never remove.
- **Safe retries:** each Change has a unique ID, and the server ignores one it has already applied. The app sends its Cursor and receives the Changes it has not seen yet, with a new Cursor.
- **Acknowledgements** merge as a union: at most one per quote per day.
- **Daily picks:** the server keeps the first pick for each day and its pick always wins. Today's quote can therefore change once, when the app links, or when another Linked app picked first for that day.
- **Favorites:** per quote, the latest action wins, ordered by when it happened on the device. A removal is kept as a Tombstone so other Linked apps learn about it. Device clock errors are accepted as a risk.
- **Triggers:** iOS does not run Home Screen web apps in the background, so the app syncs on launch, when it becomes visible, shortly after each action and when the connection returns. One sync runs at a time, failures are silent and retried by the next trigger, and the UI never waits for the network.
