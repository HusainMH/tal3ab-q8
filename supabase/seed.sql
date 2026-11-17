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
