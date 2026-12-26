# Later

Ideas and known gaps. The site does not need any of them to be useful today.

## Content

- Study links are whole YouTube courses for each technology, not videos for each topic. Linking a
  single video for each topic needs new, checked links.
- There is no Arabic React course yet. The React stations list only English courses.
- Every question stores the MDN or react.dev pages it was checked against, but the page does not
  show them yet.
- A mock interview with a topic and a level chosen may find fewer questions than asked for. It
  starts with the ones that exist, and the setup page says how many are available.
- `throttle` and `deepClone` leave out what an interviewer may ask next: the trailing call, and Map,
  Set and class instances. The tasks say so. They could become challenges of their own.

## Product

- Accounts, so progress follows a learner to another device. The saved document is ready for it: a
  sync can use the same rule as import, where the newer `updatedAt` wins for each record.
- A reminder when reviews are due. It needs accounts first.
- Search keeps its filters in the address, but going back and forward does not update the search box.
- Notes are plain text only. Formatting, or a code block inside a note, could come later.

## Technical

- Learner code runs isolated (see `runner/sandbox.ts`), but in the same worker as the tests, so it
  could fake its own results. That only cheats the learner. If results ever count for something,
  such as a certificate or a leaderboard, check the answers on a server.
- The privacy page says there is no analytics. If that changes, change the page first.
- The link preview images (`public/link-preview-*.png`) and the README screenshots are plain image
  files. When the home page changes, they have to be made again.
