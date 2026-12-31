/* Splunk Core course · config */
window.COURSE = {
  id: 'briefprep-splunk-core',
  languages: ['he', 'en'],
  defaultLang: 'he',
  storageKey: 'briefprep-splunk-core-v1',
  exam: { count: 20, pass: 80 },
  scripts: ['course/spl-sim.js', 'course/content.he.js', 'course/content.en.js', 'course/plugins.js'],
  audio: { he: 'course/audio/he/', en: 'course/audio/en/' },
  // languages read aloud with the voice of the learner's device when a section has no recording
  deviceVoice: ['he', 'en'],
  // spoken replacements, only for the device voice: [regex, replacement]
  pronounce: {
    he: [
      ['Splunk Cloud', 'ספלאנק קלאוד'], ['Splunk', 'ספלאנק'], ['SPL2?', 'אס פי אל'], ['Universal Forwarders?', 'יוניברסל פורוורדר'], ['Heavy Forwarders?', 'הבי פורוורדר'], ['[Ff]orwarders?', 'פורוורדר'],
      ['Search Heads?', "סרץ' הד"], ['[Ii]ndexers?', 'אינדקסר'], ['[Ss]ourcetypes?', 'סורס טייפ'], ['HEC', 'הק'], ['[Tt]hrottl(e|ing)', 'תרוטל'],
      ['Dashboard Studio', 'דשבורד סטודיו'], ['Enterprise', 'אנטרפרייז'], ['Cloud', 'קלאוד'], ['־', ' '], ['[|]', ' פייפ '], ['_', ' ']
    ]
  },
  tracking: { enabled: true, scripts: ['../bp-config.js', '../briefprep-login.js'] }
};
