# Daily Quote

A calm daily ritual for one person: one quote per local day, marked as read, with the ones that resonate kept as favorites. The data lives on the device and, optionally, is synced to a remote copy.

## Language

### Quotes and the day

**Quote**:
A bundled, read-only saying with a permanent ID, an author and a year.
_Avoid_: Entry, item

**Day**:
A local calendar date in the device's time zone, written `YYYY-MM-DD`.
_Avoid_: UTC date, timestamp

**Daily pick**:
The quote chosen for a given day. Once stored, it is the quote for that day.
_Avoid_: Quote of the day record, selection

**Acknowledgement**:
The record that a quote was marked as read on a given day. It is permanent.
_Avoid_: Ack, read, read mark

**Favorite**:
A quote the user chose to keep. A quote can only be favorited after it has been marked as read today.
_Avoid_: Bookmark, like, saved quote

### Sync

**Owner**:
The remote identity that synced data belongs to. It is reached through a credential, never named by the user.
_Avoid_: User, account, profile

**Sync key**:
The secret credential that gives access to an Owner. It is created once and kept by the user outside the app.
_Avoid_: Token, password, API key

**Linked**:
The state of an app that holds a Sync key. An app stays linked for good.
_Avoid_: Logged in, signed in, connected

**Unlinked**:
The state of an app without a Sync key. Its activity stays local and, when it links, can only add to the Owner.
_Avoid_: Anonymous, logged out, guest

**Sync server**:
The remote service that stores each Owner's data.
_Avoid_: Backend, worker, API

**Change**:
One explicit user action, such as a pick, an acknowledgement, a favorite or an unfavorite, waiting to be sent or already applied.
_Avoid_: Event, operation, diff

**Outbox**:
The changes a Linked app has made but the Sync server has not yet confirmed.
_Avoid_: Queue, pending list

**Cursor**:
The point in an Owner's history up to which an app has received changes.
_Avoid_: Version, offset, checkpoint

**Tombstone**:
The remote record that a favorite was removed, kept so that other linked apps learn about the removal.
_Avoid_: Deleted flag, soft delete
