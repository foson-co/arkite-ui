# Design and integration

Based on proposal revision 1.

## Date range field

MUI X provides a single range field paired with a calendar. Adobe React Aria uses two editable date groups within one visual control. Ant Design requires both endpoints by default and exposes an option for open-ended intervals. [MUI X Date Range Picker](https://mui.com/x/react-date-pickers/date-range-picker/) · [React Aria DateRangePicker](https://react-aria.adobe.com/DateRangePicker) · [Ant Design RangePicker](https://ant.design/components/date-picker/#rangepicker)

Arkite UI uses one native text input for typing and pasting the whole range. A calendar button opens the shared range calendar. The calendar commits a complete selection after the second day, matching the desktop close-on-select pattern. Dates are displayed in the existing `format` and returned as local calendar dates using the existing `DateRangeValue` contract. The new mode reuses `value`, `defaultValue`, `minDate`, `maxDate`, and the open-state props. [MUI X Picker lifecycle](https://mui.com/x/react-date-pickers/lifecycle/)

```tsx
<DateRangePicker
  variant="single-input"
  aria-label="查詢日期"
  value={dates}
  onChange={setDates}
  size="sm"
  calendarMonths={1}
  allowOpenEnded
/>
```

The example fits a compact filter bar. Omit `allowOpenEnded` where both endpoints are required. A trailing range separator marks start-only entry. A leading separator marks end-only entry. The product can continue formatting query parameters in its API layer.

## File selection

The compact field places one Browse or Replace button next to the filename. Selection is announced and can be removed. In multiple-file mode the row shows the count and the existing file list supplies per-file removal. Product code controls the shown files and determines whether to upload immediately or wait for confirmation.

```tsx
<FileUpload
  variant="field"
  aria-label="匯入試算表"
  aria-describedby="report-import-formats"
  accept=".csv,.xlsx,.xls"
  value={files}
  disabled={isUploading}
  onFilesSelected={(batch) => handleImportSelection(batch)}
  onChange={setFiles}
/>
<p id="report-import-formats">支援 CSV、XLSX、XLS。</p>
```

For the attachment drawer, use the default dropzone with `multiple` and `onFilesSelected(files, source)`. Validate using the existing upload policy, pass the accepted files as `value`, and use the existing drawer footer to start or cancel upload. An upload progress recipe should compose the file list with `Progress`, `Alert`, retry actions and a status announcement. This keeps retry and success semantics under product control.

## Implementation and verification

- AC-01–03 change DateRangePicker and its locale messages, add cases for typed ranges, invalid dates, bounds, optional endpoints, and calendar selection, and add a reporting-period story.
- AC-04–05 change FileUpload and its locale messages, add coverage for announced selection and disabled removal, and add a spreadsheet import story.
- Regenerate the API snapshot and generated package documentation. Validate the existing date picker and file upload suites, format, types, and the package build.
- Roll back either opt-in mode at the usage point by choosing the previous mode. The change has no data migration.
