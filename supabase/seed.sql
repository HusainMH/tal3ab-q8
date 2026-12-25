-- Starter data: Kuwait's launch areas (PRD §10 — Hawalli & Salmiya first, then the south).
-- Add more areas any time; the app reads them from this table.
insert into areas (governorate_en, governorate_ar, name_en, name_ar) values
  ('Hawalli',        'حولي',          'Salmiya',          'السالمية'),
  ('Hawalli',        'حولي',          'Hawalli',          'حولي'),
  ('Hawalli',        'حولي',          'Jabriya',          'الجابرية'),
  ('Hawalli',        'حولي',          'Mishref',          'مشرف'),
  ('Hawalli',        'حولي',          'Bayan',            'بيان'),
  ('Hawalli',        'حولي',          'Rumaithiya',       'الرميثية'),
  ('Capital',        'العاصمة',        'Kuwait City',      'مدينة الكويت'),
  ('Capital',        'العاصمة',        'Shuwaikh',         'الشويخ'),
  ('Capital',        'العاصمة',        'Kaifan',           'كيفان'),
  ('Farwaniya',      'الفروانية',      'Farwaniya',        'الفروانية'),
  ('Farwaniya',      'الفروانية',      'Khaitan',          'خيطان'),
  ('Mubarak Al-Kabeer', 'مبارك الكبير', 'Sabah Al-Salem',   'صباح السالم'),
  ('Mubarak Al-Kabeer', 'مبارك الكبير', 'Messila',          'المسيلة'),
  ('Ahmadi',         'الأحمدي',        'Fintas',           'الفنطاس'),
  ('Ahmadi',         'الأحمدي',        'Mahboula',         'المهبولة'),
  ('Ahmadi',         'الأحمدي',        'Abu Halifa',       'أبو حليفة'),
  ('Ahmadi',         'الأحمدي',        'Mangaf',           'المنقف'),
  ('Ahmadi',         'الأحمدي',        'Sabah Al-Ahmad',   'صباح الأحمد'),
  ('Ahmadi',         'الأحمدي',        'Al-Khiran',        'الخيران'),
  ('Jahra',          'الجهراء',        'Jahra',            'الجهراء')
on conflict do nothing;

