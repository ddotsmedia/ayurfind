# Work packages

Copied from the approved build plan on 29 December 2026. Build order, limits and models are below.

| Package                                        | Needs                          | Model  | Size         |
| ---------------------------------------------- | ------------------------------ | ------ | ------------ |
| [WP01 Repository and version test](WP01.md)    | Go-ahead, D3, D4               | Sonnet | L            |
| [WP02 Automatic checks](WP02.md)               | WP01                           | Haiku  | M            |
| [WP03 Code generators](WP03.md)                | WP02                           | Sonnet | M            |
| [WP04 Cloud setup](WP04.md)                    | WP02, AWS account, domain      | Sonnet | L            |
| [WP05 Releases, rollback and restore](WP05.md) | WP04                           | Sonnet | M            |
| [WP06 Database core, audit and jobs](WP06.md)  | WP03                           | Sonnet | M            |
| [WP07 States, districts and places](WP07.md)   | WP06                           | Haiku  | M            |
| [WP08 Accounts and sign-in](WP08.md)           | WP06                           | Sonnet | M            |
| [WP09 Staff roles and state limits](WP09.md)   | WP07, WP08                     | Sonnet | M            |
| [WP10 Design and language shell](WP10.md)      | WP03, brand                    | Sonnet | M            |
| [WP11 Email messages](WP11.md)                 | WP04, WP06, WP10               | Haiku  | S            |
| [WP12 Professional registration](WP12.md)      | WP07 to WP11                   | Sonnet | L            |
| [WP13 Institution registration](WP13.md)       | WP12                           | Haiku  | L            |
| [WP14 Private evidence files](WP14.md)         | WP04, WP09                     | Sonnet | M            |
| [WP15 Verification and state rules](WP15.md)   | WP12 to WP14                   | Sonnet | L            |
| [WP16 Staff console](WP16.md)                  | WP15                           | Haiku  | L            |
| [WP17 Claims, invitations and import](WP17.md) | WP15                           | Sonnet | M            |
| [WP18 Public profiles and SEO](WP18.md)        | WP15                           | Sonnet | L            |
| [WP19 Search](WP19.md)                         | WP18                           | Sonnet | L            |
| [WP20 Enquiries](WP20.md)                      | WP18                           | Haiku  | M            |
| [WP21 Articles and translations](WP21.md)      | WP16, WP18                     | Haiku  | M            |
| [WP22 Privacy and data requests](WP22.md)      | WP14, WP20                     | Sonnet | M            |
| [WP23 Full-system tests](WP23.md)              | WP05, WP16, WP17, WP19 to WP22 | Haiku  | M            |
| [WP24 Security test and fixes](WP24.md)        | WP23, tester’s report          | Sonnet | M            |
| [WP25 Pilot launch kit](WP25.md)               | WP23, approved rules           | Haiku  | M            |
| [WP26 State rollout kit](WP26.md)              | Pilot results                  | Haiku  | S            |
| [WP27 Central system, parked](WP27.md)         | D8 answered                    | Sonnet | Not budgeted |

Safe pairs to run together: WP03 with WP04, WP07 with WP08, WP13 with WP14, WP16 with WP18, WP19 with WP20.

Run at most two packages at once, and only when they change different folders.

## Start a package

Use this message in a new thread. Replace only the package number.

> Build ayurfind WP07. Read CLAUDE.md and docs/packages/WP07.md, then only the files they name. Check that the packages it needs are merged. Follow its scope, model and token budget. Use generators and existing patterns first. Do not ask questions covered by the package; choose the simplest safe option and record it. Run the package checks, open one pull request and fix failed checks within the repair limit. Do not change production or AyurConnect. Finish with the result, checks passed, tokens used if available and any human step.
