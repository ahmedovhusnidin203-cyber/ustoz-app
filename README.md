# Ustoz — axloqiy fikrlash mashqlari (Android ilova)

H. Ahmedovning «XXI asr falsafasida axloqiy gnoseologiyaning yangi paradigmasi» PhD tadqiqoti asosidagi amaliy ilova.

- 10 mavzu × 10 vaziyat = 100 vaziyat, har birida 10 savol (jami 1000 savol).
- Har bir javob axloqiy bilimning uch qismi boʻyicha ballanadi: tamoyil va asos (propozitsiyaviy), vaziyatni koʻrish (amaliy-vaziyatiy), hamdardlik (motivatsion).
- Natijalar Firebase serverga yuboriladi; oʻqituvchi (admin) barcha talabalar natijasini koʻradi va CSV qilib oladi.
- Internet boʻlmasa, ilova ishlayveradi; natijalar keyin yuboriladi.

## Server (Firebase) sozlash

1. console.firebase.google.com → yangi loyiha.
2. **Authentication** → Sign-in method → **Anonymous** va **Email/Password** ni yoqing.
3. Authentication → Users → **Add user**: admin emailingiz va parolingiz.
4. **Firestore Database** → Create database → Rules boʻlimiga `firestore.rules` faylidagi matnni qoʻying (`ADMIN_EMAIL` oʻrniga emailingiz) → Publish.
5. Project settings → Your apps → Web app qoʻshing → `firebaseConfig` ni `www/config.js` dagi `firebase:` oʻrniga, emailingizni `adminEmail:` ga yozing.

## APK yigʻish

`main` tarmogʻiga har bir push GitHub Actions'da APK yigʻadi: Actions → «APK yigʻish» → Artifacts → `ustoz-apk`.

## Tuzilma

- `www/questions.js` — vaziyatlar va savol turlari
- `www/app.js` — ilova
- `src/fb.js` — server bilan ishlash (yigʻilib `www/fb.js` boʻladi)
