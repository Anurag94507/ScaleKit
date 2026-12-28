"""Train a small 2-hidden-layer intent classifier on curated fictional examples.
Offline training, no visitor personal data, no model API or GPU required.
Run: python scripts/train-intent.py (requires numpy).
"""
import json, re, unicodedata
from pathlib import Path
import numpy as np

# Training and evaluation are deliberately distinct phrasings.
DATA = {
"website": ("website needed|design a responsive site|business homepage|build landing page|web development company|website banwa do|mujhe site chahiye|online presence banana hai|नई वेबसाइट चाहिए|व्यवसाय की साइट बनाओ|website redesign|make my company site|corporate web design", "can you redesign our business website|professional website banani hai|वेब पेज बनवाना है"),
"app": ("build mobile app|android application|ios app development|customer mobile software|develop native app|app banwana hai|android ios dono chahiye|mobile application banana|मोबाइल ऐप चाहिए|एंड्रॉइड एप बनाएं|phone app for customers|play store application|mobile product", "need an app for phones|mobile app develop karoge|आईओएस ऐप बनवाना है"),
"ads": ("meta ads|facebook campaign|instagram advertising|paid marketing|google ads|run paid media|ad chalao|meta campaign banwao|facebook par ads chahiye|मेटा ऐड चलाना है|इंस्टाग्राम विज्ञापन|paid campaign management|ad creative testing", "manage facebook and instagram ads|meta ads ka campaign|फेसबुक विज्ञापन चलाएं"),
"leads": ("lead generation|get qualified inquiries|customer acquisition funnel|convert more enquiries|generate prospects|leads chahiye|customer enquiry badhao|sales leads lana hai|ग्राहक लीड चाहिए|लीड जनरेशन|crm follow up|sales funnel management|capture qualified leads", "how to get more qualified leads|business leads kaise milenge|लीड बढ़ाना है"),
"seo": ("seo optimisation|search engine ranking|google organic search|website search visibility|technical seo audit|google par rank|seo karwana hai|search result me aana|सर्च इंजन ऑप्टिमाइजेशन|गूगल रैंकिंग|organic traffic|improve google visibility|search indexing", "improve organic google search ranking|SEO se traffic badhao|गूगल पर वेबसाइट दिखाना"),
"automation": ("automation workflow|automate repeated work|ai chatbot|smart crm erp|workflow integration|automatic followup|automation chahiye|ai assistant banana|kaam automate karo|ऑटोमेशन चाहिए|एआई चैटबॉट|automated dashboard|connect business systems", "need workflow automation and ai|business automate karna hai|एआई सहायक बनाएं"),
"branding": ("brand identity|make logo|brand guidelines|visual identity|graphic design|logo banwao|branding chahiye|business ki pehchan|ब्रांडिंग चाहिए|लोगो बनाना है|brand colors|design identity system|brand style", "design a logo and brand identity|logo aur branding banwani hai|ब्रांड पहचान बनाओ"),
"creative": ("video production|edit reels|creative advertising|short film|ad video shoot|reel banana|video editing chahiye|ad ke liye video|वीडियो बनाना है|रील एडिटिंग|social video content|promotional film|campaign creative", "produce promotional videos|reels video bana do|प्रमोशनल वीडियो चाहिए"),
"commerce": ("online store|ecommerce shop|shopping cart|product catalogue|sell products online|dukan online karo|online shopping website|product bechna hai|ऑनलाइन दुकान|ई कॉमर्स स्टोर|checkout and payment|shopify store|digital storefront", "make an ecommerce store|online dukan banani hai|प्रोडक्ट ऑनलाइन बेचें"),
"pharmacy": ("medical store demo|pharmacy platform|medicine inventory|prescription queue|pharmacy pos|medical billing|dawai ki dukan|medical store ka software|medicine stock manage|फार्मेसी डेमो|मेडिकल स्टोर बिलिंग|medical store management|MediNova pharmacy", "show medinova medical shop demo|pharmacy ke liye billing software|दवा दुकान का डेमो"),
"college": ("college website demo|university admissions|student portal|college erp|faculty attendance|Aurevia university|college ka demo|admission management chahiye|students ka portal|कॉलेज वेबसाइट|विश्वविद्यालय प्रवेश|marks attendance system|campus erp", "university college demo with admissions|college ke liye student portal|कॉलेज का ईआरपी"),
"pricing": ("how much does it cost|price for project|budget estimate|give quotation|what are charges|kitna kharcha hoga|price batao|budget kya hai|कितना खर्च होगा|कीमत बताएं|project pricing|rates and quotation|estimate project cost", "what is your pricing|kitne paise lagenge|बजट कितना होगा"),
"human": ("talk to your team|call me back|contact Anurag|speak with a person|book consultation|human support|anurag se baat|callback chahiye|team se contact|कॉल करना है|टीम से बात|schedule a call|contact team leader", "can I speak to Anurag Mishra|mujhe callback chahiye|इंसान से बात करना है"),
"services": ("what do you offer|list your services|what can scalekit do|what services available|tell about company|aap kya karte ho|kaunsi services hain|scalekit kya hai|आप क्या करते हैं|सेवाएं बताएं|what does your studio do|tell me your capabilities|show services", "which services do you provide|scalekit ki services batao|आपकी सेवाएँ कौन सी हैं"),
"process": ("how do projects work|what is your process|development timeline|how long does it take|project workflow|kaise kaam karte|kitna samay lagega|process batao|प्रक्रिया क्या है|समय कितना लगेगा|project phases|explain steps|how do we start", "explain project timeline and process|project kaise shuru hoga|काम कैसे होता है"),
"unknown": ("weather tomorrow|football score|recipe for soup|movie recommendations|solve maths|capital of France|cricket match|khana banana|आज मौसम|मेरी परीक्षा|travel train timetable|random gibberish|tell me a joke", "who won the cricket match|aaj ka mausam kya hai|खाना बनाने की विधि")
}
D=384
def features(s):
    s=unicodedata.normalize("NFKC",s).lower()
    s="".join(c if c.isalnum() or unicodedata.category(c).startswith("M") else " " for c in s)
    s=" "+" ".join(s.split())+" "
    v=np.zeros(D)
    for n in (2,3,4):
        for i in range(len(s)-n+1):
            h=2166136261
            for c in s[i:i+n]: h=((h^ord(c))*16777619)&0xffffffff
            v[h%D]+=1
    return v/max(np.linalg.norm(v),1)
