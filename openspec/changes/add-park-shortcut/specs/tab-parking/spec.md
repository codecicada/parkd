# Spec Delta

## ADDED Requirements

### Requirement: Park from the keyboard
Pressing parkd's keyboard shortcut SHALL park exactly as clicking the toolbar icon does. The suggested shortcut SHALL be Alt+Shift+Period on every platform, and the user SHALL be able to change it in Chrome's extension shortcut settings.

#### Scenario: Shortcut parks the window
- **GIVEN** a window with three parkable tabs
- **WHEN** the user presses Alt+Shift+Period
- **THEN** a new group holding those three tabs is stored
- **AND** the three tabs are closed and the list page is shown

#### Scenario: Shortcut parks the selection
- **GIVEN** a window with four parkable tabs, two of them selected
- **WHEN** the user presses Alt+Shift+Period
- **THEN** only the two selected tabs are parked

#### Scenario: Suggested key
- **WHEN** parkd is installed and neither Chrome nor another extension holds Alt+Shift+Period
- **THEN** Chrome's extension shortcut settings list Alt+Shift+Period for parkd's action
