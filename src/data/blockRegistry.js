// Extensible Block Registry: add any new CV section type here!
// Renderer kinds:
// - 'paragraph' : single multi-line rich/plain text block (e.g. Objective, Additional Info, References)
// - 'timeline'  : period + title + subtitle + multiline description/bullets (e.g. Education, Experience, Activities)
// - 'projects'  : period + title + link + role + techStack + multiline bullets (Projects)
// - 'datedList' : date + single-line description rows (Certifications, Honors & Awards)
// - 'keyValue'  : category + value rows (Skills, Languages)

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export const BLOCK_CATALOG = [
  {
    type: 'objective',
    kind: 'paragraph',
    labelVi: 'Mục tiêu nghề nghiệp',
    titleEn: 'OBJECTIVE',
    titleVi: 'MỤC TIÊU NGHỀ NGHIỆP',
    defaultZone: 'main',
    createData: () => ({
      text: 'Viết 2-3 câu ngắn gọn về mục tiêu nghề nghiệp và giá trị bạn mang lại cho vị trí ứng tuyển.',
    }),
  },
  {
    type: 'education',
    kind: 'timeline',
    labelVi: 'Học vấn',
    titleEn: 'EDUCATION',
    titleVi: 'HỌC VẤN',
    defaultZone: 'main',
    createItem: () => ({
      id: uid('edu'),
      period: 'Sep 2023 - Present',
      title: 'Tên trường Đại học',
      subtitle: '',
      description: 'Major: Software Engineering\nGPA: 3.2/4.0',
      bulletMode: false,
    }),
    createData: () => ({
      items: [
        {
          id: uid('edu'),
          period: 'Sep 2023 - Present',
          title: 'Tên trường Đại học',
          subtitle: '',
          description: 'Major: Software Engineering\nGPA: 3.2/4.0',
          bulletMode: false,
        },
      ],
    }),
  },
  {
    type: 'experience',
    kind: 'timeline',
    labelVi: 'Kinh nghiệm làm việc',
    titleEn: 'WORK EXPERIENCE',
    titleVi: 'KINH NGHIỆM LÀM VIỆC',
    defaultZone: 'main',
    createItem: () => ({
      id: uid('exp'),
      period: '2025 - Present',
      title: 'Tên công ty / Đơn vị',
      subtitle: 'Vị trí công việc',
      description: '• Mô tả công việc chính bạn đảm nhận.\n• Kết quả hoặc đóng góp nổi bật.',
      bulletMode: true,
    }),
    createData: () => ({
      items: [
        {
          id: uid('exp'),
          period: '2025 - Present',
          title: 'Tên công ty / Đơn vị',
          subtitle: 'Software Engineer Intern',
          description: '• Mô tả công việc chính bạn đảm nhận.\n• Kết quả hoặc đóng góp nổi bật.',
          bulletMode: true,
        },
      ],
    }),
  },
  {
    type: 'projects',
    kind: 'projects',
    labelVi: 'Dự án',
    titleEn: 'PROJECTS',
    titleVi: 'DỰ ÁN',
    defaultZone: 'main',
    createItem: () => ({
      id: uid('proj'),
      period: '2025 - Present',
      title: 'Tên dự án mới',
      link: '',
      role: 'Web Developer',
      techStack: 'ReactJS, Node.js, MongoDB',
      description: '• Mô tả tính năng nổi bật bạn xây dựng.\n• Kết quả hoặc tối ưu kỹ thuật đạt được.',
    }),
    createData: () => ({
      items: [
        {
          id: uid('proj'),
          period: '2025 - Present',
          title: 'Tên dự án mới',
          link: '',
          role: 'Web Developer',
          techStack: 'ReactJS, Node.js, MongoDB',
          description: '• Mô tả tính năng nổi bật bạn xây dựng.',
        },
      ],
    }),
  },
  {
    type: 'certifications',
    kind: 'datedList',
    labelVi: 'Chứng chỉ',
    titleEn: 'CERTIFICATIONS',
    titleVi: 'CHỨNG CHỈ',
    defaultZone: 'sidebar',
    createItem: () => ({
      id: uid('cert'),
      date: '2026',
      text: 'Tên chứng chỉ – Đơn vị cấp',
    }),
    createData: () => ({
      items: [{ id: uid('cert'), date: '2026', text: 'Tên chứng chỉ – Đơn vị cấp' }],
    }),
  },
  {
    type: 'awards',
    kind: 'datedList',
    labelVi: 'Giải thưởng & Thành tích',
    titleEn: 'HONORS & AWARDS',
    titleVi: 'GIẢI THƯỞNG & THÀNH TÍCH',
    defaultZone: 'sidebar',
    createItem: () => ({
      id: uid('award'),
      date: '2025',
      text: 'Tên giải thưởng hoặc danh hiệu đạt được',
    }),
    createData: () => ({
      items: [{ id: uid('award'), date: '2025', text: 'Tên giải thưởng hoặc danh hiệu đạt được' }],
    }),
  },
  {
    type: 'skills',
    kind: 'keyValue',
    labelVi: 'Kỹ năng',
    titleEn: 'SKILLS',
    titleVi: 'KỸ NĂNG',
    defaultZone: 'sidebar',
    createItem: () => ({
      id: uid('skill'),
      label: 'Nhóm kỹ năng',
      value: 'Công nghệ 1, Công nghệ 2',
    }),
    createData: () => ({
      items: [
        { id: uid('skill'), label: 'Languages', value: 'JavaScript, HTML/CSS' },
        { id: uid('skill'), label: 'Frameworks', value: 'ReactJS, Node.js' },
      ],
    }),
  },
  {
    type: 'activities',
    kind: 'timeline',
    labelVi: 'Hoạt động',
    titleEn: 'ACTIVITIES',
    titleVi: 'HOẠT ĐỘNG',
    defaultZone: 'main',
    createItem: () => ({
      id: uid('act'),
      period: '2024 - 2025',
      title: 'Tên CLB / Hội thảo công nghệ',
      subtitle: 'Thành viên / Người tham dự',
      description: '• Mô tả ngắn gọn hoạt động bạn tham gia.',
      bulletMode: true,
    }),
    createData: () => ({
      items: [
        {
          id: uid('act'),
          period: '2024 - 2025',
          title: 'University Tech Club & Workshops',
          subtitle: 'Technical Member',
          description: '• Participated in technical workshops and team coding events.',
          bulletMode: true,
        },
      ],
    }),
  },
  {
    type: 'languages',
    kind: 'keyValue',
    labelVi: 'Ngoại ngữ',
    titleEn: 'LANGUAGES',
    titleVi: 'NGOẠI NGỮ',
    defaultZone: 'sidebar',
    createItem: () => ({
      id: uid('lang'),
      label: 'English',
      value: 'TOEIC 565 – Reading technical docs & basic communication',
    }),
    createData: () => ({
      items: [
        {
          id: uid('lang'),
          label: 'English',
          value: 'TOEIC 565 – Reading technical docs & basic communication',
        },
      ],
    }),
  },
  {
    type: 'additional',
    kind: 'paragraph',
    labelVi: 'Thông tin thêm',
    titleEn: 'ADDITIONAL INFORMATION',
    titleVi: 'THÔNG TIN THÊM',
    defaultZone: 'main',
    createData: () => ({
      text: 'Thêm bất kỳ thông tin bổ sung nào bạn muốn nhà tuyển dụng biết (link sản phẩm, thời gian có thể nhận việc...).',
    }),
  },
  {
    type: 'references',
    kind: 'paragraph',
    labelVi: 'Người tham chiếu',
    titleEn: 'REFERENCES',
    titleVi: 'NGƯỜI THAM CHIẾU',
    defaultZone: 'sidebar',
    createData: () => ({
      text: 'Họ tên – Chức vụ – Công ty/Trường\nEmail / SĐT liên hệ',
    }),
  },
  {
    type: 'custom',
    kind: 'paragraph',
    labelVi: 'Mục tự tạo (Tùy chỉnh)',
    titleEn: 'CUSTOM SECTION',
    titleVi: 'MỤC TÙY CHỈNH',
    allowMultiple: true,
    defaultZone: 'main',
    createData: () => ({
      text: 'Nhấn trực tiếp vào đây để viết nội dung tùy chỉnh của bạn...',
    }),
  },
]

export function getCatalogEntry(type) {
  return BLOCK_CATALOG.find((b) => b.type === type) || BLOCK_CATALOG[BLOCK_CATALOG.length - 1]
}

export function createBlockInstance(type, lang = 'en', zoneOverride = null) {
  const def = getCatalogEntry(type)
  return {
    id: uid(type),
    type: def.type,
    kind: def.kind,
    title: lang === 'vi' ? def.titleVi : def.titleEn,
    zone: zoneOverride || def.defaultZone || 'main',
    data: def.createData(),
  }
}