labels=list(DATA)
train=[(q,i) for i,(tr,te) in enumerate(DATA.values()) for q in tr.split("|")]
test=[(q,i) for i,(tr,te) in enumerate(DATA.values()) for q in te.split("|")]
X=np.array([features(q) for q,i in train]); Y=np.eye(len(labels))[[i for q,i in train]]
T=np.array([features(q) for q,i in test]); truth=np.array([i for q,i in test])
rng=np.random.default_rng(44)
sizes=[D,48,24,len(labels)]
weights=[rng.normal(0,np.sqrt(2/a),(a,b)) for a,b in zip(sizes,sizes[1:])]
bias=[np.zeros(b) for b in sizes[1:]]
def forward(x):
    h=[x]
    for w,b in zip(weights[:-1],bias[:-1]): h.append(np.maximum(h[-1]@w+b,0))
    z=h[-1]@weights[-1]+bias[-1]; z-=z.max(axis=1,keepdims=True)
    p=np.exp(z); p/=p.sum(axis=1,keepdims=True)
    return h,p
for epoch in range(360):
    for ids in np.array_split(rng.permutation(len(X)),8):
        h,p=forward(X[ids]); dz=(p-Y[ids])/len(ids)
        for k in range(2,-1,-1):
            dw=h[k].T@dz + .0003*weights[k]; db=dz.sum(axis=0)
            prev=(dz@weights[k].T)*(h[k]>0) if k else None
            weights[k]-=.10*dw; bias[k]-=.10*db
            if k: dz=prev
p=forward(T)[1]; pred=p.argmax(1); conf=p.max(1); accept=(conf>=.85)&((np.sort(p,axis=1)[:,-1]-np.sort(p,axis=1)[:,-2])>=.30)&(pred!=labels.index("unknown"))
metrics={"training_examples":len(train),"evaluation_examples":len(test),"evaluation_accuracy":round(float((pred==truth).mean()),3),"accepted_examples":int(accept.sum()),"accepted_accuracy":round(float((pred[accept]==truth[accept]).mean()),3) if accept.any() else None,"confidence_threshold":.85,"margin_threshold":.30}
out={"labels":labels,"dimension":D,"weights":[w.round(5).tolist() for w in weights],"biases":[b.round(5).tolist() for b in bias],"metrics":metrics}
Path("lib/chat/intent-model.json").write_text(json.dumps(out,separators=(",",":")))
print(json.dumps(metrics,indent=2))
