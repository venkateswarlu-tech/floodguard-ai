import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export const LANGUAGES = [
  { code: 'en', label: 'EN', nativeName: 'English', englishName: 'English', speechLang: 'en-IN' },
  { code: 'te', label: 'తెలుగు', nativeName: 'తెలుగు', englishName: 'Telugu', speechLang: 'te-IN' },
  { code: 'hi', label: 'हिंदी', nativeName: 'हिंदी', englishName: 'Hindi', speechLang: 'hi-IN' },
  { code: 'ta', label: 'தமிழ்', nativeName: 'தமிழ்', englishName: 'Tamil', speechLang: 'ta-IN' },
  { code: 'kn', label: 'ಕನ್ನಡ', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada', speechLang: 'kn-IN' },
  { code: 'ml', label: 'മലയാളം', nativeName: 'മലയാളം', englishName: 'Malayalam', speechLang: 'ml-IN' },
  { code: 'es', label: 'ES', nativeName: 'Español', englishName: 'Spanish', speechLang: 'es-ES' },
  { code: 'fr', label: 'FR', nativeName: 'Français', englishName: 'French', speechLang: 'fr-FR' }
];

const SUPPORTED_CODES = LANGUAGES.map((l) => l.code);

const TRANSLATIONS = {
  en: {
    brand: 'FloodGuard',
    navMenu: 'Navigation Menu',
    groups: { monitor: 'Monitor', analytics: 'Analytics & AI', operations: 'Operations', hardware: 'Hardware', support: 'Support' },
    pages: {
      overview: 'Overview', map: 'Flood Map', telemetry: 'Live Sensors', alerts: 'Alerts',
      simulator: 'What-If Simulator', ai: 'AI Risk Engine', analytics: 'Visualizations', charts: 'Trends', ml_test: 'ML Test Suite',
      notifications: 'Broadcasts', logs: 'Action Log', events: 'Archive & Export',
      hardware: 'Hardware Test', packets: 'Packet Stream', devices: 'Gateways', contact: 'Contact Us'
    },
    pageDesc: {
      overview: 'Basin KPIs, map & alerts', map: 'Interactive GIS hazard map', telemetry: 'Real-time station readings',
      alerts: 'Active emergency incidents', simulator: 'Interactive barrage & rain sandbox', ai: 'Forecasts & risk scoring', analytics: 'Multi-station charts',
      charts: 'Historical hydrographs', ml_test: 'Model scenario validation', notifications: 'Push, siren & SMS dispatch',
      logs: 'Field response actions', events: 'Past flood events & JSON', hardware: 'ESP32 & RPi diagnostics',
      packets: 'Raw IoT gateway packets', devices: 'Battery, solar & LoRa health', contact: 'Submit inquiry to Admin'
    },
    navbar: {
      allClear: 'All Clear', critical: 'Critical', highRisk: 'High Risk', contactUs: 'Contact Us',
      admin: 'Admin', adminPanel: 'Admin Panel', broadcast: 'Broadcast', voiceBrief: 'Voice Alert',
      stopVoice: 'Stop Voice', jumpToPage: 'Jump to any page...', connectedPanels: 'Connected Panels',
      openAdminPanel: 'Open Admin Panel (/admin)', switchAccount: 'Switch Account', signOut: 'Sign Out',
      liveStream: 'Live stream', edgeMode: 'Edge mode', nodes: 'nodes', selectLanguage: 'Select Language'
    },
    overview: {
      basinRiskIndex: 'Basin Risk Index', maxCapacity: 'Max capacity', atRiskStations: 'At-Risk Stations',
      ofStations: 'of {n} stations', critical: 'Critical', high: 'High', activeAlerts: 'Active alerts',
      peakRateOfRise: 'Peak Rate of Rise', flowVelocity: 'Flow velocity', peakRainfall: 'Peak Rainfall',
      total24h: '24h total', liveBasinSensors: 'Live Basin Sensors', viewAll: 'View all'
    },
    risk: { SAFE: 'SAFE', WATCH: 'WATCH', 'HIGH RISK': 'HIGH RISK', CRITICAL: 'CRITICAL' },
    contact: {
      title: 'Contact Municipal Flood Command',
      subtitle: 'Report localized flooding, request evacuation assistance, or reach system administrators. Messages sync live with the Admin Panel.',
      helplineLabel: '24/7 Emergency Helpline', formTitle: 'Submit Inquiry or Field Report',
      directInbox: 'Direct to Admin Inbox', submitBtn: 'Send Message to FloodGuard Admin',
      submitting: 'Sending to Admin Center...', directoryTitle: 'Vijayawada EOC Contact Directory',
      recentTitle: 'Recent Inquiries & Admin Replies'
    },
    evacuation: { speakBtn: 'Speak Alert', stopBtn: 'Stop Voice' },
    chatbot: { askAi: 'Ask AI', online: 'Online' }
  },
  te: {
    brand: 'ఫ్లడ్‌గార్డ్',
    navMenu: 'నావిగేషన్ మెనూ',
    groups: { monitor: 'పర్యవేక్షణ', analytics: 'విశ్లేషణ & AI', operations: 'కార్యకలాపాలు', hardware: 'హార్డ్‌వేర్', support: 'సహాయం' },
    pages: {
      overview: 'సారాంశం', map: 'వరద మ్యాప్', telemetry: 'లైవ్ సెన్సార్లు', alerts: 'హెచ్చరికలు',
      ai: 'AI ప్రమాద ఇంజిన్', analytics: 'విజువలైజేషన్స్', charts: 'గత ధోరణులు', ml_test: 'ML పరీక్షా సూట్',
      notifications: 'ప్రకటనలు', logs: 'చర్యల లాగ్', events: 'ఆర్కైవ్ & ఎక్స్‌పోర్ట్',
      hardware: 'హార్డ్‌వేర్ పరీక్ష', packets: 'ప్యాకెట్ స్ట్రీమ్', devices: 'గేట్‌వేలు', contact: 'సంప్రదించండి'
    },
    pageDesc: {
      overview: 'బేసిన్ స్థితి, మ్యాప్ & హెచ్చరికలు', map: 'ఇంటరాక్టివ్ GIS వరద మ్యాప్', telemetry: 'రియల్-టైమ్ స్టేషన్ రీడింగ్స్',
      alerts: 'సక్రియ అత్యవసర హెచ్చరికలు', ai: 'వరద అంచనాలు & ప్రమాద స్కోర్', analytics: 'బహుళ-స్టేషన్ చార్టులు',
      charts: 'చారిత్రక నీటి మట్టాలు', ml_test: 'మోడల్ పరీక్ష దృశ్యాలు', notifications: 'పుష్, సైరన్ & SMS ప్రకటనలు',
      logs: 'క్షేత్ర స్థాయి సహాయక చర్యలు', events: 'గత వరద రికార్డులు & JSON', hardware: 'ESP32 & RPi డయాగ్నస్టిక్స్',
      packets: 'IoT గేట్‌వే ప్యాకెట్లు', devices: 'బ్యాటరీ, సోలార్ & సిగ్నల్ స్థితి', contact: 'అడ్మిన్‌కు సందేశం పంపండి'
    },
    navbar: {
      allClear: 'సురక్షితం', critical: 'అత్యవసరం', highRisk: 'అధిక ప్రమాదం', contactUs: 'సంప్రదించండి',
      admin: 'అడ్మిన్', adminPanel: 'అడ్మిన్ ప్యానెల్', broadcast: 'హెచ్చరిక ప్రకటన', voiceBrief: 'వాయిస్ అలర్ట్',
      stopVoice: 'ఆపండి', jumpToPage: 'పేజీని వెతకండి...', connectedPanels: 'అనుసంధాన ప్యానెల్స్',
      openAdminPanel: 'అడ్మిన్ ప్యానెల్ తెరవండి (/admin)', switchAccount: 'ఖాతా మార్చండి', signOut: 'సైన్ అవుట్',
      liveStream: 'లైవ్ స్ట్రీమ్', edgeMode: 'ఎడ్జ్ మోడ్', nodes: 'నోడ్లు', selectLanguage: 'భాషను ఎంచుకోండి'
    },
    overview: {
      basinRiskIndex: 'బేసిన్ ప్రమాద సూచిక', maxCapacity: 'గరిష్ట సామర్థ్యం', atRiskStations: 'ప్రమాద స్టేషన్లు',
      ofStations: 'మొత్తం {n} స్టేషన్లలో', critical: 'అత్యవసరం', high: 'అధికం', activeAlerts: 'సక్రియ హెచ్చరికలు',
      peakRateOfRise: 'నీటి పెరుగుదల వేగం', flowVelocity: 'ప్రవాహ వేగం', peakRainfall: 'గరిష్ట వర్షపాతం',
      total24h: '24 గం. మొత్తం', liveBasinSensors: 'లైవ్ బేసిన్ సెన్సార్లు', viewAll: 'అన్నీ చూడండి'
    },
    risk: { SAFE: 'సురక్షితం', WATCH: 'జాగ్రత్త', 'HIGH RISK': 'అధిక ప్రమాదం', CRITICAL: 'అత్యవసరం' },
    contact: {
      title: 'మున్సిపల్ వరద కంట్రోల్ రూమ్‌ను సంప్రదించండి',
      subtitle: 'మీ ప్రాంతంలో నీటి నిల్వ, వరద సహాయం లేదా పునరావాస సమాచారం కోసం సందేశం పంపండి.',
      helplineLabel: '24/7 అత్యవసర హెల్ప్‌లైన్', formTitle: 'ఫిర్యాదు లేదా సమాచారం పంపండి',
      directInbox: 'నేరుగా అడ్మిన్ ఇన్‌బాక్స్‌కు', submitBtn: 'అడ్మిన్‌కు సందేశం పంపండి',
      submitting: 'పంపుతున్నాము...', directoryTitle: 'విజయవాడ EOC సంప్రదింపు వివరాలు',
      recentTitle: 'ఇటీవలి సందేశాలు & అడ్మిన్ సమాధానాలు'
    },
    evacuation: { speakBtn: 'వాయిస్ వినండి', stopBtn: 'ఆపండి' },
    chatbot: { askAi: 'AI ని అడగండి', online: 'ఆన్‌లైన్' }
  },
  hi: {
    brand: 'फ्लडगार्ड',
    navMenu: 'नेविगेशन मेनू',
    groups: { monitor: 'निगरानी', analytics: 'विश्लेषण और AI', operations: 'संचालन', hardware: 'हार्डवेयर', support: 'सहायता' },
    pages: {
      overview: 'ओवरव्यू', map: 'बाढ़ मानचित्र', telemetry: 'लाइव सेंसर', alerts: 'अलर्ट',
      ai: 'AI जोखिम इंजन', analytics: 'विजुअलाइज़ेशन', charts: 'ऐतिहासिक रुझान', ml_test: 'ML टेस्ट सूट',
      notifications: 'प्रसारण', logs: 'कार्रवाई लॉग', events: 'अभिलेखागार',
      hardware: 'हार्डवेयर टेस्ट', packets: 'पैकेट स्ट्रीम', devices: 'गेटवे', contact: 'संपर्क करें'
    },
    pageDesc: {
      overview: 'बेसिन स्थिति, मैप और अलर्ट', map: 'इंटरैक्टिव GIS बाढ़ मैप', telemetry: 'रियल-टाइम स्टेशन डेटा',
      alerts: 'सक्रिय आपातकालीन अलर्ट', ai: 'पूर्वानुमान और जोखिम स्कोर', analytics: 'मल्टी-स्टेशन चार्ट',
      charts: 'ऐतिहासिक जल स्तर', ml_test: 'मॉडल परीक्षण परिदृश्य', notifications: 'पुश, सायरन और SMS अलर्ट',
      logs: 'फील्ड बचाव कार्य लॉग', events: 'पिछली बाढ़ रिपोर्ट और JSON', hardware: 'ESP32 और RPi डायग्नोस्टिक्स',
      packets: 'IoT गेटवे पैकेट स्ट्रीम', devices: 'बैटरी, सोलर और सिग्नल स्थिति', contact: 'एडमिन को संदेश भेजें'
    },
    navbar: {
      allClear: 'सुरक्षित', critical: 'गंभीर', highRisk: 'उच्च जोखिम', contactUs: 'संपर्क करें',
      admin: 'एडमिन', adminPanel: 'एडमिन पैनल', broadcast: 'आपात घोषणा', voiceBrief: 'वॉइस अलर्ट',
      stopVoice: 'रोकें', jumpToPage: 'किसी पेज पर जाएं...', connectedPanels: 'जुड़े पैनल',
      openAdminPanel: 'एडमिन पैनल खोलें (/admin)', switchAccount: 'खाता बदलें', signOut: 'साइन आउट',
      liveStream: 'लाइव स्ट्रीम', edgeMode: 'एज मोड', nodes: 'नोड्स', selectLanguage: 'भाषा चुनें'
    },
    overview: {
      basinRiskIndex: 'बेसिन जोखिम सूचकांक', maxCapacity: 'अधिकतम क्षमता', atRiskStations: 'जोखिम वाले स्टेशन',
      ofStations: 'कुल {n} स्टेशनों में से', critical: 'गंभीर', high: 'उच्च', activeAlerts: 'सक्रिय अलर्ट',
      peakRateOfRise: 'जल स्तर वृद्धि दर', flowVelocity: 'प्रवाह वेग', peakRainfall: 'अधिकतम वर्षा',
      total24h: '24 घंटे कुल', liveBasinSensors: 'लाइव बेसिन सेंसर', viewAll: 'सभी देखें'
    },
    risk: { SAFE: 'सुरक्षित', WATCH: 'निगरानी', 'HIGH RISK': 'उच्च जोखिम', CRITICAL: 'गंभीर' },
    contact: {
      title: 'नगर बाढ़ नियंत्रण कक्ष से संपर्क करें',
      subtitle: 'जलभराव की सूचना दें या सीधे एडमिन टीम से संपर्क करें।',
      helplineLabel: '24/7 आपातकालीन हेल्पलाइन', formTitle: 'रिपोर्ट या सहायता अनुरोध भेजें',
      directInbox: 'सीधे एडमिन इनबॉक्स में', submitBtn: 'एडमिन को संदेश भेजें',
      submitting: 'भेजा जा रहा है...', directoryTitle: 'विजयवाड़ा EOC संपर्क निर्देशिका',
      recentTitle: 'हाल के संदेश और एडमिन उत्तर'
    },
    evacuation: { speakBtn: 'वॉइस सुनें', stopBtn: 'रोकें' },
    chatbot: { askAi: 'AI से पूछें', online: 'ऑनलाइन' }
  },
  ta: {
    brand: 'ஃபிளட்கார்ட்',
    navMenu: 'வழிசெலுத்தல் மெனு',
    groups: { monitor: 'கண்காணிப்பு', analytics: 'பகுப்பாய்வு & AI', operations: 'செயல்பாடுகள்', hardware: 'வன்பொருள்', support: 'உதவி' },
    pages: {
      overview: 'மேலோட்டம்', map: 'வெள்ள வரைபடம்', telemetry: 'நேரடி சென்சார்கள்', alerts: 'எச்சரிக்கைகள்',
      ai: 'AI ஆபத்து இயந்திரம்', analytics: 'வரைபடங்கள்', charts: 'போக்குகள்', ml_test: 'ML சோதனை',
      notifications: 'அறிவிப்புகள்', logs: 'நடவடிக்கை பதிவு', events: 'காப்பகம் & ஏற்றுமதி',
      hardware: 'வன்பொருள் சோதனை', packets: 'தரவு ஓட்டம்', devices: 'கேட்வேக்கள்', contact: 'தொடர்பு கொள்ள'
    },
    navbar: {
      allClear: 'பாதுகாப்பு', critical: 'அவசரம்', highRisk: 'அதிக ஆபத்து', contactUs: 'தொடர்பு',
      admin: 'நிர்வாகி', adminPanel: 'நிர்வாக பலகை', broadcast: 'அறிவிப்பு', voiceBrief: 'குரல் எச்சரிக்கை',
      stopVoice: 'நிறுத்து', jumpToPage: 'பக்கத்தைத் தேடுங்கள்...', selectLanguage: 'மொழியைத் தேர்ந்தெடுக்கவும்',
      liveStream: 'நேரடி இணைப்பு', edgeMode: 'எட்ஜ் முறை', nodes: 'முனைகள்'
    },
    overview: {
      basinRiskIndex: 'வடிநில ஆபத்து குறியீடு', maxCapacity: 'அதிகபட்ச கொள்ளளவு', atRiskStations: 'ஆபத்து நிலையங்கள்',
      ofStations: '{n} நிலையங்களில்', critical: 'அவசரம்', high: 'அதிகம்', activeAlerts: 'செயலில் உள்ள எச்சரிக்கைகள்',
      peakRateOfRise: 'நீர்மட்ட உயர்வு வேகம்', flowVelocity: 'ஓட்ட வேகம்', peakRainfall: 'அதிகபட்ச மழை',
      total24h: '24 மணி மொத்தம்', liveBasinSensors: 'நேரடி வடிநில சென்சார்கள்', viewAll: 'அனைத்தையும் பார்'
    },
    risk: { SAFE: 'பாதுகாப்பு', WATCH: 'கவனம்', 'HIGH RISK': 'அதிக ஆபத்து', CRITICAL: 'அவசரம்' },
    contact: {
      title: 'நகராட்சி வெள்ளக் கட்டுப்பாட்டு மையத்தைத் தொடர்பு கொள்ளவும்',
      subtitle: 'உள்ளூர் வெள்ள நிலைமை அல்லது மீட்பு உதவிகளை நேரடியாக நிர்வாகிக்குத் தெரிவிக்கவும்.',
      helplineLabel: '24/7 அவசர உதவி எண்', formTitle: 'புகார் அல்லது தகவல் அனுப்பவும்',
      directInbox: 'நேரடியாக நிர்வாக இன்பாக்ஸ்', submitBtn: 'நிர்வாகிக்கு செய்தி அனுப்பவும்',
      submitting: 'அனுப்புகிறது...', directoryTitle: 'விஜயவாடா EOC தொடர்பு விவரங்கள்',
      recentTitle: 'சமீபத்திய செய்திகள் & நிர்வாக பதில்கள்'
    },
    evacuation: { speakBtn: 'குரல் அறிவிப்பு', stopBtn: 'நிறுத்து' },
    chatbot: { askAi: 'AI கேள்', online: 'ஆன்லைன்' }
  },
  kn: {
    brand: 'ಫ್ಲಡ್‌ಗಾರ್ಡ್',
    navMenu: 'ನ್ಯಾವಿಗೇಷನ್ ಮೆನು',
    groups: { monitor: 'ಮೇಲ್ವಿಚಾರಣೆ', analytics: 'ವಿಶ್ಲೇಷಣೆ & AI', operations: 'ಕಾರ್ಯಾಚರಣೆಗಳು', hardware: 'ಹಾರ್ಡ್‌ವೇರ್', support: 'ಸಹಾಯ' },
    pages: {
      overview: 'ಅವಲೋಕನ', map: 'ಪ್ರವಾಹ ನಕ್ಷೆ', telemetry: 'ಲೈವ್ ಸೆನ್ಸಾರ್‌ಗಳು', alerts: 'ಎಚ್ಚರಿಕೆಗಳು',
      ai: 'AI ಅಪಾಯ ಎಂಜಿನ್', analytics: 'ದೃಶ್ಯೀಕರಣ', charts: 'ಪ್ರವೃತ್ತಿಗಳು', ml_test: 'ML ಪರೀಕ್ಷೆ',
      notifications: 'ಪ್ರಕಟಣೆಗಳು', logs: 'ಕ್ರಮದ ಲಾಗ್', events: 'ದಾಖಲೆಗಳು',
      hardware: 'ಹಾರ್ಡ್‌ವೇರ್ ಪರೀಕ್ಷೆ', packets: 'ಪ್ಯಾಕೆಟ್ ಸ್ಟ್ರೀಮ್', devices: 'ಗೇಟ್‌ವೇಗಳು', contact: 'ಸಂಪರ್ಕಿಸಿ'
    },
    navbar: {
      allClear: 'ಸುರಕ್ಷಿತ', critical: 'ತುರ್ತು', highRisk: 'ಹೆಚ್ಚಿನ ಅಪಾಯ', contactUs: 'ಸಂಪರ್ಕಿಸಿ',
      admin: 'ಅಡ್ಮಿನ್', adminPanel: 'ಅಡ್ಮಿನ್ ಪ್ಯಾನೆಲ್', broadcast: 'ಪ್ರಸಾರ', voiceBrief: 'ಧ್ವನಿ ಎಚ್ಚರಿಕೆ',
      stopVoice: 'ನಿಲ್ಲಿಸಿ', jumpToPage: 'ಪುಟವನ್ನು ಹುಡುಕಿ...', selectLanguage: 'ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
      liveStream: 'ಲೈವ್ ಸ್ಟ್ರೀಮ್', edgeMode: 'ಎಡ್ಜ್ ಮೋಡ್', nodes: 'ನೋಡ್‌ಗಳು'
    },
    overview: {
      basinRiskIndex: 'ಪ್ರವಾಹ ಅಪಾಯ ಸೂಚ್ಯಂಕ', maxCapacity: 'ಗರಿಷ್ಠ ಸಾಮರ್ಥ್ಯ', atRiskStations: 'ಅಪಾಯದ ನಿಲ್ದಾಣಗಳು',
      ofStations: '{n} ನಿಲ್ದಾಣಗಳಲ್ಲಿ', critical: 'ತುರ್ತು', high: 'ಹೆಚ್ಚು', activeAlerts: 'ಸಕ್ರಿಯ ಎಚ್ಚರಿಕೆಗಳು',
      peakRateOfRise: 'ನೀರಿನ ಏರಿಕೆ ವೇಗ', flowVelocity: 'ಹರಿವಿನ ವೇಗ', peakRainfall: 'ಗರಿಷ್ಠ ಮಳೆ',
      total24h: '24 ಗಂ. ಒಟ್ಟು', liveBasinSensors: 'ಲೈವ್ ಸೆನ್ಸಾರ್‌ಗಳು', viewAll: 'ಎಲ್ಲವನ್ನೂ ನೋಡಿ'
    },
    risk: { SAFE: 'ಸುರಕ್ಷಿತ', WATCH: 'ಎಚ್ಚರ', 'HIGH RISK': 'ಹೆಚ್ಚಿನ ಅಪಾಯ', CRITICAL: 'ತುರ್ತು' },
    contact: {
      title: 'ಪುರಸಭೆ ಪ್ರವಾಹ ನಿಯಂತ್ರಣ ಕೇಂದ್ರವನ್ನು ಸಂಪರ್ಕಿಸಿ',
      subtitle: 'ಸ್ಥಳೀಯ ಪ್ರವಾಹ ಅಥವಾ ತುರ್ತು ಸಹಾಯಕ್ಕಾಗಿ ನೇರವಾಗಿ ಅಡ್ಮಿನ್‌ಗೆ ಸಂದೇಶ ಕಳುಹಿಸಿ.',
      helplineLabel: '24/7 ತುರ್ತು ಸಹಾಯವಾಣಿ', formTitle: 'ವರದಿ ಅಥವಾ ವಿಚಾರಣೆ ಸಲ್ಲಿಸಿ',
      directInbox: 'ನೇರ ಅಡ್ಮಿನ್ ಇನ್‌ಬಾಕ್ಸ್', submitBtn: 'ಅಡ್ಮಿನ್‌ಗೆ ಸಂದೇಶ ಕಳುಹಿಸಿ',
      submitting: 'ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...', directoryTitle: 'ವಿಜಯವಾಡ EOC ಸಂಪರ್ಕ ವಿವರಗಳು',
      recentTitle: 'ಇತ್ತೀಚಿನ ಸಂದೇಶಗಳು & ಅಡ್ಮಿನ್ ಉತ್ತರಗಳು'
    },
    evacuation: { speakBtn: 'ಧ್ವನಿ ಎಚ್ಚರಿಕೆ', stopBtn: 'ನಿಲ್ಲಿಸಿ' },
    chatbot: { askAi: 'AI ಕೇಳಿ', online: 'ಆನ್‌ಲೈನ್' }
  },
  ml: {
    brand: 'ഫ്ലഡ്ഗാർഡ്',
    navMenu: 'നാവിഗേഷൻ മെനു',
    groups: { monitor: 'നിരീക്ഷണം', analytics: 'വിശകലനം & AI', operations: 'പ്രവർത്തനങ്ങൾ', hardware: 'ഹാർഡ്‌വെയർ', support: 'സഹായം' },
    pages: {
      overview: 'അവലോകനം', map: 'പ്രളയ മാപ്പ്', telemetry: 'ലൈവ് സെൻസറുകൾ', alerts: 'മുന്നറിയിപ്പുകൾ',
      ai: 'AI റിസ്ക് എഞ്ചിൻ', analytics: 'വിഷ്വലൈസേഷൻ', charts: 'ട്രെൻഡുകൾ', ml_test: 'ML ടെസ്റ്റ്',
      notifications: 'അറിയിപ്പുകൾ', logs: 'നടപടി രേഖ', events: 'ആർക്കൈവ്',
      hardware: 'ഹാർഡ്‌വെയർ ടെസ്റ്റ്', packets: 'പാക്കറ്റ് സ്ട്രീം', devices: 'ഗേറ്റ്‌വേകൾ', contact: 'ബന്ധപ്പെടുക'
    },
    navbar: {
      allClear: 'സുരക്ഷിതം', critical: 'അടിയന്തരം', highRisk: 'ഉയർന്ന അപകടം', contactUs: 'ബന്ധപ്പെടുക',
      admin: 'അഡ്മിൻ', adminPanel: 'അഡ്മിൻ പാനൽ', broadcast: 'അറിയിപ്പ്', voiceBrief: 'വോയ്‌സ് അലർട്ട്',
      stopVoice: 'നിർത്തുക', jumpToPage: 'പേജ് തിരയുക...', selectLanguage: 'ഭാഷ തിരഞ്ഞെടുക്കുക',
      liveStream: 'ലൈവ് സ്ട്രീം', edgeMode: 'എഡ്ജ് മോഡ്', nodes: 'നോഡുകൾ'
    },
    overview: {
      basinRiskIndex: 'ബേസിൻ അപകട സൂചിക', maxCapacity: 'പരമാവധി ശേഷി', atRiskStations: 'അപകട സ്റ്റേഷനുകൾ',
      ofStations: '{n} സ്റ്റേഷനുകളിൽ', critical: 'അടിയന്തരം', high: 'ഉയർന്നത്', activeAlerts: 'സജീവ മുന്നറിയിപ്പുകൾ',
      peakRateOfRise: 'ജലനിരപ്പ് വർധന', flowVelocity: 'പ്രവാഹ വേഗത', peakRainfall: 'പരമാവധി മഴ',
      total24h: '24 മണിക്കൂർ ആകെ', liveBasinSensors: 'ലൈവ് സെൻസറുകൾ', viewAll: 'എല്ലാം കാണുക'
    },
    risk: { SAFE: 'സുരക്ഷിതം', WATCH: 'ജാഗ്രത', 'HIGH RISK': 'ഉയർന്ന അപകടം', CRITICAL: 'അടിയന്തരം' },
    contact: {
      title: 'മുനിസിപ്പൽ ഫ്ലഡ് കൺട്രോൾ റൂമുമായി ബന്ധപ്പെടുക',
      subtitle: 'വെള്ളക്കെട്ട് അല്ലെങ്കിൽ അടിയന്തര സഹായ വിവരങ്ങൾ അഡ്മിന് അയയ്ക്കുക.',
      helplineLabel: '24/7 അടിയന്തര ഹെൽപ്പ്‌ലൈൻ', formTitle: 'സന്ദേശം അയയ്ക്കുക',
      directInbox: 'നേരിട്ട് അഡ്മിൻ ഇൻബോക്സിലേക്ക്', submitBtn: 'അഡ്മിന് സന്ദേശം അയയ്ക്കുക',
      submitting: 'അയയ്ക്കുന്നു...', directoryTitle: 'വിജയവാഡ EOC കോൺടാക്റ്റ് വിവരങ്ങൾ',
      recentTitle: 'സമീപകാല സന്ദേശങ്ങളും മറുപടികളും'
    },
    evacuation: { speakBtn: 'വോയ്‌സ് കേൾക്കുക', stopBtn: 'നിർത്തുക' },
    chatbot: { askAi: 'AI ചോദിക്കുക', online: 'ഓൺലൈൻ' }
  },
  es: {
    brand: 'FloodGuard',
    navMenu: 'Menú de Navegación',
    groups: { monitor: 'Monitoreo', analytics: 'Analítica e IA', operations: 'Operaciones', hardware: 'Hardware', support: 'Soporte' },
    pages: {
      overview: 'Resumen', map: 'Mapa de Inundación', telemetry: 'Sensores en Vivo', alerts: 'Alertas',
      ai: 'Motor IA', analytics: 'Visualizaciones', charts: 'Tendencias', ml_test: 'Pruebas ML',
      notifications: 'Avisos', logs: 'Registro de Acciones', events: 'Archivo y Exportación',
      hardware: 'Prueba Hardware', packets: 'Paquetes IoT', devices: 'Gateways', contact: 'Contáctenos'
    },
    navbar: {
      allClear: 'Sin Peligro', critical: 'Crítico', highRisk: 'Alto Riesgo', contactUs: 'Contáctenos',
      admin: 'Admin', adminPanel: 'Panel Admin', broadcast: 'Difusión', voiceBrief: 'Alerta de Voz',
      stopVoice: 'Detener Voz', jumpToPage: 'Ir a cualquier página...', selectLanguage: 'Seleccionar idioma',
      liveStream: 'En vivo', edgeMode: 'Modo local', nodes: 'nodos'
    },
    overview: {
      basinRiskIndex: 'Índice de Riesgo', maxCapacity: 'Capacidad máxima', atRiskStations: 'Estaciones en Riesgo',
      ofStations: 'de {n} estaciones', critical: 'Crítico', high: 'Alto', activeAlerts: 'Alertas activas',
      peakRateOfRise: 'Tasa Máx. de Subida', flowVelocity: 'Velocidad de flujo', peakRainfall: 'Lluvia Máxima',
      total24h: 'Total 24h', liveBasinSensors: 'Sensores en Vivo', viewAll: 'Ver todos'
    },
    risk: { SAFE: 'SEGURO', WATCH: 'VIGILANCIA', 'HIGH RISK': 'ALTO RIESGO', CRITICAL: 'CRÍTICO' },
    contact: {
      title: 'Contactar al Comando Municipal de Inundaciones',
      subtitle: 'Reporte inundaciones locales o solicite evacuación directamente al Panel de Administración.',
      helplineLabel: 'Línea de Emergencia 24/7', formTitle: 'Enviar Consulta o Reporte',
      directInbox: 'Directo al Panel Admin', submitBtn: 'Enviar Mensaje al Admin',
      submitting: 'Enviando...', directoryTitle: 'Directorio de Emergencia EOC',
      recentTitle: 'Consultas Recientes y Respuestas'
    },
    evacuation: { speakBtn: 'Leer Alerta', stopBtn: 'Detener' },
    chatbot: { askAi: 'Preguntar IA', online: 'En línea' }
  },
  fr: {
    brand: 'FloodGuard',
    navMenu: 'Menu de Navigation',
    groups: { monitor: 'Surveillance', analytics: 'Analytique & IA', operations: 'Opérations', hardware: 'Matériel', support: 'Support' },
    pages: {
      overview: 'Vue d’ensemble', map: 'Carte des Crues', telemetry: 'Capteurs en Direct', alerts: 'Alertes',
      ai: 'Moteur IA', analytics: 'Visualisations', charts: 'Tendances', ml_test: 'Tests ML',
      notifications: 'Diffusions', logs: 'Journal d’Actions', events: 'Archives & Export',
      hardware: 'Test Matériel', packets: 'Flux Paquets', devices: 'Passerelles', contact: 'Contactez-nous'
    },
    navbar: {
      allClear: 'Normal', critical: 'Critique', highRisk: 'Risque Élevé', contactUs: 'Contact',
      admin: 'Admin', adminPanel: 'Panneau Admin', broadcast: 'Alerte', voiceBrief: 'Alerte Vocale',
      stopVoice: 'Arrêter', jumpToPage: 'Aller à une page...', selectLanguage: 'Choisir la langue',
      liveStream: 'En direct', edgeMode: 'Mode local', nodes: 'nœuds'
    },
    overview: {
      basinRiskIndex: 'Indice de Risque', maxCapacity: 'Capacité max', atRiskStations: 'Stations à Risque',
      ofStations: 'sur {n} stations', critical: 'Critique', high: 'Élevé', activeAlerts: 'Alertes actives',
      peakRateOfRise: 'Montée Maximale', flowVelocity: 'Vitesse du flux', peakRainfall: 'Pluie Maximale',
      total24h: 'Total 24h', liveBasinSensors: 'Capteurs en Direct', viewAll: 'Tout voir'
    },
    risk: { SAFE: 'SÛR', WATCH: 'VIGILANCE', 'HIGH RISK': 'RISQUE ÉLEVÉ', CRITICAL: 'CRITIQUE' },
    contact: {
      title: 'Contacter le Centre Municipal des Crues',
      subtitle: 'Signalez une inondation locale ou demandez une aide d’évacuation directement à l’administrateur.',
      helplineLabel: 'Urgences 24/7', formTitle: 'Envoyer un Rapport ou Demande',
      directInbox: 'Direct vers Admin', submitBtn: 'Envoyer à l’Admin',
      submitting: 'Envoi en cours...', directoryTitle: 'Répertoire d’Urgence EOC',
      recentTitle: 'Demandes Récentes & Réponses'
    },
    evacuation: { speakBtn: 'Lire l’alerte', stopBtn: 'Arrêter' },
    chatbot: { askAi: 'Demander IA', online: 'En ligne' }
  }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem('floodguard_lang');
    return SUPPORTED_CODES.includes(saved) ? saved : 'en';
  });
  const [isSpeaking, setIsSpeaking] = useState(false);

  const setLang = (code) => {
    if (SUPPORTED_CODES.includes(code)) {
      setLangState(code);
      localStorage.setItem('floodguard_lang', code);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const t = useCallback(
    (path, replacements = {}) => {
      const keys = path.split('.');
      let val = TRANSLATIONS[lang];
      for (const k of keys) val = val?.[k];
      if (val === undefined) {
        let fallback = TRANSLATIONS.en;
        for (const k of keys) fallback = fallback?.[k];
        val = fallback ?? path;
      }
      if (typeof val === 'string') {
        Object.entries(replacements).forEach(([rk, rv]) => {
          val = val.replace(`{${rk}}`, String(rv));
        });
      }
      return val;
    },
    [lang]
  );

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakAlert = useCallback(
    (text, overrideLang = null) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
      const targetCode = overrideLang || lang;
      const langMeta = LANGUAGES.find((l) => l.code === targetCode) || LANGUAGES[0];

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langMeta.speechLang;
      utterance.rate = targetCode === 'en' ? 0.98 : 0.92;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const matchedVoice =
        voices.find((v) => v.lang.toLowerCase() === langMeta.speechLang.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(targetCode));
      if (matchedVoice) utterance.voice = matchedVoice;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
      return true;
    },
    [lang]
  );

  const buildBasinVoiceSummary = useCallback(
    (stations = [], alerts = [], scenario = 'NORMAL') => {
      const activeAlerts = alerts.filter((a) => a.status === 'ACTIVE').length;
      const critical = stations.filter((s) => s.riskAnalysis?.riskLevel === 'CRITICAL');
      const highest = [...stations].sort(
        (a, b) => (b.riskAnalysis?.riskScore || 0) - (a.riskAnalysis?.riskScore || 0)
      )[0];
      const lvl = highest?.currentTelemetry?.waterLevel || 0;
      const stName = highest?.name || 'Krishna Basin';

      if (lang === 'te') {
        return critical.length > 0
          ? `అత్యవసర వరద హెచ్చరిక. విజయవాడ కృష్ణా బేసిన్‌లో ${critical.length} స్టేషన్లు ప్రమాద స్థాయిని దాటాయి. ${stName} వద్ద నీటి మట్టం ${lvl} మీటర్లకు చేరింది. లోతట్టు ప్రాంతాల ప్రజలు వెంటనే సురక్షిత కేంద్రాలకు వెళ్లండి. 1077 లేదా 112 కు కాల్ చేయండి.`
          : `ఫ్లడ్‌గార్డ్ AI నివేదిక. ప్రస్తుతం పరిస్థితి ${scenario} గా ఉంది. ${stations.length} స్టేషన్లు పనిచేస్తున్నాయి మరియు ${activeAlerts} సక్రియ హెచ్చరికలు ఉన్నాయి. అత్యధిక నీటి మట్టం ${lvl} మీటర్లు.`;
      }
      if (lang === 'hi') {
        return critical.length > 0
          ? `आपातकालीन बाढ़ चेतावनी। कृष्णा बेसिन में ${critical.length} स्टेशन खतरे के निशान से ऊपर हैं। ${stName} पर जल स्तर ${lvl} मीटर है। सुरक्षित राहत शिविरों में जाएं। 1077 या 112 पर कॉल करें।`
          : `फ्लडगार्ड एआई रिपोर्ट। वर्तमान स्थिति ${scenario} है। ${stations.length} स्टेशन सक्रिय हैं और ${activeAlerts} अलर्ट हैं। अधिकतम जल स्तर ${lvl} मीटर है।`;
      }
      if (lang === 'ta') {
        return critical.length > 0
          ? `அவசர வெள்ள எச்சரிக்கை. ${critical.length} நிலையங்கள் அபாய அளவைத் தாண்டியுள்ளன. ${stName} நீர்மட்டம் ${lvl} மீட்டர். பாதுகாப்பான முகாம்களுக்குச் செல்லவும். 1077 அல்லது 112 அழைக்கவும்.`
          : `ஃபிளட்கார்ட் AI அறிக்கை. தற்போதைய நிலை ${scenario}. ${stations.length} நிலையங்கள் இயங்குகின்றன, ${activeAlerts} எச்சரிக்கைகள் உள்ளன.`;
      }
      if (lang === 'kn') {
        return critical.length > 0
          ? `ತುರ್ತು ಪ್ರವಾಹ ಎಚ್ಚರಿಕೆ. ${critical.length} ನಿಲ್ದಾಣಗಳು ಅಪಾಯದ ಮಟ್ಟ ಮೀರಿವೆ. ${stName} ನೀರಿನ ಮಟ್ಟ ${lvl} ಮೀಟರ್. ಸುರಕ್ಷಿತ ಸ್ಥಳಗಳಿಗೆ ತೆರಳಿ. 1077 ಅಥವಾ 112 ಗೆ ಕರೆ ಮಾಡಿ.`
          : `ಫ್ಲಡ್‌ಗಾರ್ಡ್ AI ವರದಿ. ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ ${scenario}. ${stations.length} ನಿಲ್ದಾಣಗಳು ಸಕ್ರಿಯವಾಗಿವೆ ಮತ್ತು ${activeAlerts} ಎಚ್ಚರಿಕೆಗಳಿವೆ.`;
      }
      if (lang === 'ml') {
        return critical.length > 0
          ? `അടിയന്തര പ്രളയ മുന്നറിയിപ്പ്. ${critical.length} സ്റ്റേഷനുകൾ അപകട നിലയ്ക്ക് മുകളിലാണ്. ${stName} ജലനിരപ്പ് ${lvl} മീറ്റർ. സുരക്ഷിത കേന്ദ്രങ്ങളിലേക്ക് മാറുക. 1077 അല്ലെങ്കിൽ 112 വിളിക്കുക.`
          : `ഫ്ലഡ്ഗാർഡ് AI റിപ്പോർട്ട്. നിലവിലെ അവസ്ഥ ${scenario}. ${stations.length} സ്റ്റേഷനുകളും ${activeAlerts} മുന്നറിയിപ്പുകളുമുണ്ട്.`;
      }
      if (lang === 'es') {
        return critical.length > 0
          ? `Alerta urgente de inundación. ${critical.length} estaciones están en nivel crítico, con ${lvl} metros en ${stName}. Evacúe de inmediato a los refugios seguros. Llame al 1077 o 112.`
          : `Informe de FloodGuard AI. Escenario actual ${scenario} en ${stations.length} estaciones con ${activeAlerts} alertas activas. Nivel máximo de ${lvl} metros.`;
      }
      if (lang === 'fr') {
        return critical.length > 0
          ? `Alerte inondation urgente. ${critical.length} stations sont au niveau critique, avec ${lvl} mètres à ${stName}. Évacuez immédiatement vers les abris sûrs. Appelez le 1077 ou le 112.`
          : `Bulletin FloodGuard AI. Scénario actuel ${scenario} sur ${stations.length} stations avec ${activeAlerts} alertes actives. Niveau maximal de ${lvl} mètres.`;
      }

      return critical.length > 0
        ? `Urgent flood alert for Vijayawada Krishna Basin. ${critical.length} monitoring stations are at critical flood level, led by ${stName} at ${lvl} meters. Evacuate low-lying areas immediately to designated relief shelters. Call 1077 or 112.`
        : `FloodGuard AI live briefing. Basin scenario is ${scenario} across ${stations.length} active stations, with ${activeAlerts} active alerts. Highest water level is ${lvl} meters at ${stName}.`;
    },
    [lang]
  );

  const buildEvacuationVoiceMessage = useCallback(
    (zoneName, shelterName, urgency) => {
      const isUrgent = urgency === 'IMMEDIATE_EVACUATION';
      if (lang === 'te') {
        return isUrgent
          ? `అత్యవసర వరద తరలింపు ప్రకటన. ${zoneName} ప్రాంతంలో నీటి మట్టం ప్రమాద స్థాయిని దాటింది. ప్రజలందరూ వెంటనే ${shelterName} పునరావాస కేంద్రానికి చేరుకోండి. 1077 లేదా 112 కు కాల్ చేయండి.`
          : `ముందస్తు వరద హెచ్చరిక. ${zoneName} ప్రాంత ప్రజలు అప్రమత్తంగా ఉండండి మరియు అధికారిక ప్రకటనలను గమనించండి.`;
      }
      if (lang === 'hi') {
        return isUrgent
          ? `आपातकालीन बाढ़ निकासी निर्देश। ${zoneName} में जल स्तर खतरे के निशान को पार कर गया है। सभी निवासी तुरंत ${shelterName} राहत शिविर में जाएं। 1077 या 112 पर कॉल करें।`
          : `एहतियाती बाढ़ सलाह। ${zoneName} के निवासी सतर्क रहें और ऊंचे स्थान पर जाने के लिए तैयार रहें।`;
      }
      if (lang === 'ta') {
        return isUrgent
          ? `அவசர வெள்ள வெளியேற்ற உத்தரவு. ${zoneName} பகுதியில் நீர்மட்டம் அபாய அளவைத் தாண்டியுள்ளது. உடனடியாக ${shelterName} முகாமுக்கு செல்லவும்.`
          : `முன்னெச்சரிக்கை வெள்ள அறிவிப்பு. ${zoneName} பகுதி மக்கள் விழிப்புடன் இருக்கவும்.`;
      }
      if (lang === 'kn') {
        return isUrgent
          ? `ತುರ್ತು ಪ್ರವಾಹ ಸ್ಥಳಾಂತರ ಸೂಚನೆ. ${zoneName} ಪ್ರದೇಶದಲ್ಲಿ ನೀರಿನ ಮಟ್ಟ ಅಪಾಯದ ಮಟ್ಟ ದಾಟಿದೆ. ತಕ್ಷಣ ${shelterName} ಆಶ್ರಯ ಕೇಂದ್ರಕ್ಕೆ ತೆರಳಿ.`
          : `ಮುನ್ನೆಚ್ಚರಿಕೆ ಪ್ರವಾಹ ಸೂಚನೆ. ${zoneName} ನಿವಾಸಿಗಳು ಎಚ್ಚರದಿಂದಿರಿ.`;
      }
      if (lang === 'ml') {
        return isUrgent
          ? `അടിയന്തര പ്രളയ ഒഴിപ്പിക്കൽ നിർദ്ദേശം. ${zoneName} മേഖലയിൽ ജലനിരപ്പ് അപകട നിലയ്ക്ക് മുകളിലാണ്. ഉടൻ ${shelterName} ക്യാമ്പിലേക്ക് മാറുക.`
          : `മുൻകരുതൽ പ്രളയ അറിയിപ്പ്. ${zoneName} നിവാസികൾ ജാഗ്രത പാലിക്കുക.`;
      }
      if (lang === 'es') {
        return isUrgent
          ? `Directiva urgente de evacuación. El agua en ${zoneName} superó el nivel crítico. Diríjase inmediatamente a ${shelterName}.`
          : `Aviso preventivo de inundación para ${zoneName}. Manténgase alerta a los avisos oficiales.`;
      }
      if (lang === 'fr') {
        return isUrgent
          ? `Ordre d’évacuation urgent. Le niveau d’eau dans ${zoneName} a dépassé le seuil critique. Rejoignez immédiatement ${shelterName}.`
          : `Avis préventif de crue pour ${zoneName}. Restez vigilant aux consignes officielles.`;
      }
      return isUrgent
        ? `Urgent flood evacuation directive. Water levels in ${zoneName} have breached critical thresholds. All residents in low-lying areas must immediately move to ${shelterName}. Call 1077 or 112.`
        : `Precautionary flood advisory. Krishna River and Budameru inflows are rising rapidly. Residents in ${zoneName} should stay alert and prepare to move to higher ground.`;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        languages: LANGUAGES,
        t,
        isSpeaking,
        speakAlert,
        stopSpeaking,
        buildBasinVoiceSummary,
        buildEvacuationVoiceMessage
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
