import type { Locale } from "./types";

export interface TranslationPack {
  localeLabel: string;
  draftNotice: string;
  nav: {
    home: string;
    about: string;
    departments: string;
    doctors: string;
    facilities: string;
    pharmacy: string;
    appointments: string;
    contact: string;
    admin: string;
    bookNow: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    ctaTertiary: string;
    stat1Label: string;
    stat2Label: string;
    stat3Label: string;
    fallbackNote: string;
  };
  sections: {
    specialitiesTitle: string;
    specialitiesSub: string;
    doctorsTitle: string;
    doctorsSub: string;
    facilitiesTitle: string;
    facilitiesSub: string;
    pharmacyTitle: string;
    pharmacySub: string;
    appointmentTitle: string;
    appointmentSub: string;
    faqTitle: string;
    contactTitle: string;
    emergencyBanner: string;
    viewAll: string;
    learnMore: string;
  };
  appointmentForm: {
    patientName: string;
    phone: string;
    email: string;
    department: string;
    doctor: string;
    date: string;
    time: string;
    branch: string;
    reason: string;
    reasonHint: string;
    consentContact: string;
    consentMarketing: string;
    submit: string;
    submitting: string;
    pendingNote: string;
    refLabel: string;
    statusLabel: string;
  };
  statusLabels: Record<string, string>;
  footer: {
    tagline: string;
    quickLinks: string;
    patientDesk: string;
    legal: string;
    privacy: string;
    reduceMotion: string;
    rights: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationPack> = {
  en: {
    localeLabel: "English",
    draftNotice: "",
    nav: {
      home: "Home",
      about: "About",
      departments: "Departments",
      doctors: "Doctors",
      facilities: "Facilities",
      pharmacy: "Pharmacy",
      appointments: "Appointments",
      contact: "Contact",
      admin: "Admin",
      bookNow: "Book Appointment",
    },
    hero: {
      badge: "XALVERIQ HEALTHCARE INTELLIGENCE",
      title: "Healthcare, Reimagined for a Smarter Tomorrow.",
      subtitle:
        "Experience modern healthcare through advanced facilities, expert medical professionals and intelligent patient services.",
      ctaPrimary: "Book an Appointment",
      ctaSecondary: "Explore Our Hospital",
      ctaTertiary: "Find a Doctor",
      stat1Label: "Configurable Specialities",
      stat2Label: "Smart Pharmacy Discovery",
      stat3Label: "Reception-Verified Booking",
      fallbackNote: "Illustrative Showcase Mode — Demo Hospital Content",
    },
    sections: {
      specialitiesTitle: "Medical Specialities",
      specialitiesSub:
        "Comprehensive configurable departments designed around clear patient navigation and verified specialist care.",
      doctorsTitle: "Our Doctors & Specialists",
      doctorsSub:
        "Illustrative demo profiles showing how verified qualifications, consultation hours, and instant booking appear once approved.",
      facilitiesTitle: "Advanced Facilities & Infrastructure",
      facilitiesSub:
        "Calm, spotless, future-ready clinical spaces combining smart monitoring with patient-first comfort.",
      pharmacyTitle: "Integrated Pharmacy Discovery",
      pharmacySub:
        "Searchable published medicine availability, composition lookup, Maharashtra State FDA disclosure readiness, and printable counter QR codes.",
      appointmentTitle: "Appointment Enquiry Desk",
      appointmentSub:
        "Submit your preferred department, specialist, date, and time. Reception reviews every request before confirmation.",
      faqTitle: "Frequently Asked Questions",
      contactTitle: "Contact & Location",
      emergencyBanner:
        "For medical emergencies, do not wait for an online form. Call 108 / 112 or reach the hospital emergency desk directly.",
      viewAll: "View all",
      learnMore: "Learn more",
    },
    appointmentForm: {
      patientName: "Patient Full Name",
      phone: "Contact / WhatsApp Number",
      email: "Email Address (optional)",
      department: "Preferred Department",
      doctor: "Preferred Doctor (optional)",
      date: "Preferred Date",
      time: "Preferred Time Slot",
      branch: "Branch / Campus",
      reason: "Reason for Visit (optional, non-sensitive)",
      reasonHint:
        "Please do not enter sensitive diagnoses, test reports, or prescriptions here.",
      consentContact:
        "I consent to the hospital reception contacting me regarding this appointment request.",
      consentMarketing:
        "Optional: Receive occasional hospital updates and health-camp notices.",
      submit: "Submit Appointment Request",
      submitting: "Submitting request...",
      pendingNote:
        "Your request is NOT yet confirmed. Hospital reception will review and contact you to confirm the slot.",
      refLabel: "Reference Number",
      statusLabel: "Current Status",
    },
    statusLabels: {
      pending_review: "Pending Reception Review",
      contacted: "Contacted by Desk",
      confirmed: "Confirmed",
      reschedule_requested: "Reschedule Requested",
      cancelled: "Cancelled",
      completed: "Completed",
    },
    footer: {
      tagline:
        "Smart Healthcare Websites, Patient Experience & Business Automation by Xalveriq.",
      quickLinks: "Explore",
      patientDesk: "Patient Desk",
      legal: "Privacy & Standards",
      privacy: "Privacy & Data Retention",
      reduceMotion: "Reduce Motion",
      rights: "All rights reserved. Illustrative healthcare showcase — verify details before clinical use.",
    },
  },
  hi: {
    localeLabel: "हिन्दी",
    draftNotice: "मशीन-अनूदित ड्राफ़्ट — प्रकाशन से पहले मानव समीक्षा आवश्यक।",
    nav: {
      home: "होम",
      about: "हमारे बारे में",
      departments: "विभाग",
      doctors: "डॉक्टर",
      facilities: "सुविधाएं",
      pharmacy: "फ़ार्मेसी",
      appointments: "अपॉइंटमेंट",
      contact: "संपर्क",
      admin: "एडमिन",
      bookNow: "अपॉइंटमेंट बुक करें",
    },
    hero: {
      badge: "ज़ैलवेरिक हेल्थकेयर इंटेलिजेंस",
      title: "स्वास्थ्य सेवा, एक स्मार्ट कल के लिए पुनर्कल्पित।",
      subtitle:
        "उन्नत सुविधाओं, विशेषज्ञ चिकित्सकों और स्मार्ट रोगी सेवाओं के माध्यम से आधुनिक स्वास्थ्य देखभाल का अनुभव करें।",
      ctaPrimary: "अपॉइंटमेंट बुक करें",
      ctaSecondary: "अस्पताल देखें",
      ctaTertiary: "डॉक्टर खोजें",
      stat1Label: "कॉन्फ़िगर करने योग्य विभाग",
      stat2Label: "स्मार्ट फ़ार्मेसी खोज",
      stat3Label: "रिसेप्शन-सत्यापित बुकिंग",
      fallbackNote: "प्रदर्शनात्मक डेमो मोड — नमूना अस्पताल डेटा",
    },
    sections: {
      specialitiesTitle: "चिकित्सा विभाग और विशेषताएं",
      specialitiesSub:
        "रोगी मार्गदर्शन और सत्यापित विशेषज्ञ देखभाल के लिए व्यवस्थित चिकित्सा विभाग।",
      doctorsTitle: "हमारे डॉक्टर और विशेषज्ञ",
      doctorsSub:
        "यह नमूना प्रोफ़ाइल दर्शाते हैं कि स्वीकृति के बाद योग्यता और परामर्श समय कैसे दिखेंगे।",
      facilitiesTitle: "उन्नत चिकित्सा सुविधाएं",
      facilitiesSub: "शांत, स्वच्छ और आधुनिक रोगी-प्रथम चिकित्सा अवसंरचना।",
      pharmacyTitle: "फ़ार्मेसी डिस्कवरी",
      pharmacySub:
        "दवा उपलब्धता खोज, साल्ट/कम्पोज़िशन जानकारी और काउंटर QR कोड।",
      appointmentTitle: "अपॉइंटमेंट अनुरोध डेस्क",
      appointmentSub:
        "अपना पसंदीदा विभाग, डॉक्टर, तिथि और समय चुनें। पुष्टि रिसेप्शन समीक्षा के बाद ही होगी।",
      faqTitle: "अक्सर पूछे जाने वाले प्रश्न",
      contactTitle: "संपर्क और स्थान",
      emergencyBanner:
        "आपात स्थिति में ऑनलाइन फ़ॉर्म की प्रतीक्षा न करें। तुरंत 108 / 112 या अस्पताल आपातकालीन डेस्क पर कॉल करें।",
      viewAll: "सभी देखें",
      learnMore: "अधिक जानें",
    },
    appointmentForm: {
      patientName: "रोगी का पूरा नाम",
      phone: "संपर्क / व्हाट्सएप नंबर",
      email: "ईमेल (वैकल्पिक)",
      department: "पसंदीदा विभाग",
      doctor: "पसंदीदा डॉक्टर (वैकल्पिक)",
      date: "पसंदीदा तिथि",
      time: "पसंदीदा समय",
      branch: "शाखा / परिसर",
      reason: "आने का कारण (वैकल्पिक, गैर-संवेदनशील)",
      reasonHint: "कृपया यहाँ संवेदनशील निदान, रिपोर्ट या प्रिस्क्रिप्शन न लिखें।",
      consentContact:
        "मैं इस अपॉइंटमेंट अनुरोध के संबंध में अस्पताल रिसेप्शन से संपर्क की सहमति देता/देती हूँ।",
      consentMarketing: "वैकल्पिक: अस्पताल के स्वास्थ्य शिविर और सूचनाएं प्राप्त करें।",
      submit: "अपॉइंटमेंट अनुरोध भेजें",
      submitting: "अनुरोध भेजा जा रहा है...",
      pendingNote:
        "आपका अनुरोध अभी कन्फ़र्म नहीं हुआ है। रिसेप्शन समीक्षा के बाद आपसे संपर्क करेगा।",
      refLabel: "संदर्भ संख्या",
      statusLabel: "वर्तमान स्थिति",
    },
    statusLabels: {
      pending_review: "रिसेप्शन समीक्षा लंबित",
      contacted: "डेस्क द्वारा संपर्क किया गया",
      confirmed: "पुष्ट (Confirmed)",
      reschedule_requested: "पुनर्निर्धारण अनुरोधित",
      cancelled: "रद्द",
      completed: "पूर्ण",
    },
    footer: {
      tagline: "Xalveriq द्वारा स्मार्ट हेल्थकेयर वेबसाइट, रोगी अनुभव और ऑटोमेशन।",
      quickLinks: "एक्सप्लोर करें",
      patientDesk: "रोगी सहायता",
      legal: "गोपनीयता और मानक",
      privacy: "गोपनीयता नीति",
      reduceMotion: "एनीमेशन कम करें",
      rights: "सर्वाधिकार सुरक्षित। यह एक डेमो प्रस्तुति है।",
    },
  },
  mr: {
    localeLabel: "मराठी",
    draftNotice: "मशीन-अनुवादित मसुदा — प्रकाशनापूर्वी मानवी तपासणी आवश्यक.",
    nav: {
      home: "मुख्यपृष्ठ",
      about: "आमच्याबद्दल",
      departments: "विभाग",
      doctors: "डॉक्टर",
      facilities: "सुविधा",
      pharmacy: "फार्मसी",
      appointments: "अपॉइंटमेंट",
      contact: "संपर्क",
      admin: "ॲडमिन",
      bookNow: "अपॉइंटमेंट बुक करा",
    },
    hero: {
      badge: "झॅलव्हेरिक हेल्थकेअर इंटेलिजन्स",
      title: "आरोग्यसेवा, स्मार्ट उद्यासाठी नव्याने घडवलेली.",
      subtitle:
        "प्रगत सुविधा, तज्ज्ञ डॉक्टर आणि स्मार्ट रुग्ण सेवांद्वारे आधुनिक आरोग्यसेवेचा अनुभव घ्या.",
      ctaPrimary: "अपॉइंटमेंट बुक करा",
      ctaSecondary: "रुग्णालय पहा",
      ctaTertiary: "डॉक्टर शोधा",
      stat1Label: "संरचित वैद्यकीय विभाग",
      stat2Label: "स्मार्ट फार्मसी शोध",
      stat3Label: "रिसेप्शन-पडताळलेली बुकिंग",
      fallbackNote: "प्रात्यक्षिक डेमो मोड — नमुना रुग्णालय माहिती",
    },
    sections: {
      specialitiesTitle: "वैद्यकीय विभाग व विशेषता",
      specialitiesSub:
        "रुग्णांना योग्य विभागाकडे नेणारी व सत्यापित तज्ज्ञ सेवेसाठी तयार रचना.",
      doctorsTitle: "आमचे डॉक्टर व तज्ज्ञ",
      doctorsSub:
        "मंजुरीनंतर डॉक्टरांची पात्रता व सल्लामसलत वेळा कशा दिसतील हे दर्शविणारे नमुना प्रोफाइल.",
      facilitiesTitle: "प्रगत वैद्यकीय सुविधा",
      facilitiesSub: "शांत, स्वच्छ व रुग्ण-प्रथम आधुनिक पायाभूत सुविधा.",
      pharmacyTitle: "फार्मसी डिस्कव्हरी",
      pharmacySub:
        "औषध उपलब्धता शोध, घटक माहिती आणि काउंटर QR पोस्टर.",
      appointmentTitle: "अपॉइंटमेंट विनंती कक्ष",
      appointmentSub:
        "तुमचा विभाग, डॉक्टर, तारीख आणि वेळ निवडा. रिसेप्शन तपासणीनंतरच बुकिंग निश्चित होईल.",
      faqTitle: "नेहमी विचारले जाणारे प्रश्न",
      contactTitle: "संपर्क व पत्ता",
      emergencyBanner:
        "तातडीच्या वैद्यकीय परिस्थितीत ऑनलाइन फॉर्मची वाट पाहू नका. त्वरित 108 / 112 वर कॉल करा.",
      viewAll: "सर्व पहा",
      learnMore: "अधिक वाचा",
    },
    appointmentForm: {
      patientName: "रुग्णाचे पूर्ण नाव",
      phone: "संपर्क / व्हॉट्सॲप क्रमांक",
      email: "ईमेल (ऐच्छिक)",
      department: "विभाग निवडा",
      doctor: "डॉक्टर निवडा (ऐच्छिक)",
      date: "पसंतीची तारीख",
      time: "पसंतीची वेळ",
      branch: "शाखा / परिसर",
      reason: "भेटीचे कारण (ऐच्छिक, गैर-संवेदनशील)",
      reasonHint: "कृपया संवेदनशील निदान, अहवाल किंवा प्रिस्क्रिप्शन येथे लिहू नका.",
      consentContact:
        "या अपॉइंटमेंट विनंतीसाठी रुग्णालय रिसेप्शनने माझ्याशी संपर्क साधावा यासाठी माझी संमती आहे.",
      consentMarketing: "ऐच्छिक: आरोग्य शिबिरांची व रुग्णालयाची माहिती मिळवा.",
      submit: "अपॉइंटमेंट विनंती पाठवा",
      submitting: "विनंती पाठवली जात आहे...",
      pendingNote:
        "तुमची विनंती अद्याप निश्चित झालेली नाही. रिसेप्शन तपासणीनंतर तुमच्याशी संपर्क साधेल.",
      refLabel: "संदर्भ क्रमांक",
      statusLabel: "सध्याची स्थिती",
    },
    statusLabels: {
      pending_review: "रिसेप्शन तपासणी प्रलंबित",
      contacted: "डेस्ककडून संपर्क झाला",
      confirmed: "निश्चित (Confirmed)",
      reschedule_requested: "वेळ बदलण्याची विनंती",
      cancelled: "रद्द",
      completed: "पूर्ण",
    },
    footer: {
      tagline: "Xalveriq द्वारे स्मार्ट हेल्थकेअर वेबसाइट्स, रुग्ण अनुभव आणि ऑटोमेशन.",
      quickLinks: "एक्सप्लोर करा",
      patientDesk: "रुग्ण सहाय्य",
      legal: "गोपनीयता व मानके",
      privacy: "गोपनीयता धोरण",
      reduceMotion: "ॲनिमेशन कमी करा",
      rights: "सर्व हक्क राखीव. हे केवळ प्रात्यक्षिक आहे.",
    },
  },
};
