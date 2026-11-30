import { useState } from 'react'
import { ClipboardCheck, ChevronDown, ChevronUp, TrendingUp, TrendingDown, Minus, Printer, Info } from 'lucide-react'
import clsx from 'clsx'
import type { Language } from '@/types'

interface SelfAssessmentProps { lang: Language }

type RatingKey = 'outstanding' | 'veryGood' | 'good' | 'acceptable' | 'weak' | 'veryWeak'

interface Rating {
  key: RatingKey
  ar: string
  en: string
  color: string
  bg: string
  border: string
  score: number
}

const RATINGS: Rating[] = [
  { key: 'outstanding', ar: 'متميز',    en: 'Outstanding', color: 'text-emerald-700', bg: 'bg-emerald-50 dark:bg-emerald-900/20',  border: 'border-emerald-500', score: 6 },
  { key: 'veryGood',   ar: 'جيد جدا',  en: 'Very Good',   color: 'text-blue-700',    bg: 'bg-blue-50 dark:bg-blue-900/20',        border: 'border-blue-500',    score: 5 },
  { key: 'good',       ar: 'جيد',       en: 'Good',        color: 'text-sky-700',     bg: 'bg-sky-50 dark:bg-sky-900/20',          border: 'border-sky-400',     score: 4 },
  { key: 'acceptable', ar: 'مقبول',     en: 'Acceptable',  color: 'text-amber-700',   bg: 'bg-amber-50 dark:bg-amber-900/20',      border: 'border-amber-400',   score: 3 },
  { key: 'weak',       ar: 'ضعيف',      en: 'Weak',        color: 'text-orange-700',  bg: 'bg-orange-50 dark:bg-orange-900/20',    border: 'border-orange-400',  score: 2 },
  { key: 'veryWeak',  ar: 'ضعيف جدا', en: 'Very Weak',   color: 'text-red-700',     bg: 'bg-red-50 dark:bg-red-900/20',          border: 'border-red-500',     score: 1 },
]

function getRatingByKey(key: RatingKey): Rating {
  return RATINGS.find(r => r.key === key)!
}

// Quantitative rating based on % of students at/above target (≥75)
function quantRating(pct: number): RatingKey {
  if (pct >= 85) return 'outstanding'
  if (pct >= 70) return 'veryGood'
  if (pct >= 55) return 'good'
  if (pct >= 40) return 'acceptable'
  if (pct >= 25) return 'weak'
  return 'veryWeak'
}

// ── Data from DB (2025-2026, main school) ──────────────────────────────────
const DATA = {
  year: '2025-2026',
  totalStudents: 321,
  avgScore: 77.26,
  pct75Plus: 57.3,
  pct85Plus: 27.1,
  pct95Plus: 6.2,
  subjects: [
    { code: 'arabic',  ar: 'اللغة العربية', avg: 79.44, pct75: 67.9, pct85: 34.0, passRate: 98.8 },
    { code: 'english', ar: 'اللغة الإنجليزية', avg: 73.72, pct75: 45.5, pct85: 23.7, passRate: 96.0 },
    { code: 'math',    ar: 'الرياضيات',    avg: 73.85, pct75: 49.8, pct85: 29.6, passRate: 92.8 },
    { code: 'science', ar: 'العلوم',       avg: 63.49, pct75: 16.4, pct85: 9.8,  passRate: 90.2 },
  ],
  grades: [
    { grade: 10, avg24: 72.28, avg25: 74.99, pct75: 54.2 },
    { grade: 11, avg24: 76.08, avg25: 76.84, pct75: 57.5 },
    { grade: 12, avg24: 80.65, avg25: 79.02, pct75: 62.1 },
  ],
  groups: [
    { label: 'المواطنون', n: 196, avg: 73.74, pct75: 46.9 },
    { label: 'الوافدون',  n: 112, avg: 83.98, pct75: 76.8 },
  ],
  trend3yr: { y2324: 77.42, y2425: 76.12, y2526: 77.26 },
}

