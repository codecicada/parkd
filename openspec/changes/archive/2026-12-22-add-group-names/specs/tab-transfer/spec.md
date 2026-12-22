## MODIFIED Requirements

### Requirement: Text format
Each tab SHALL be one line, `URL | title`. A blank line SHALL separate groups. A named group SHALL start with a `# name` line.

#### Scenario: Two groups
- **GIVEN** the text `https://a.test/ | A`, `https://b.test/ | B`, a blank line, `https://c.test/ | C`
- **WHEN** it is imported
- **THEN** two groups are stored: one with A and B, one with C

#### Scenario: Named group
- **GIVEN** the text `# Trip`, `https://a.test/ | A`
- **WHEN** it is imported
- **THEN** one group named `Trip` is stored, with A

### Requirement: Export all parked tabs
The page SHALL show every parked tab in the text format, groups newest first and tabs in saved order, and SHALL offer to copy that text.

#### Scenario: Export
- **GIVEN** a group saved yesterday with tab A and a group saved today with tabs B and C
- **WHEN** the import/export page is opened
- **THEN** the export text is `B` and `C` lines, a blank line, then the `A` line

#### Scenario: Named group export
- **GIVEN** a group named `Trip` with tab A
- **WHEN** the import/export page is opened
- **THEN** the export text is the line `# Trip`, then the `A` line

#### Scenario: Title with a line break
- **GIVEN** a parked tab whose title contains a line break
- **WHEN** it is exported
- **THEN** the line break becomes a space and the tab stays on one line

#### Scenario: Copy
- **WHEN** the user clicks Copy
- **THEN** the export text is on the clipboard

#### Scenario: Nothing parked
- **GIVEN** no parked tabs
- **WHEN** the page is opened
- **THEN** the export text is empty and the page says nothing is parked

### Requirement: Lenient line parsing
Import SHALL split each line on its first ` | `, trim whitespace, accept `\n` and `\r\n` endings, and use the URL as title when none is given. A line starting with `#` SHALL name the group that follows it, cleaned as a renamed group's name is; inside a block it SHALL end that block. A name line with no tab before the next name line, blank line or end SHALL count as skipped.

#### Scenario: URL without title
- **WHEN** the line `https://a.test/` is imported
- **THEN** a tab with URL and title `https://a.test/` is stored

#### Scenario: Title containing the separator
- **WHEN** the line `https://a.test/ | A | B` is imported
- **THEN** the title is `A | B`

#### Scenario: Several blank lines
- **WHEN** two blocks separated by three blank lines are imported
- **THEN** two groups are stored and no empty group

#### Scenario: Name line inside a block
- **WHEN** the lines `https://a.test/ | A`, `# Work`, `https://b.test/ | B` are imported
- **THEN** two groups are stored: one with no name holding A, one named `Work` holding B

#### Scenario: Name line with no tabs
- **WHEN** the lines `# Trip`, a blank line, `https://a.test/ | A` are imported
- **THEN** one group with no name holding A is stored, and one line is reported skipped
