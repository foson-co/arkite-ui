# Build and verification

The implementation uses opt-in modes and leaves the consumer checkout untouched. The date and upload stories are under Storybook’s Form group.

| Criteria | Implementation and evidence                                                                                                                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC-01    | The single text input accepts the configured format. Unit cases cover complete input, leap-day validation, reversed ranges, bounds and incomplete input.                                                                       |
| AC-02    | The shared calendar stages the first date and commits the pair once. Unit cases cover date selection and clearing. Chromium verifies the accessible field name, arrow-key movement, Escape and focus restoration.              |
| AC-03    | The new props control the number of visible months, placeholder, clearing and allowed endpoints. Tests cover custom formatting, the one-month popup and end-only entry. Existing date picker suites cover the two prior modes. |
| AC-04    | The field exposes the selected filename in the picker’s description. Tests cover raw selection, same-file retry, removal and the disabled state.                                                                               |
| AC-05    | Reporting period and spreadsheet import stories demonstrate the public props. The API snapshot and package documentation include the new props.                                                                                |

Local verification used the Node 22 unit suite, targeted React 19 tests, the date and upload Chromium suites, TypeScript, targeted ESLint and the package build, tarball tree-shaking gate and Storybook build. A Storybook browser check verified date entry and popup width at 320px, plus long filename wrapping in the compact upload field. Integration into ChronoArk One, independent review, and package release remain pending.
