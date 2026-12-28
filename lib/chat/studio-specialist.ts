import type { ChatLang } from './types';

type Answer = [string,string,string];
const answers: Record<string, Answer> = {
  website: ['We build responsive business websites with custom design, enquiry forms, analytics and optional CMS. What industry is your business in?', 'हम कस्टम डिज़ाइन, मोबाइल-अनुकूल वेबसाइट, संपर्क फॉर्म और एनालिटिक्स बनाते हैं। आपका व्यवसाय किस क्षेत्र में है?', 'Hum responsive business websites, custom design, enquiry forms aur analytics banate hain. Aapka business kis industry mein hai?'],
  app: ['We design and build Android and iOS apps with API integration, customer portals and business workflows. Who will use your app and what should it do?', 'हम Android और iOS ऐप, API और ग्राहक पोर्टल बनाते हैं। ऐप कौन इस्तेमाल करेगा और उसका मुख्य काम क्या होगा?', 'Hum Android aur iOS apps, API integration aur customer portals banate hain. App ka main purpose kya hai?'],
  ads: ['Our Meta Ads service includes campaign strategy, creative testing, audience planning and measurement. What product or service do you want to promote?', 'हम Meta Ads की रणनीति, क्रिएटिव टेस्टिंग और परिणाम मापन करते हैं। आप क्या प्रमोट करना चाहते हैं?', 'Hum Meta Ads strategy, creatives, audience testing aur reporting manage karte hain. Aap kya promote karna chahte hain?'],
  pharmacy: ['Explore MediNova at /demos/medinova/. It demonstrates a pharmacy website, catalogue, prescription review queue, batch stock and GST billing/POS. It is a concept, not a real pharmacy. Do you need a storefront, inventory software or both?', 'MediNova डेमो /demos/medinova/ में वेबसाइट, मेडिकल कैटलॉग, बैच स्टॉक और GST बिलिंग दिखाता है। यह सिर्फ डेमो है। आपको स्टोरफ्रंट चाहिए या मैनेजमेंट सिस्टम?', 'MediNova demo /demos/medinova/ mein storefront, prescription review, batch stock aur GST billing dikhata hai. Ye concept hai. Aapko website chahiye ya inventory/POS bhi?'],
  college: ['Explore Aurevia at /demos/aurevia/. It demonstrates a campus website, admissions, student portal, faculty attendance and college ERP. Which of these modules does your institution need?', 'Aurevia डेमो /demos/aurevia/ में कॉलेज वेबसाइट, प्रवेश, छात्र पोर्टल, अटेंडेंस और ERP दिखते हैं। आपको कौन से मॉड्यूल चाहिए?', 'Aurevia demo /demos/aurevia/ mein college website, admissions, student portal, faculty attendance aur ERP hai. Aapko kaunse modules chahiye?'],
  seo: ['We improve technical SEO, content structure, indexing and clear search-focused pages. Search rankings cannot be guaranteed. Do you already have a website?', 'हम तकनीकी SEO, इंडेक्सिंग और उपयोगी कंटेंट पर काम करते हैं। रैंकिंग की गारंटी नहीं है। क्या आपकी वेबसाइट पहले से है?', 'Hum technical SEO, indexing aur relevant content par kaam karte hain. Ranking ki guarantee nahi hoti. Aapki website already hai?'],
  automation: ['We can connect enquiry capture, CRM, reporting and repetitive workflows, including AI assistants with human review. What repeated task would you like to automate?', 'हम CRM, संपर्क फॉर्म, रिपोर्टिंग और AI सहायकों के साथ काम स्वचालित करते हैं। कौन सा काम बार-बार करना पड़ता है?', 'Hum CRM, enquiries, reporting aur AI assistant ke workflows automate kar sakte hain. Kaunsa repetitive kaam automate karna hai?'],
  branding: ['We create brand identity, logo systems, visual guidelines and consistent digital assets. Is this a new brand or a redesign?', 'हम लोगो, ब्रांड पहचान और विज़ुअल गाइडलाइन बनाते हैं। नया ब्रांड है या रीडिज़ाइन?', 'Hum logo, brand identity aur visual guidelines banate hain. Naya brand hai ya redesign?'],
  creative: ['Our creative work covers campaign concepts, short-form videos, reels and ad creatives. What platform and audience are you targeting?', 'हम वीडियो, रील और विज्ञापन क्रिएटिव की योजना बनाते हैं। आपका प्लेटफॉर्म और ऑडियंस कौन है?', 'Hum campaign concepts, reels, short videos aur ad creatives plan karte hain. Target platform aur audience kya hai?'],
  commerce: ['We build online storefronts, catalogues, carts, checkout and order management. How many products do you plan to sell?', 'हम ऑनलाइन स्टोर, कैटलॉग, कार्ट और ऑर्डर मैनेजमेंट बनाते हैं। कितने प्रोडक्ट बेचने हैं?', 'Hum online store, catalogue, cart, checkout aur order management banate hain. Kitne products sell karne hain?'],
  leads: ['We combine offer design, ads, landing pages and enquiry tracking to help qualify leads. What would count as a qualified enquiry for you?', 'हम ऑफर, विज्ञापन, लैंडिंग पेज और लीड ट्रैकिंग को जोड़ते हैं। आपके लिए योग्य ग्राहक कौन है?', 'Hum offer, ads, landing pages aur lead tracking connect karte hain. Aapke liye qualified lead ka matlab kya hai?']
};
export function specialistAnswer(intent:string,lang:ChatLang) {
  return answers[intent]?.[lang==='hi'?1:lang==='hinglish'?2:0] ?? null;
}

// Explicit domains take precedence over generic website or app wording.
export function specialtyIntent(text:string):string|null {
  const rules:[string,RegExp][]=[
    ['pricing',/\b(price|pricing|cost|budget|quotation|charges?|kitna|kharcha)\b|कीमत|बजट|खर्च/i],
    ['pharmacy',/medinova|pharmacy|medical store|medicine inventory|medical billing|dawai|फार्मेसी|मेडिकल स्टोर|दवा दुकान/i],
    ['college',/aurevia|college|university|student portal|campus erp|कॉलेज|विश्वविद्यालय|छात्र पोर्टल/i],
    ['seo',/\bseo\b|search engine|google ranking|organic traffic|सर्च इंजन|गूगल रैंकिंग/i],
    ['automation',/automation|automate|ai assistant|chatbot|crm|erp|ऑटोमेशन|चैटबॉट/i],
    ['branding',/branding|brand identity|\blogo\b|ब्रांडिंग|लोगो/i],
    ['commerce',/e-?commerce|online store|online dukan|shopping cart|ऑनलाइन दुकान/i]
  ];
  return rules.find(([,p])=>p.test(text))?.[0]??null;
}