-- ── Directory samples (Phase 1) ──
-- FICTIONAL demo listings, clearly marked "(مثال)" / "(Sample)" and is_sample = true,
-- so the directory isn't empty before the team adds real clubs. No real contact details.
-- Delete them any time:  delete from listings where is_sample;
insert into listings (slug, category, name_ar, name_en, description_ar, description_en, sports, audiences,
                      min_age, max_age, area_id, hours_ar, hours_en, price_note_ar, price_note_en,
                      verified, featured, status, is_sample) values
  ('sample-seafront-club', 'club', 'نادي الواجهة الرياضي (مثال)', 'Seafront Sports Club (Sample)',
   'نادي عائلي فيه مسبح وملاعب تنس وصالة لياقة.', 'A family club with a pool, tennis courts and a gym.',
   '{swimming,tennis,fitness}', '{family,men,women,kids}', null, null,
   (select id from areas where name_en = 'Salmiya'), 'يومياً ٦ ص – ١١ م', 'Daily 6 AM – 11 PM',
   'اشتراك شهري للعائلة', 'Monthly family membership', true, true, 'published', true),
  ('sample-stars-football-academy', 'academy', 'أكاديمية النجوم لكرة القدم (مثال)', 'Stars Football Academy (Sample)',
   'تدريب كرة قدم للأولاد بمدربين معتمدين، ومجموعات حسب العمر.', 'Football coaching for boys with certified coaches, grouped by age.',
   '{football}', '{kids}', 5, 14,
   (select id from areas where name_en = 'Jabriya'), 'الأحد – الخميس ٤ – ٨ م', 'Sun – Thu 4 – 8 PM',
   'يبدأ من ٢٥ د.ك بالشهر', 'From 25 KWD / month', true, false, 'published', true),
  ('sample-falcons-girls-football', 'academy', 'أكاديمية الصقور لكرة القدم للبنات (مثال)', 'Falcons Girls Football Academy (Sample)',
   'تدريب كرة قدم للبنات في بيئة خاصة ومريحة.', 'Football training for girls in a private, comfortable setting.',
   '{football}', '{kids,women}', 6, 16,
   (select id from areas where name_en = 'Sabah Al-Salem'), 'السبت والثلاثاء ٥ – ٧ م', 'Sat & Tue 5 – 7 PM',
   null, null, false, false, 'published', true),
  ('sample-gulf-padel-academy', 'academy', 'أكاديمية بادل الخليج (مثال)', 'Gulf Padel Academy (Sample)',
   'دروس بادل للمبتدئين والمتقدمين، فردي أو مجموعات.', 'Padel lessons for beginners and advanced players, private or group.',
   '{padel}', '{men,women,kids}', 8, null,
   (select id from areas where name_en = 'Mishref'), 'يومياً ٣ م – ١٢ ص', 'Daily 3 PM – 12 AM',
   'حصة خاصة من ١٥ د.ك', 'Private lesson from 15 KWD', true, false, 'published', true),
  ('sample-power-box-crossfit', 'crossfit', 'باور بوكس كروسفت (مثال)', 'Power Box CrossFit (Sample)',
   'تمارين كروسفت جماعية بإشراف مدربين، لكل المستويات.', 'Coached group CrossFit classes for every level.',
   '{crossfit,fitness}', '{men,women}', 16, null,
   (select id from areas where name_en = 'Shuwaikh'), 'حصص من ٥ ص لين ١٠ م', 'Classes 5 AM – 10 PM',
   null, null, false, true, 'published', true),
  ('sample-samurai-dojo', 'martial_arts', 'دوجو الساموراي للفنون القتالية (مثال)', 'Samurai Martial Arts Dojo (Sample)',
   'كاراتيه وجوجيتسو للأطفال والكبار، مع أحزمة واختبارات.', 'Karate and jiu-jitsu for kids and adults, with belts and gradings.',
   '{karate,jiujitsu}', '{kids,men}', 5, null,
   (select id from areas where name_en = 'Hawalli'), 'الأحد – الخميس ٤ – ٩ م', 'Sun – Thu 4 – 9 PM',
   null, null, true, false, 'published', true),
  ('sample-ladies-fitness-studio', 'gym', 'استوديو لياقة السيدات (مثال)', 'Ladies Fitness Studio (Sample)',
   'صالة لياقة للسيدات فقط، فيها حصص يوغا وتمارين قوة.', 'A women-only gym with yoga and strength classes.',
   '{fitness,yoga}', '{women}', 16, null,
   (select id from areas where name_en = 'Rumaithiya'), 'يومياً ٧ ص – ١٠ م', 'Daily 7 AM – 10 PM',
   null, null, false, false, 'published', true),
  ('sample-coach-salem-swimming', 'coach', 'الكابتن سالم — مدرب سباحة (مثال)', 'Coach Salem — Swimming (Sample)',
   'تعليم سباحة للأطفال والكبار، حصص خاصة.', 'Swimming lessons for kids and adults, private sessions.',
   '{swimming}', '{kids,men,family}', 4, null,
   (select id from areas where name_en = 'Bayan'), 'بالموعد', 'By appointment',
   'الحصة من ١٠ د.ك', 'From 10 KWD / session', false, false, 'published', true),
  ('sample-coach-noura-fitness', 'coach', 'الكابتنة نورة — مدربة لياقة (مثال)', 'Coach Noura — Fitness (Sample)',
   'تدريب شخصي للسيدات: لياقة وتخسيس وتقوية.', 'Personal training for women: fitness, weight loss and strength.',
   '{fitness}', '{women}', 16, null,
   (select id from areas where name_en = 'Salmiya'), 'بالموعد', 'By appointment',
   null, null, true, false, 'published', true)
on conflict (slug) do nothing;

-- Ready-made court-booking websites (the team can add more in the booking_links table).
insert into booking_links (name_ar, name_en, url, sports, sort)
select 'بلايتوميك', 'Playtomic', 'https://playtomic.com', '{padel,tennis,football}', 1
where not exists (select 1 from booking_links where url = 'https://playtomic.com');
