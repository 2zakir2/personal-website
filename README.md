# জাকির | ব্যক্তিগত পোর্টফোলিও

আস-সালামু আলাইকুম! বাংলা ও ইংরেজিতে তৈরি একটি প্রফেশনাল **মাল্টি-পেজ** ব্যক্তিগত পোর্টফোলিও ওয়েবসাইট। সম্পূর্ণ স্ট্যাটিক (HTML/CSS/JS) এবং সম্পূর্ণ ফ্রি টুলসে নির্মিত — কোনো পেইড API বা কী প্রয়োজন নেই।

## পেজসমূহ

### মূল ৭ পেজ (রুট)
| পেজ | বিষয় |
| --- | --- |
| `index.html` | হোম: সালাম, ডেমো ভিডিও/ফটো, স্ট্যাটস, নতুন ফিচার, ফিচার্ড প্রজেক্ট |
| `about.html` | পরিচয়, টাইমলাইন ও ডেমো গ্যালারি |
| `skills.html` | স্কিল প্রগ্রেস বার ও টেক স্ট্যাক |
| `projects.html` | ফিল্টারযুক্ত প্রজেক্ট গ্রিড ও ভিডিও শোকেস |
| `testimonials.html` | প্রশংসা ও রেটিং |
| `faq.html` | সার্চযুক্ত প্রশ্নোত্তর |
| `contact.html` | যোগাযোগ ফর্ম, নিউজলেটার ও সিভি |

আলাদা ডেমো পেজ: `udvash-branch-maps.html` (১৩৮টি শাখার ম্যাপ লিংক), `cag-demo-form.html` (ফর্ম ডেমো, কখনো জমা দেওয়া হয়নি)।

### নতুন ফিচার (সাবফোল্ডারে)
| ফোল্ডার | বিষয় |
| --- | --- |
| `quran/` | **আল-কুরআন করীম — ১১৪ সুরা**: আরবি উসমানী, আনুমানিক বাংলা ফোনেটিক উচ্চারণ, মুহিউদ্দীন খানের বাংলা অনুবাদ, আয়াতভিত্তিক ও পুরো সুরার অডিও, কারি নির্বাচন, সুরা খোঁজা |
| `gallery/` | **ফটো গ্যালারি + লাইটবক্স**: ৩০টি ফ্রি র‍্যান্ডম স্টক ছবি, ক্যাটাগরি ফিল্টার, শাফেল, জুম/ডাউনলোড |
| `blog/` | **ব্লগ ও গাইড**: ৪টি দ্বিভাষিক লেখা (`blog/posts/`) |
| `projects/` | **প্রজেক্ট ডিটেইল**: ৬টি কেস স্টাডি (সমস্যা · সমাধান · ফলাফল) |

## ফিচার
- দ্বিভাষিক (বাংলা / ইংরেজি) ও ডার্ক/লাইট মোড — পছন্দ ব্রাউজারে সংরক্ষিত (`Ctrl + D`)
- **সাইট-ওয়াইড অফলাইন সার্চ** (`🔍` বা `Ctrl + K`) — সব পেজ, পোস্ট, প্রজেক্ট ও FAQ জুড়ে
- **PWA + অফলাইন**: `manifest.json` ও `sw.js` দিয়ে অ্যাপ হিসেবে ইনস্টলযোগ্য; দেখা পেজ/সুরা/অডিও ক্যাশে হয়
- **SEO**: প্রতিটি পেজে OG/Twitter মেটা, `sitemap.xml`, `robots.txt`, সেমান্টিক HTML
- ডেমো ভিডিও (`assets/video/demo-showcase.mp4`) ও ফ্রি স্টক/AI ডেমো ফটো (`assets/img/`, `gallery/img/`)
- স্ক্রল প্রগ্রেস, ব্যাক-টু-টপ, রিভিল অ্যানিমেশন, কাউন্টার, প্রজেক্ট ফিল্টার, FAQ সার্চ
- মোবাইল ড্রয়ার, কুকিজ কনসেন্ট, প্রিন্ট-ফ্রেন্ডলি স্টাইল, সালামসমৃদ্ধ কনটেন্ট

## চালু করার উপায়
```powershell
cd "C:\Users\User\Documents\Default Project"
python -m http.server 8000
```
তারপর ব্রাউজারে খুলুন: **http://localhost:8000**  
অথবা সরাসরি `index.html` ডাবল-ক্লিক করলেও সব পেজ ও লিংক কাজ করবে — **কুরআনের ১১৪টি সূরার তালিকা ও বাংলা উচ্চারণও সার্ভার ছাড়াই (`file://` মোডে)** লোড হয় (`quran/data/surahs-data.js` ও `bn-translit.js` স্ক্রিপ্ট বান্ডেলের মাধ্যমে)। আরবি টেক্সট ও বাংলা অনুবাদের জন্য ইন্টারনেটে ফ্রি `api.alquran.cloud` থেকে আসে (আগে খোলা সূরা ব্রাউজার ক্যাশ থেকে অফলাইনেও দেখা যায়)।

## মিডিয়া ও পেজ পুনরায় তৈরি
```powershell
python assets/fetch_stock.py       # ফ্রি র‍্যান্ডম স্টক ছবি (picsum.photos)
python gallery/fetch_gallery.py    # গ্যালারির ৩০টি ছবি
python assets/make_media.py        # গ্রেডেড ছবি + ৮ সেকেন্ডের MP4 (imageio-ffmpeg)
python assets/make_brand_assets.py # PWA আইকন ও OG কভার
python quran/build_data.py         # ১১৪ সুরা + ৬২৩৬ আয়াতের বাংলা ফোনেটিক ডেটা
python quran/build_local_js.py     # file:// মোডের জন্য স্ক্রিপ্ট বান্ডেল (surahs-data.js, bn-translit.js)
python assets/build_pages.py       # শেয়ার্ড হেডার/ফুটার থেকে ৭টি রুট পেজ
python assets/build_extras.py      # ব্লগ ও প্রজেক্ট ডিটেইল পেজ
python assets/build_seo.py         # sitemap.xml, robots.txt, সার্চ ইনডেক্স
python assets/verify_site.py       # সব লিংক, মিডিয়া ও i18n যাচাই
```

## ফ্রি ডেটা ও মিডিয়া উৎস
- স্টক ছবি: [picsum.photos](https://picsum.photos) (Unsplash লাইসেন্স) — লোকালে ডাউনলোড করা
- AI ডেমো ছবি: লোকাল/ফ্রি জেনারেশন (`demo-generated-image*.png`)
- ভিডিও: Python + Pillow + `imageio-ffmpeg` দিয়ে সম্পূর্ণ লোকালে তৈরি
- কুরআন মেটা/অনুবাদ/অডিও: [api.alquran.cloud](https://api.alquran.cloud) (বাংলা: মুহিউদ্দীন খান), [api.quran.com](https://api.quran.com) (বাংলা সুরার নাম), [cdn.islamic.network](https://cdn.islamic.network) (মিশরী আব্দুল বাসিত / আলাফাসি ইত্যাদি) — কোনো API কী নেই
- **নোট**: বাংলা ফোনেটিক উচ্চারণ আনুমানিক; নিখুঁত তিলাওয়াতের জন্য অডিও শুনুন।

## গিটহাব
[github.com/2zakir2/personal-website](https://github.com/2zakir2/personal-website) · GitHub Pages: **https://2zakir2.github.io/personal-website/**
