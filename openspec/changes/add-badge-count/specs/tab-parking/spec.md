## ADDED Requirements

### Requirement: Show the parked count
The toolbar icon SHALL show the number of parked tabs on its badge, in parkd green with white text, and no badge text when nothing is parked. The count SHALL follow every change to the list. An options page SHALL let the user turn the count off and on again; it SHALL be on until turned off, and the choice SHALL be stored locally.

#### Scenario: Tabs are parked
- **GIVEN** 12 parked tabs
- **THEN** the badge reads "12"

#### Scenario: Nothing is parked
- **GIVEN** an empty list
- **THEN** the badge shows no text

#### Scenario: More than 999 tabs
- **GIVEN** 1000 parked tabs
- **THEN** the badge reads "999+"

#### Scenario: After a park
- **GIVEN** 3 parked tabs
- **WHEN** the user parks a window of 2 tabs
- **THEN** the badge reads "5"

#### Scenario: After a restore
- **GIVEN** 5 parked tabs, 2 of them in a group that is not kept
- **WHEN** the user restores that group
- **THEN** the badge reads "3"

#### Scenario: Browser restart
- **GIVEN** 4 parked tabs
- **WHEN** the browser starts again
- **THEN** the badge reads "4"

#### Scenario: On by default
- **GIVEN** the user never opened the options page
- **AND** 12 parked tabs
- **THEN** the badge reads "12"

#### Scenario: Turn the count off
- **GIVEN** 12 parked tabs
- **WHEN** the user unticks "Show the number of parked tabs on the toolbar icon" in the options page
- **THEN** the badge shows no text
- **AND** it stays empty when the list changes or the browser starts again

#### Scenario: Turn the count back on
- **GIVEN** the count is off and 12 tabs are parked
- **WHEN** the user ticks the option again
- **THEN** the badge reads "12"
