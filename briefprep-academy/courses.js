/* BriefPrep Academy · the list of learning units shown on the home page.
   To add a unit: upload its folder, then copy one block here and fill it in.
   ready: false shows the card as "coming soon", with no link. */
window.ACADEMY_COURSES = [
  {
    id: 'briefprep-splunk-core', path: 'splunk-core/', ready: true, icon: 'search',
    progressKey: 'briefprep-splunk-core-v1', langKey: 'briefprep-splunk-core-v1-lang',
    modules: 8, minutes: 94, pass: 80,
    he: { title: 'Splunk Core', text: 'מהלוג הראשון ועד התראה שעובדת: חיפוש, SPL, דשבורדים וניהול בסיסי.', tag: 'סימולטור SPL' },
    en: { title: 'Splunk Core', text: 'From your first log to an alert that works: search, SPL, dashboards and basic administration.', tag: 'SPL simulator' }
  },
  {
    id: 'briefprep-edge-processor', path: 'edge-processor/', ready: true, icon: 'flow',
    progressKey: 'briefprep-ep-academy-v1', langKey: 'briefprep-academy-lang',
    modules: 7, minutes: 72, pass: 80,
    he: { title: 'Splunk Edge Processor', text: 'לסנן, למסך ולנתב נתונים כבר בקצה הרשת, עם צינורות SPL2.', tag: 'סימולטור צינורות' },
    en: { title: 'Splunk Edge Processor', text: 'Filter, mask and route data at the edge of the network with SPL2 pipelines.', tag: 'Pipeline simulator' }
  },
  {
    id: 'briefprep-splunk-es', path: 'splunk-es/', ready: false, icon: 'shield',
    he: { title: 'Splunk Enterprise Security', text: 'עבודת אנליסט ב־SOC: זיהוי, תחקור והפחתת רעש.', tag: '' },
    en: { title: 'Splunk Enterprise Security', text: 'The work of a SOC analyst: detection, investigation and less noise.', tag: '' }
  }
];