// ── Criterion definitions ──────────────────────────────────────────────────
interface Criterion {
  id: string
  titleAr: string
  titleEn: string
  type: 'quantitative' | 'qualitative'
  autoRating?: RatingKey
  evidence: string[]
  descriptors: { key: RatingKey; text: string }[]
}

const CRITERIA: Criterion[] = [
  {
    id: '1.1',
    titleAr: 'مستويات تحصيل الطلبة',
    titleEn: 'Student Attainment Levels',
    type: 'quantitative',
    autoRating: quantRating(DATA.pct75Plus),
    evidence: [
      `${DATA.pct75Plus}% من الطلبة حققوا درجة ≥75 (جيد أو أعلى)`,
      `${DATA.pct85Plus}% حققوا درجة ≥85 (جيد جدا أو أعلى)`,
      `${DATA.pct95Plus}% حققوا درجة ≥95 (متميز)`,
      `متوسط الدرجة الكلي: ${DATA.avgScore}`,
      `اللغة العربية الأعلى أداءً (متوسط ${DATA.subjects[0].avg})`,
      `العلوم تحتاج دعماً (متوسط ${DATA.subjects[3].avg})`,
    ],
    descriptors: [
      { key: 'outstanding', text: 'تُشير معلومات التقييمات الداخلية والخارجية إلى أن معظم الطلبة يحققون تقدماً دراسياً أفضل من التوقعات المنتظرة قياساً إلى معايير المنهاج التعليمي المطبق والمستويات التي بدؤوا منها.' },
      { key: 'veryGood',   text: 'تُشير معلومات التقييمات الداخلية والخارجية إلى أن غالبية كبيرة من الطلبة يحققون تقدماً دراسياً أفضل من التوقعات المنتظرة.' },
      { key: 'good',       text: 'تُشير معلومات التقييمات إلى أن غالبية الطلبة يحققون تقدماً دراسياً أفضل من التوقعات المنتظرة.' },
      { key: 'acceptable', text: 'تُشير معلومات التقييم إلى أن معظم الطلبة يحققون التقدم الدراسي المتوقع منهم ضمن المستويات المتوقعة.' },
      { key: 'weak',       text: 'تُشير معلومات التقييم إلى أن أقل من ثلاثة أرباع الطلبة يحققون التقدم الدراسي المتوقع.' },
      { key: 'veryWeak',  text: 'تُشير معلومات التقييم إلى أن عدداً قليلاً فقط من الطلبة يحققون التقدم الدراسي المتوقع.' },
    ],
  },
  {
    id: '1.2.3',
    titleAr: 'مستويات التقدم الدراسي لدى المجموعات المختلفة',
    titleEn: 'Progress across Student Groups',
    type: 'quantitative',
    autoRating: quantRating(DATA.groups[0].pct75),
    evidence: [
      `المواطنون (${DATA.groups[0].n} طالب): متوسط ${DATA.groups[0].avg}، ${DATA.groups[0].pct75}% ≥75`,
      `الوافدون (${DATA.groups[1].n} طالب): متوسط ${DATA.groups[1].avg}، ${DATA.groups[1].pct75}% ≥75`,
      `فجوة أداء بين المجموعتين: ${(DATA.groups[1].avg - DATA.groups[0].avg).toFixed(1)} درجة`,
      `الصف 12 الأعلى أداءً (متوسط ${DATA.grades[2].avg25})`,
      `الصف 10 يحتاج دعماً (متوسط ${DATA.grades[0].avg25})`,
    ],
    descriptors: [
      { key: 'outstanding', text: 'يحقق الطلبة في كافة المجموعات تقدماً دراسياً ممتازاً، وتكاد تنعدم الفجوات بين المجموعات المختلفة.' },
      { key: 'veryGood',   text: 'يحقق معظم الطلبة في المجموعات المختلفة تقدماً دراسياً فوق المتوقع، مع وجود فجوات طفيفة.' },
      { key: 'good',       text: 'يحقق الطلبة في غالبية المجموعات تقدماً دراسياً أفضل من المتوقع.' },
      { key: 'acceptable', text: 'يحقق الطلبة في كافة المجموعات التقدم الدراسي المتوقع، وقد توجد بعض الفروقات بين المجموعات.' },
      { key: 'weak',       text: 'توجد فجوات ملموسة في الأداء بين مجموعات الطلبة المختلفة.' },
      { key: 'veryWeak',  text: 'توجد مجموعة بارزة واحدة أو أكثر من مجموعات الطلبة لم تحقق التقدم الدراسي المتوقع.' },
    ],
  },
  {
    id: '1.2.1',
    titleAr: 'التقدم الدراسي لدى ذوي الاحتياجات التعليمية الخاصة',
    titleEn: 'Progress of Students with Special Educational Needs',
    type: 'qualitative',
    evidence: [
      'بيانات خاصة بهذه الفئة غير متاحة في النظام الحالي',
      'يُوصى برصد تقدم هذه الفئة وإدراجها في دورة التقييم القادمة',
    ],
    descriptors: [
      { key: 'outstanding', text: 'يُحرز الطلبة ذوو الاحتياجات التعليمية الخاصة تقدماً استثنائياً مقارنةً بمستوياتهم عند الالتحاق.' },
      { key: 'veryGood',   text: 'يُحرز معظم الطلبة ذوو الاحتياجات تقدماً ملحوظاً يفوق التوقعات.' },
      { key: 'good',       text: 'يُحرز الطلبة ذوو الاحتياجات تقدماً جيداً فوق المستوى المتوقع.' },
      { key: 'acceptable', text: 'يُحرز الطلبة ذوو الاحتياجات تقدماً مقبولاً يلبي الحد الأدنى من التوقعات.' },
      { key: 'weak',       text: 'يُحرز بعض الطلبة ذوي الاحتياجات تقدماً دون المستوى المتوقع.' },
      { key: 'veryWeak',  text: 'لا يُحرز معظم الطلبة ذوي الاحتياجات التقدمَ المطلوب.' },
    ],
  },
  {
    id: '1.2.2',
    titleAr: 'مستويات تقدم الطلبة في الحصص الدراسية',
    titleEn: 'Student Progress in Lessons',
    type: 'qualitative',
    evidence: [
      'تعتمد على الملاحظة المباشرة للحصص وبيانات التقييم التكويني',
      'ارتفاع متوسط درجة اللغة العربية يعكس تقدماً ملموساً في الفصل',
      'تراجع العلوم يستدعي مراجعة استراتيجيات التدريس',
    ],
    descriptors: [
      { key: 'outstanding', text: 'يُظهر الطلبة تقدماً استثنائياً خلال الحصص في اكتساب المعرفة والمهارات.' },
      { key: 'veryGood',   text: 'يُظهر معظم الطلبة تقدماً واضحاً وفعّالاً خلال الحصص.' },
      { key: 'good',       text: 'يُظهر الطلبة تقدماً جيداً خلال الحصص في معظم الأحيان.' },
      { key: 'acceptable', text: 'يُظهر الطلبة تقدماً مقبولاً وإن تفاوت من حصة لأخرى.' },
      { key: 'weak',       text: 'يقتصر التقدم الملموس في الحصص على أقلية من الطلبة.' },
      { key: 'veryWeak',  text: 'نادراً ما يُظهر الطلبة تقدماً واضحاً خلال الحصص.' },
    ],
  },
  {
    id: '1.3.1',
    titleAr: 'مشاركة الطلبة وتوليهم مسؤولية تعلمهم',
    titleEn: 'Student Engagement and Ownership of Learning',
    type: 'qualitative',
    evidence: [
      'ارتفاع معدلات الإنجاز الدراسي يدل على التزام الطلبة بالتعلم',
      'بيانات المشاركة الصفية تعتمد على التقييم النوعي من المعلمين',
    ],
    descriptors: [
      { key: 'outstanding', text: 'الطلبة متحمسون للتعلم ويتولون مسؤوليته بشكل دائم، ويمتلكون قدرة على تقييم نقاط قوتهم وضعفهم بدقة، وينفذون الإجراءات اللازمة لتحقيق مزيد من التحسن.' },
      { key: 'veryGood',   text: 'الطلبة مقبلون على التعلم ويتولون مسؤوليته، ويعلمون نقاط القوة والضعف لديهم، ويعملون على نحو هادف لتحقيق مزيد من التحسن.' },
      { key: 'good',       text: 'يستمتع الطلبة بالتعلم ويتولون المسؤوليات في عملية تعلمهم على نحو متزايد، ويعلمون نقاط قوتهم وضعفهم ويتخذون خطوات لتحسين أدائهم.' },
      { key: 'acceptable', text: 'يتمتع الطلبة بمواقف إيجابية تجاه تعلمهم، ويستطيعون العمل لفترات قصيرة دون تدخل المعلم، وعلى الرغم من أن الطلبة قد لا يتسمون بالمشاركة الفاعلة في تعلمهم، إلا أنهم يعرفون ما تعلموه وكيفية تحسين عملهم بشكل عام.' },
      { key: 'weak',       text: 'تتشتت انتباه الطلبة بسهولة، ولا يستطيعون العمل إلا بتوجيهات من معلميهم.' },
      { key: 'veryWeak',  text: 'نادراً ما يفكر الطلبة في عملية تعلمهم، ولذلك ليسوا متأكدين من معرفة كيفية تحسين عملهم.' },
    ],
  },
  {
    id: '1.3.2',
    titleAr: 'التفاعل والتعاون بين الطلبة أثناء تعلمهم',
    titleEn: 'Student Collaboration and Communication Skills',
    type: 'qualitative',
    evidence: [
      'تُقيَّم هذه المهارة من خلال الملاحظة المباشرة للأنشطة الجماعية',
      'تُشير البيانات إلى مستويات جيدة من الأداء الجماعي في معظم الصفوف',
    ],
    descriptors: [
      { key: 'outstanding', text: 'يتعاون الطلبة بفعالية عالية، ويتواصلون بمهارة ووضوح مع أقرانهم ومعلميهم.' },
      { key: 'veryGood',   text: 'يتعاون معظم الطلبة بشكل فعّال ويظهرون مهارات تواصل واضحة.' },
      { key: 'good',       text: 'يتعاون الطلبة بشكل جيد في الغالب، وتظهر مهارات تواصل مناسبة.' },
      { key: 'acceptable', text: 'يستطيع الطلبة التعاون مع بعضهم بشكل مقبول مع توجيه المعلم.' },
      { key: 'weak',       text: 'يجد الطلبة صعوبة في التعاون الفعّال ومهارات التواصل محدودة.' },
      { key: 'veryWeak',  text: 'نادراً ما يتعاون الطلبة أو يتواصلون بفعالية.' },
    ],
  },
  {
    id: '1.3.3',
    titleAr: 'تطبيق التعلم في سياقات الحياة الواقعية',
    titleEn: 'Application of Learning to Real-life Contexts',
    type: 'qualitative',
    evidence: [
      'يُقيَّم هذا المعيار من خلال جودة المشاريع والأنشطة التطبيقية',
      'ارتباط مناهج الرياضيات والعلوم بالحياة الواقعية يدعم هذا المحور',
    ],
    descriptors: [
      { key: 'outstanding', text: 'ينشئ الطلبة دائماً روابط هادفة بين ما يتعلمونه في المواد الدراسية، ويستخدمون تلك الروابط لتعزيز مستويات فهمهم للعالم.' },
      { key: 'veryGood',   text: 'ينشئ الطلبة بانتظام روابط هادفة بين ما يتعلمونه في المواد الدراسية، ويستفيدون منها على نحو ملائم في فهمهم للعالم.' },
      { key: 'good',       text: 'ينشئ الطلبة روابط واضحة بين ما يتعلمونه في المواد الدراسية، ويستفيدون منها في فهمهم للعالم.' },
      { key: 'acceptable', text: 'ينشئ الطلبة عدداً قليلاً من الروابط بين ما يتعلمونه، ويستفيدون منها على نحو بسيط في فهمهم للعالم.' },
      { key: 'weak',       text: 'يواجه الطلبة صعوبة في إنشاء روابط بين ما يتعلمونه في المواد الدراسية والاستفادة منها في فهم العالم.' },
      { key: 'veryWeak',  text: 'عدد قليل من الطلبة فقط يستطيعون إنشاء روابط بين ما يتعلمونه في المواد الدراسية والاستفادة منها في فهم العالم.' },
    ],
  },
  {
    id: '1.3.4',
    titleAr: 'مهارات الابتكار وأداء المشاريع والتفكير الناقد',
    titleEn: 'Innovation, Project Skills and Critical Thinking',
    type: 'qualitative',
    evidence: [
      'تُقيَّم من خلال ملاحظات الأنشطة البحثية وأداء المشاريع',
      'ارتفاع نسبة المتميزين في اللغة العربية يعكس مهارات تفكير عليا',
    ],
    descriptors: [
      { key: 'outstanding', text: 'يتسم الطلبة بالابتكار والإقدام على أداء المشاريع، وهم متعلمون مستقلون ويستطيعون إيجاد المعلومات التي يبحثون عنها من بين مجموعة متنوعة من المصادر، ويستخدمون التقنية بفعالية اعتماداً على أنفسهم لدعم تعلمهم، وتُعدّ مهارات التفكير الناقد وحل المشكلات جزءاً جوهرياً في تعلم الطلبة.' },
      { key: 'veryGood',   text: 'يتسم الطلبة بالابتكار والإقدام على أداء المشاريع، ويستخدمون بفعالية مهارات الاستعلام والبحث وتقنيات التعلم، وتُعدّ مهارات التفكير الناقد وحل المشكلات سمة رئيسية في تعلم الطلبة.' },
      { key: 'good',       text: 'يتحلى الطلبة بمهارات أداء المشاريع، ويستطيعون إيجاد المعلومات بأنفسهم، ويستخدمون التقنيات لدعم تعلمهم، وتُعدّ مهارات التفكير الناقد وحل المشكلات سمة شائعة في تعلم الطلبة.' },
      { key: 'acceptable', text: 'يستطيع الطلبة إجراء بحث بسيط بتوجيهات من معلميهم، وأساليبهم محدودة في استخدام التقنيات لدعم تعلمهم.' },
      { key: 'weak',       text: 'تُعدّ مهارات الابتكار والبحث والتفكير الناقد محدودة لدى معظم الطلبة.' },
      { key: 'veryWeak',  text: 'نادراً ما يُظهر الطلبة مهارات ابتكار أو بحث أو تفكير ناقد مستقل.' },
    ],
  },
]

