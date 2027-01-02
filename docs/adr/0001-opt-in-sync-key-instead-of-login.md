# No login: an opt-in Sync key identifies an Owner

Uninstalling the Home Screen app, or the system reclaiming storage, can delete all user data, so data needs a remote copy. We do not want accounts or login, and the app is hosted as public static files, so no secret can be built into it. We decided that syncing is opt-in: from a Sync screen, the user either creates a Sync key or enters an existing one, and from then on the app is Linked for good (there is no unlink or switch). The Sync key is a UUID v4 from `crypto.randomUUID()`; the user keeps it in a password manager and can show and copy it again from the Sync screen.

## Considered Options

- **A key created automatically on first launch.** Rejected: every reinstall and every Safari tab would create an empty Owner, and forgetting to restore would split the data across two Owners.
- **A sign-up prompt on first launch.** Rejected: it adds a welcome screen to a calm app and shows up in Safari tabs too.
- **A shared secret with no per-user identity.** Rejected: anyone who found the endpoint could read or change the data.

## Consequences

- The Sync server stores data under an opaque Owner ID, and the Sync key is only one kind of credential for an Owner. It keeps just the SHA-256 hash of the key; the key has enough entropy that a slow password hash is not needed. A future login becomes another credential for the same Owner, with no data migration.
- Because a key can never be removed, entering an existing key is checked with the Sync server first and needs a connection. An unknown key is rejected, and only "create" makes a new Owner.
- A Safari tab and the Home Screen app have separate storage on iOS, so the key must be created or entered in the installed app.
