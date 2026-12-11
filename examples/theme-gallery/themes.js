export const presets = [
  {
    id: 'finance',
    label: '金融營運',
    english: {
      label: 'Financial operations',
      title: 'Transaction reconciliation',
      direction:
        'Make it easy to reconcile amounts and statuses with compact rows and a dedicated total.',
    },
    title: '交易對帳',
    reference: 'Nubank NuDS',
    url: 'https://designmd.app/brands/nubank-nuds',
    direction: '用緊湊的交易表和獨立金額摘要，讓人快速核對金額與狀態。',
    preview: {
      light: {
        background: '245 20% 99%',
        card: '0 0% 100%',
        muted: '248 18% 96%',
        border: '248 14% 88%',
      },
      dark: {
        background: '248 15% 10%',
        card: '248 15% 12%',
        muted: '248 17% 18%',
        border: '248 12% 28%',
      },
    },
    density: 'compact',
    theme: { name: 'Financial Operations', primary: '#542985', accent: '#633A8E', radius: '0' },
  },
  {
    id: 'commerce',
    label: '電商後台',
    english: {
      label: 'E-commerce',
      title: 'Order management',
      direction:
        'Give search a prominent surface and use generous row spacing to make order statuses easy to scan.',
    },
    title: '訂單管理',
    reference: 'Mercado Livre Andes',
    url: 'https://designmd.app/brands/mercado-livre',
    direction: '把搜尋放在醒目的暖色區，搭配寬鬆的訂單列和清楚的狀態標籤。',
    preview: {
      light: {
        background: '42 34% 97%',
        card: '0 0% 100%',
        muted: '43 53% 93%',
        border: '41 25% 86%',
      },
      dark: {
        background: '37 23% 13%',
        card: '37 16% 17%',
        muted: '37 25% 21%',
        border: '37 19% 31%',
      },
    },
    density: 'relaxed',
    theme: { name: 'Commerce Operations', primary: '#2455A6', accent: '#AC590A', radius: '18px' },
  },
  {
    id: 'crm',
    label: 'B2B CRM',
    english: {
      label: 'B2B CRM',
      title: 'Customer workspace',
      direction:
        'Use blue-gray panels, dividers, and status views to follow up on customer work in one place.',
    },
    title: '客戶工作台',
    reference: 'Salesforce Lightning',
    url: 'https://www.lightningdesignsystem.com/',
    direction: '用藍灰工作區、分隔線和可切換的狀態檢視，方便在同一頁跟進多筆客戶工作。',
    preview: {
      light: {
        background: '213 28% 96%',
        card: '210 40% 99%',
        muted: '213 28% 93%',
        border: '213 20% 86%',
      },
      dark: {
        background: '219 29% 14%',
        card: '219 25% 17%',
        muted: '216 22% 21%',
        border: '215 24% 32%',
      },
    },
    density: 'compact',
    theme: { name: 'CRM Workspace', primary: '#154E98', accent: '#38629A', radius: '6px' },
  },
]

export function designMarkdown(
  { label, reference, url, direction, density, theme, preview },
  language
) {
  const english = language === 'en'
  return [
    '---',
    `name: "${theme.name}"`,
    'colors:',
    `  primary: "${theme.primary}"`,
    `  accent: "${theme.accent}"`,
    `  surface: "hsl(${preview.light.background})"`,
    `  surface-dark: "hsl(${preview.dark.background})"`,
    'rounded:',
    `  md: "${theme.radius}"`,
    '---',
    '',
    `# ${label}`,
    '',
    '## Overview',
    '',
    direction,
    english ? `Design reference: [${reference}](${url}).` : `設計參考為 [${reference}](${url})。`,
    '',
    '## Components',
    '',
    english
      ? '- Use Arkite DataTable, DateRangePicker, Drawer, and FileUpload.'
      : '- 使用 Arkite UI 的 DataTable、DateRangePicker、Drawer 和 FileUpload。',
    english
      ? `- Table density: ${density}.`
      : `- 表格密度使用 ${density === 'compact' ? 'compact' : '預設'}。`,
    english
      ? '- Reserve primary color for main actions. Use subtle semantic fills and explicit labels for order statuses.'
      : '- 主色用於主要操作。訂單狀態用淡色語意底、深色文字及清楚標籤。',
    english
      ? '- Apply surfaces, density, and layout in the page. Theme JSON provides primary, accent, and radius.'
      : '- 在頁面實作預覽的底色、表格密度和排版；主題 JSON 提供主色、強調色與圓角。',
    english
      ? '- Keep horizontal scrolling within the table on narrow screens.'
      : '- 窄版的水平捲動留在表格區域。',
    '',
  ].join('\n')
}