function RatingBadge({ ratingKey }: { ratingKey: RatingKey }) {
  const r = getRatingByKey(ratingKey)
  return (
    <span className={clsx('inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border', r.color, r.bg, r.border)}>
      {r.ar}
    </span>
  )
}

function ProgressBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
      <div className={clsx('h-2 rounded-full transition-all', color)} style={{ width: `${Math.min(pct, 100)}%` }} />
    </div>
  )
}

function TrendIcon({ curr, prev }: { curr: number; prev: number }) {
  if (curr > prev + 0.5) return <TrendingUp size={14} className="text-emerald-600" />
  if (curr < prev - 0.5) return <TrendingDown size={14} className="text-red-500" />
  return <Minus size={14} className="text-gray-400" />
}

interface CriterionCardProps {
  criterion: Criterion
  selected: RatingKey | null
  onSelect: (key: RatingKey) => void
  expanded: boolean
  onToggle: () => void
}

function CriterionCard({ criterion, selected, onSelect, expanded, onToggle }: CriterionCardProps) {
  const effectiveRating = criterion.type === 'quantitative' ? criterion.autoRating! : selected
  const r = effectiveRating ? getRatingByKey(effectiveRating) : null

  return (
    <div className={clsx('border rounded-xl overflow-hidden transition-all', r ? r.border : 'border-gray-200 dark:border-gray-700')}>
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-right"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-xs font-mono text-gray-400 shrink-0">{criterion.id}</span>
          <div className="text-right min-w-0">
            <p className="font-semibold text-gray-900 dark:text-white text-sm">{criterion.titleAr}</p>
            {criterion.type === 'quantitative' && (
              <p className="text-[10px] text-gray-500 mt-0.5">تقييم كمي تلقائي</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {effectiveRating && <RatingBadge ratingKey={effectiveRating} />}
          {!effectiveRating && <span className="text-xs text-gray-400">لم يُحدد بعد</span>}
          {expanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </div>
      </button>

      {/* Body */}
      {expanded && (
        <div className="border-t border-gray-100 dark:border-gray-800 p-4 bg-gray-50 dark:bg-gray-950 space-y-4">
          {/* Evidence */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">الأدلة والبيانات</p>
            <ul className="space-y-1">
              {criterion.evidence.map((e, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <span className="text-primary-500 mt-0.5 shrink-0">•</span>
                  {e}
                </li>
              ))}
            </ul>
          </div>

          {/* Descriptors / Rating selection */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
              {criterion.type === 'quantitative' ? 'الوصف المطبق تلقائياً' : 'اختر مستوى الأداء'}
            </p>
            <div className="space-y-2">
              {criterion.descriptors.map(d => {
                const rr = getRatingByKey(d.key)
                const isActive = effectiveRating === d.key
                return (
                  <button
                    key={d.key}
                    disabled={criterion.type === 'quantitative'}
                    onClick={() => onSelect(d.key)}
                    className={clsx(
                      'w-full text-right px-3 py-2.5 rounded-lg border text-sm transition-all',
                      isActive
                        ? clsx('font-medium', rr.bg, rr.border, rr.color)
                        : criterion.type === 'quantitative'
                          ? 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-400 cursor-default'
                          : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 cursor-pointer'
                    )}
                  >
                    <span className={clsx('font-bold ml-2 text-xs', isActive ? rr.color : 'text-gray-400')}>
                      {rr.ar}
                    </span>
                    {d.text}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Overall domain score
function domainScore(ratings: (RatingKey | null)[]): number {
  const valid = ratings.filter(Boolean) as RatingKey[]
  if (!valid.length) return 0
  return valid.reduce((s, k) => s + getRatingByKey(k).score, 0) / valid.length
}

function scoreToRating(score: number): RatingKey {
  if (score >= 5.5) return 'outstanding'
  if (score >= 4.5) return 'veryGood'
  if (score >= 3.5) return 'good'
  if (score >= 2.5) return 'acceptable'
  if (score >= 1.5) return 'weak'
  return 'veryWeak'
}

export default function SelfAssessment({ lang }: SelfAssessmentProps) {
  const ar = lang === 'ar'

  // State for qualitative ratings
  const [ratings, setRatings] = useState<Record<string, RatingKey | null>>({})
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ '1.1': true })

  function toggleExpand(id: string) {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }))
  }

  function setRating(id: string, key: RatingKey) {
    setRatings(prev => ({ ...prev, [id]: key }))
  }

  // Effective ratings
  function getEffective(c: Criterion): RatingKey | null {
    return c.type === 'quantitative' ? (c.autoRating ?? null) : (ratings[c.id] ?? null)
  }

  const allEffective = CRITERIA.map(getEffective)
  const overallScore = domainScore(allEffective)
  const overallRating = overallScore > 0 ? scoreToRating(overallScore) : null
  const overallR = overallRating ? getRatingByKey(overallRating) : null

  const rated = allEffective.filter(Boolean).length
  const pctComplete = Math.round(100 * rated / CRITERIA.length)

  return (
    <div className="max-w-4xl mx-auto space-y-6 print:max-w-none" dir="rtl">

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
            <ClipboardCheck size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              {ar ? 'التقييم الذاتي للمدرسة' : 'School Self-Assessment'}
            </h1>
            <p className="text-sm text-gray-500">
              {ar ? `مدرسة خالد بن الوليد — العام الدراسي ${DATA.year}` : `Khalid bin Al-Walid — ${DATA.year}`}
            </p>
          </div>
        </div>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 text-sm print:hidden"
        >
          <Printer size={15} />
          <span>طباعة</span>
        </button>
      </div>

      {/* Summary card */}
      <div className={clsx(
        'rounded-2xl p-6 border-2',
        overallR ? clsx(overallR.bg, overallR.border) : 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700'
      )}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">التقدير الإجمالي — المحور الأول: التحصيل الدراسي</p>
            {overallR
              ? <p className={clsx('text-3xl font-black', overallR.color)}>{overallR.ar}</p>
              : <p className="text-2xl font-bold text-gray-400">لم يكتمل التقييم</p>
            }
            <p className="text-xs text-gray-500 mt-1">{pctComplete}% من المعايير مكتملة ({rated}/{CRITERIA.length})</p>
          </div>
          <div className="text-left space-y-1 min-w-[180px]">
            <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
              <span>اكتمال التقييم</span>
              <span>{pctComplete}%</span>
            </div>
            <ProgressBar pct={pctComplete} color="bg-primary-500" />
          </div>
        </div>

        {/* Key metrics strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
          {[
            { label: 'عدد الطلبة', value: DATA.totalStudents.toString() },
            { label: 'متوسط الدرجة', value: DATA.avgScore.toString() },
            { label: '% جيد فأعلى (≥75)', value: `${DATA.pct75Plus}%` },
            { label: '% جيد جدا فأعلى (≥85)', value: `${DATA.pct85Plus}%` },
          ].map(m => (
            <div key={m.label} className="bg-white/60 dark:bg-black/20 rounded-xl p-3 text-center">
              <p className="text-lg font-black text-gray-900 dark:text-white">{m.value}</p>
              <p className="text-[10px] text-gray-500 mt-0.5">{m.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Data insights panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Subject performance */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
          <p className="font-semibold text-gray-800 dark:text-white text-sm mb-3">أداء المواد الأساسية</p>
          <div className="space-y-3">
            {DATA.subjects.map(s => (
              <div key={s.code}>
                <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
                  <span>{s.ar}</span>
                  <span className="flex items-center gap-1">
                    <span className="font-bold text-gray-900 dark:text-white">{s.avg}</span>
                    <RatingBadge ratingKey={quantRating(s.pct75)} />
                  </span>
                </div>
                <ProgressBar
                  pct={s.pct75}
                  color={s.pct75 >= 70 ? 'bg-emerald-500' : s.pct75 >= 55 ? 'bg-sky-500' : s.pct75 >= 40 ? 'bg-amber-500' : 'bg-red-500'}
                />
                <p className="text-[10px] text-gray-400 mt-0.5">{s.pct75}% من الطلبة حققوا ≥75</p>
              </div>
            ))}
          </div>
        </div>

        {/* Grade trends */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
          <p className="font-semibold text-gray-800 dark:text-white text-sm mb-3">التقدم الدراسي بالصفوف (2024-25 → 2025-26)</p>
          <div className="space-y-3">
            {DATA.grades.map(g => (
              <div key={g.grade}>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-gray-600 dark:text-gray-400">الصف {g.grade}</span>
                  <span className="flex items-center gap-1.5">
                    <TrendIcon curr={g.avg25} prev={g.avg24} />
                    <span className="text-gray-500">{g.avg24} ← </span>
                    <span className="font-bold text-gray-900 dark:text-white">{g.avg25}</span>
                  </span>
                </div>
                <ProgressBar pct={g.pct75} color="bg-primary-500" />
              </div>
            ))}
          </div>

          {/* Groups gap */}
          <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800">
            <p className="text-xs font-semibold text-gray-500 mb-2">فجوة الأداء بين المجموعات</p>
            {DATA.groups.map(g => (
              <div key={g.label} className="flex justify-between text-xs text-gray-700 dark:text-gray-300 mb-1">
                <span>{g.label}</span>
                <span>متوسط <strong>{g.avg}</strong> ({g.pct75}% ≥75)</span>
              </div>
            ))}
            <div className={clsx('mt-1 flex items-center gap-1 text-xs', 'text-amber-700 dark:text-amber-400')}>
              <Info size={12} />
              <span>فجوة {(DATA.groups[1].avg - DATA.groups[0].avg).toFixed(1)} درجة بين المجموعتين تستدعي المعالجة</span>
            </div>
          </div>
        </div>
      </div>

      {/* Criteria cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-gray-900 dark:text-white">المحور الأول: التحصيل الدراسي</h2>
          <button
            className="text-xs text-primary-600 hover:underline print:hidden"
            onClick={() => {
              const allExpanded = CRITERIA.every(c => expanded[c.id])
              const next = CRITERIA.reduce((acc, c) => ({ ...acc, [c.id]: !allExpanded }), {})
              setExpanded(next)
            }}
          >
            {CRITERIA.every(c => expanded[c.id]) ? 'طي الكل' : 'توسيع الكل'}
          </button>
        </div>

        <div className="space-y-3">
          {CRITERIA.map(c => (
            <CriterionCard
              key={c.id}
              criterion={c}
              selected={ratings[c.id] ?? null}
              onSelect={key => setRating(c.id, key)}
              expanded={!!expanded[c.id]}
              onToggle={() => toggleExpand(c.id)}
            />
          ))}
        </div>
      </div>

      {/* Summary table */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
          <h3 className="font-bold text-gray-900 dark:text-white text-sm">ملخص التقييم الذاتي</h3>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 text-xs text-gray-500 dark:text-gray-400">
              <th className="text-right px-4 py-2">الرمز</th>
              <th className="text-right px-4 py-2">المعيار</th>
              <th className="text-center px-4 py-2">النوع</th>
              <th className="text-center px-4 py-2">التقدير</th>
            </tr>
          </thead>
          <tbody>
            {CRITERIA.map((c, i) => {
              const eff = getEffective(c)
              return (
                <tr key={c.id} className={clsx('border-t border-gray-100 dark:border-gray-800', i % 2 === 0 ? '' : 'bg-gray-50/50 dark:bg-gray-800/30')}>
                  <td className="px-4 py-2.5 font-mono text-xs text-gray-400">{c.id}</td>
                  <td className="px-4 py-2.5 text-gray-800 dark:text-gray-200">{c.titleAr}</td>
                  <td className="px-4 py-2.5 text-center">
                    <span className={clsx('text-xs px-2 py-0.5 rounded-full', c.type === 'quantitative' ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400')}>
                      {c.type === 'quantitative' ? 'كمي' : 'نوعي'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    {eff ? <RatingBadge ratingKey={eff} /> : <span className="text-xs text-gray-400">—</span>}
                  </td>
                </tr>
              )
            })}
            <tr className="border-t-2 border-gray-300 dark:border-gray-600 font-bold">
              <td colSpan={3} className="px-4 py-3 text-gray-900 dark:text-white">التقدير الإجمالي للمحور الأول</td>
              <td className="px-4 py-3 text-center">
                {overallRating ? <RatingBadge ratingKey={overallRating} /> : <span className="text-xs text-gray-400">—</span>}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Footer note */}
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex gap-3">
        <Info size={16} className="text-amber-600 shrink-0 mt-0.5" />
        <div className="text-sm text-amber-800 dark:text-amber-200 space-y-1">
          <p className="font-semibold">ملاحظات حول التقييم</p>
          <p>• التقييمات الكمية (الرمز كمي) محسوبة تلقائياً من بيانات الدرجات الفعلية لعام {DATA.year}.</p>
          <p>• التقييمات النوعية تعتمد على الملاحظة الميدانية وخبرة فريق الجودة — يرجى تحديدها من القائمة.</p>
          <p>• هذا التقييم يغطي المحور الأول (التحصيل الدراسي). يمكن توسيع النظام ليشمل المحاور الأخرى.</p>
        </div>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          body { font-size: 12px; }
          .print\\:hidden { display: none !important; }
          button { pointer-events: none; }
        }
      `}</style>
    </div>
  )
}
