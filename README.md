# জাকির | ব্যক্তিগত পোর্টফোলিও

আস-সালামু আলাইকুম! বাংলা ও ইংরেজিতে তৈরি একটি প্রফেশনাল **মাল্টি-পেজ** ব্যক্তিগত পোর্টফোলিও ওয়েবসাইট। সম্পূর্ণ স্ট্যাটিক (HTML/CSS/JS) এবং ফ্রি টুলসে নির্মিত — কোনো পেইড API বা কী প্রয়োজন নেই।

## পেজসমূহ
| পেজ | বিষয় |
| --- | --- |
| `index.html` | হোম: হিরো, ডেমো ভিডিও/ফটো, স্ট্যাটস, ফিচার্ড প্রজেক্ট |
| `about.html` | পরিচয়, টাইমলাইন ও ডেমো গ্যালারি |
| `skills.html` | স্কিল প্রগ্রেস বার ও টেক স্ট্যাক |
| `projects.html` | ফিল্টারযুক্ত প্রজেক্ট গ্রিড ও ভিডিও শোকেস |
| `testimonials.html` | প্রশংসা ও রেটিং |
| `faq.html` | সার্চযুক্ত প্রশ্নোত্তর |
| `contact.html` | যোগাযোগ ফর্ম, নিউজলেটার ও সিভি |

আলাদা ডেমো পেজ: `udvash-branch-maps.html` (১৩৮টি শাখার ম্যাপ লিংক), `cag-demo-form.html` (ফর্ম ডেমো)।

## ফিচার
- দ্বিভাষিক (বাংলা / ইংরেজি) ও ডার্ক/লাইট মোড — পছন্দ ব্রাউজারে সংরক্ষিত (`Ctrl + D`)
- ডেমো ভিডিও (`assets/video/demo-showcase.mp4`) ও ফ্রি স্টক/AI ডেমো ফটো (`assets/img/`)
- স্ক্রল প্রগ্রেস, ব্যাক-টু-টপ, রিভিল অ্যানিমেশন, কাউন্টার, প্রজেক্ট ফিল্টার, FAQ সার্চ
- মোবাইল ড্রয়ার, কুকিজ কনসেন্ট, প্রিন্ট-ফ্রেন্ডলি স্টাইল, সালামসমৃদ্ধ কনটেন্ট

## চালু করার উপায়
```powershell
cd "C:\Users\User\Documents\Default Project"
python -m http.server 8000
```
তারপর ব্রাউজারে খুলুন: **http://localhost:8000**  
অথবা সরাসরি `index.html` খুললেও সব পেজ ও লিংক কাজ করবে।

## মিডিয়া ও পেজ পুনরায় তৈরি
```powershell
python assets/fetch_stock.py   # ফ্রি র‍্যান্ডম স্টক ছবি (picsum.photos)
python assets/make_media.py    # গ্রেডেড ছবি + ৮ সেকেন্ডের MP4 (imageio-ffmpeg)
python assets/build_pages.py   # শেয়ার্ড হেডার/ফুটার থেকে ৭টি HTML পেজ
python assets/verify_site.py   # লিংক ও i18n যাচাই
```

## মিডিয়া উৎস
- স্টক ছবি: [picsum.photos](https://picsum.photos) (Unsplash লাইসেন্স) — লোকালে ডাউনলোড করা
- AI ডেমো ছবি: লোকাল/ফ্রি জেনারেশন (`demo-generated-image*.png`)
- ভিডিও: Python + Pillow + `imageio-ffmpeg` দিয়ে সম্পূর্ণ লোকালে তৈরি

## গিটহাব
[github.com/2zakir2/personal-website](https://github.com/2zakir2/personal-website)
