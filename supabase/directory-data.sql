-- ════════════════════════════════════════════════════════════════════
-- Real directory data, approved by the owner on 25 Dec 2026.
-- Sources: Public Authority for Sport classification (government clubs),
-- areq.net, Al-Rai (new club announcements), Wikipedia (league clubs),
-- and Google Maps (private academies & gyms, searched 25 Dec 2026).
-- Contact details (WhatsApp / Instagram / hours) are added later from each
-- place's OFFICIAL account, through the team dashboard.
-- Safe to run more than once (skips rows that already exist).
-- ════════════════════════════════════════════════════════════════════

-- 1) Areas that clubs are in but weren't in the list yet
insert into areas (governorate_en, governorate_ar, name_en, name_ar) values
  ('Capital',          'العاصمة',      'Mansouriya',  'المنصورية'),
  ('Capital',          'العاصمة',      'Adailiya',    'العديلية'),
  ('Capital',          'العاصمة',      'Khaldiya',    'الخالدية'),
  ('Capital',          'العاصمة',      'Doha',        'الدوحة'),
  ('Capital',          'العاصمة',      'Faiha',       'الفيحاء'),
  ('Capital',          'العاصمة',      'Sulaibikhat', 'الصليبيخات'),
  ('Hawalli',          'حولي',         'Nuqra',       'النقرة'),
  ('Hawalli',          'حولي',         'Bidaa',       'البدع'),
  ('Farwaniya',        'الفروانية',    'Ardiya',      'العارضية'),
  ('Ahmadi',           'الأحمدي',      'Ahmadi',      'الأحمدي'),
  ('Mubarak Al-Kabeer','مبارك الكبير', 'Adan',        'العدان'),
  ('Mubarak Al-Kabeer','مبارك الكبير', 'Qurain',      'القرين')
on conflict (governorate_en, name_en) do nothing;

-- 2) Listings. Columns: slug, category, Arabic name, English name, Arabic note, English note,
--    sports, who it's for, youngest age, area (English name), verified
insert into listings (slug, category, name_ar, name_en, description_ar, description_en, sports, audiences,
                      min_age, area_id, verified, status)
select v.slug, v.category::listing_category, v.name_ar, v.name_en, v.d_ar, v.d_en, v.sports, v.aud::audience[],
       v.min_age, a.id, v.verified, 'published'
from (values
  -- ── Government comprehensive clubs (registered with the Public Authority for Sport) ──
  ('kuwait-sc', 'club', 'نادي الكويت الرياضي', 'Kuwait Sports Club', 'نادي شامل حكومي تأسس سنة ١٩٦٠، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 1960, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,swimming,athletics}'::text[], '{men,kids}', null::int, 'Kaifan', true),
  ('qadsia-sc', 'club', 'نادي القادسية الرياضي', 'Qadsia Sports Club', 'نادي شامل حكومي تأسس سنة ١٩٦٠، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 1960, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,swimming,athletics}', '{men,kids}', null, 'Hawalli', true),
  ('al-arabi-sc', 'club', 'النادي العربي الرياضي', 'Al-Arabi Sports Club', 'نادي شامل حكومي تأسس سنة ١٩٦٠، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 1960, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,swimming,athletics}', '{men,kids}', null, 'Mansouriya', true),
  ('kazma-sc', 'club', 'نادي كاظمة الرياضي', 'Kazma Sports Club', 'نادي شامل حكومي تأسس سنة ١٩٦٤، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 1964, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,swimming,athletics}', '{men,kids}', null, 'Adailiya', true),
  ('salmiya-sc', 'club', 'نادي السالمية الرياضي', 'Salmiya Sports Club', 'نادي شامل حكومي تأسس سنة ١٩٦٤، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 1964, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,swimming,athletics}', '{men,kids}', null, 'Salmiya', true),
  ('al-shabab-sc', 'club', 'نادي الشباب الرياضي', 'Al-Shabab Sports Club', 'نادي شامل حكومي تأسس سنة ١٩٦٣، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 1963, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,athletics}', '{men,kids}', null, 'Ahmadi', true),
  ('fahaheel-sc', 'club', 'نادي الفحيحيل الرياضي', 'Fahaheel Sports Club', 'نادي شامل حكومي تأسس سنة ١٩٦٤، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 1964, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,athletics}', '{men,kids}', null, 'Mangaf', true),
  ('al-tadamon-sc', 'club', 'نادي التضامن الرياضي', 'Al-Tadamon Sports Club', 'نادي شامل حكومي تأسس سنة ١٩٦٥، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 1965, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,athletics}', '{men,kids}', null, 'Farwaniya', true),
  ('al-yarmouk-sc', 'club', 'نادي اليرموك الرياضي', 'Al-Yarmouk Sports Club', 'نادي شامل حكومي تأسس سنة ١٩٦٥، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 1965, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,athletics}', '{men,kids}', null, 'Mishref', true),
  ('khaitan-sc', 'club', 'نادي خيطان الرياضي', 'Khaitan Sports Club', 'نادي شامل حكومي تأسس سنة ١٩٦٥، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 1965, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,athletics}', '{men,kids}', null, 'Khaitan', true),
  ('al-nasr-sc', 'club', 'نادي النصر الرياضي', 'Al-Nasr Sports Club', 'نادي شامل حكومي تأسس سنة ١٩٦٥، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 1965, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,athletics}', '{men,kids}', null, 'Ardiya', true),
  ('al-jahra-sc', 'club', 'نادي الجهراء الرياضي', 'Al-Jahra Sports Club', 'نادي شامل حكومي تأسس سنة ١٩٦٦، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 1966, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,athletics}', '{men,kids}', null, 'Jahra', true),
  ('al-sahel-sc', 'club', 'نادي الساحل الرياضي', 'Al-Sahel Sports Club', 'نادي شامل حكومي تأسس سنة ١٩٦٧، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 1967, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,athletics}', '{men,kids}', null, 'Abu Halifa', true),
  ('sulaibikhat-sc', 'club', 'نادي الصليبيخات الرياضي', 'Sulaibikhat Sports Club', 'نادي شامل حكومي تأسس سنة ١٩٧٢، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 1972, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,athletics}', '{men,kids}', null, 'Doha', true),
  ('al-qurain-sc', 'club', 'نادي القرين الرياضي', 'Al-Qurain Sports Club', 'نادي شامل حكومي تأسس سنة ٢٠١١، مسجّل في الهيئة العامة للرياضة.', 'Government multi-sport club founded in 2011, registered with the Public Authority for Sport.', '{football,basketball,volleyball,handball,athletics}', '{men,kids}', null, 'Adan', true),
  -- ── Women's & specialised clubs ──
  ('al-fatat-club', 'club', 'نادي الفتاة الرياضي', 'Al-Fatat Sports Club', 'نادي رياضي حكومي للبنات.', 'Government sports club for girls and women.', '{football,basketball,volleyball,swimming,fitness}', '{women,kids}', null, 'Khaldiya', true),
  ('salwa-al-sabah-club', 'club', 'نادي سلوى الصباح الرياضي', 'Salwa Al-Sabah Sports Club', 'نادي رياضي حكومي للبنات.', 'Government sports club for girls and women.', '{football,basketball,volleyball,fitness}', '{women,kids}', null, 'Qurain', true),
  ('kuwait-disabled-sports-club', 'club', 'النادي الكويتي الرياضي للمعاقين', 'Kuwait Disabled Sports Club', 'نادي حكومي متخصص لرياضة ذوي الإعاقة.', 'Government club for disability sport.', '{swimming,basketball,athletics,fitness}', '{family,men,women,kids}', null, 'Nuqra', true),
  ('kuwait-marine-sports-club', 'club', 'النادي البحري الرياضي الكويتي', 'Kuwait Marine Sports Club', 'نادي متخصص بالرياضات البحرية في راس الأرض.', 'Specialised club for marine sports at Ras Al-Ard.', '{sailing,swimming}', '{family,men,kids}', null, 'Salmiya', true),
  ('kuwait-shooting-club', 'club', 'نادي الرماية الكويتي', 'Kuwait Shooting Club', 'نادي متخصص بالرماية تأسس سنة ١٩٥٩.', 'Specialised shooting club founded in 1959.', '{shooting}', '{men,women}', null, null, true),
  ('kuwait-padel-club', 'club', 'نادي البادل الكويتي', 'Kuwait Padel Club', 'نادي متخصص بالبادل، أُشهر سنة ٢٠٢٢.', 'Specialised padel club, registered in 2022.', '{padel}', '{men,women,kids}', null, null, true),
  ('kuwait-modern-pentathlon-club', 'club', 'النادي الكويتي للخماسي الحديث', 'Kuwait Modern Pentathlon Club', 'نادي متخصص بالخماسي الحديث، أُشهر سنة ٢٠٢٢.', 'Specialised modern pentathlon club, registered in 2022.', '{pentathlon,swimming,running,shooting}', '{men,women,kids}', null, null, true),
  -- ── Other league football clubs ──
  ('burgan-sc', 'club', 'نادي برقان', 'Burgan SC', 'نادي كرة قدم في الدوري الكويتي.', 'Football club in the Kuwaiti league.', '{football}', '{men,kids}', null, null, true),
  ('al-shamiya-sc', 'club', 'نادي الشامية', 'Al-Shamiya SC', 'نادي كرة قدم في الدوري الكويتي.', 'Football club in the Kuwaiti league.', '{football}', '{men,kids}', null, null, true),
  ('al-jazeera-sc', 'club', 'نادي الجزيرة', 'Al-Jazeera SC', 'نادي كرة قدم في الدوري الكويتي.', 'Football club in the Kuwaiti league.', '{football}', '{men,kids}', null, null, true),
  ('ittihad-al-shorta-sc', 'club', 'نادي اتحاد الشرطة', 'Ittihad Al-Shorta SC', 'نادي كرة قدم في الدوري الكويتي.', 'Football club in the Kuwaiti league.', '{football}', '{men,kids}', null, null, true),
  ('sporty-sc', 'club', 'نادي سبورتي', 'Sporty SC', 'نادي كرة قدم في الدوري الكويتي.', 'Football club in the Kuwaiti league.', '{football}', '{men,kids}', null, null, true),
  -- ── Private football academies ──
  ('tiki-taka-football-academy', 'academy', 'أكاديمية تيكي تاكا لكرة القدم', 'TIKI TAKA Football Academy', 'أكاديمية خاصة لتدريب كرة القدم.', 'Private football training academy.', '{football}', '{kids}', null, null, false),
  ('premier-sport-academy-celtic', 'academy', 'أكاديمية بريمير سبورت – سلتيك', 'Premier Sport Academy – Celtic', 'أكاديمية خاصة لتدريب كرة القدم.', 'Private football training academy.', '{football}', '{kids}', null, 'Mishref', false),
  ('juventus-academy-kuwait', 'academy', 'أكاديمية يوفنتوس الكويت', 'Juventus Academy Kuwait', 'أكاديمية خاصة لتدريب كرة القدم.', 'Private football training academy.', '{football}', '{kids}', null, null, false),
  ('ac-milan-academy-kuwait', 'academy', 'أكاديمية إي سي ميلان الكويت', 'AC Milan Academy Kuwait', 'أكاديمية خاصة لتدريب كرة القدم.', 'Private football training academy.', '{football}', '{kids}', null, null, false),
  ('seventeen-four-soccer-academy', 'academy', 'أكاديمية سفنتين فور لكرة القدم', 'Seventeen Four Soccer Academy', 'أكاديمية خاصة لكرة القدم، فروعها في العدان والجابرية والرميثية.', 'Private football academy with branches in Adan, Jabriya and Rumaithiya.', '{football}', '{kids}', null, null, false),
  ('vision-soccer-academy', 'academy', 'أكاديمية فيجن لكرة القدم', 'Vision Soccer Academy', 'أكاديمية خاصة لتدريب كرة القدم.', 'Private football training academy.', '{football}', '{kids}', null, 'Kuwait City', false),
  ('falcons-football-academy', 'academy', 'أكاديمية فالكونز لتدريب كرة القدم', 'Falcons Football Academy', 'أكاديمية خاصة لتدريب كرة القدم.', 'Private football training academy.', '{football}', '{kids}', null, null, false),
  ('pharaohs-sports-academy', 'academy', 'أكاديمية الفراعنة الرياضية', 'Pharaohs Sports Academy', 'أكاديمية رياضية خاصة.', 'Private sports academy.', '{football}', '{kids}', null, null, false),
  ('tru-bound-academy', 'academy', 'أكاديمية ترو باوند', 'Tru Bound Academy', 'أكاديمية خاصة لتدريب كرة القدم.', 'Private football training academy.', '{football}', '{kids}', null, 'Kuwait City', false),
  ('ucl-football-academy', 'academy', 'أكاديمية يو سي إل لكرة القدم', 'UCL Football Academy', 'أكاديمية خاصة لتدريب كرة القدم.', 'Private football training academy.', '{football}', '{kids}', null, 'Khaldiya', false),
  ('arsenal-soccer-school-kuwait', 'academy', 'مدرسة أرسنال لكرة القدم الكويت', 'Arsenal Soccer School Kuwait', 'مدرسة خاصة لتعليم كرة القدم.', 'Private football school.', '{football}', '{kids}', null, 'Faiha', false),
  -- ── CrossFit & functional training ──
  ('flint-athletic', 'crossfit', 'فلينت أثلتك', 'Flint Athletic', 'صالة تمارين وظيفية وكروسفت.', 'Functional training and CrossFit gym.', '{crossfit,fitness}', '{men,women}', 16, 'Bidaa', false),
  ('circuit-plus-megabox', 'crossfit', 'سيركت بلس ميغابوكس (رجال)', 'Circuit+ Megabox (Men)', 'صالة تمارين دائرية للرجال.', 'Circuit training gym for men.', '{crossfit,fitness}', '{men}', 16, null, false),
  ('crossfit-q8', 'crossfit', 'كروسفت كيو 8', 'CrossFit Q8', 'صالة كروسفت داخل نادي الكويت الرياضي.', 'CrossFit box inside Kuwait Sports Club.', '{crossfit,fitness}', '{men,women}', 16, 'Kaifan', false),
  ('volt-gym', 'crossfit', 'فولت', 'VOLT', 'صالة تمارين وظيفية.', 'Functional training gym.', '{crossfit,fitness}', '{men,women}', 16, null, false),
  ('training-for-warriors-kuwait', 'crossfit', 'ترينينغ فور ووريرز الكويت', 'Training For Warriors Kuwait', 'تمارين قوة ولياقة جماعية.', 'Group strength and conditioning.', '{crossfit,fitness}', '{men,women}', 16, null, false),
  ('blaze-fitness', 'crossfit', 'بليز فتنس', 'Blaze Fitness', 'صالة تمارين لياقة.', 'Fitness training studio.', '{crossfit,fitness}', '{men,women}', 16, 'Salmiya', false),
  ('crossfit-lab', 'crossfit', 'كروسفت لاب', 'CrossFit Lab', 'صالة كروسفت.', 'CrossFit box.', '{crossfit,fitness}', '{men,women}', 16, null, false),
  -- ── Martial arts & gymnastics ──
  ('thaicamp-gym', 'martial_arts', 'تاي كامب', 'THAICAMP Gym', 'صالة مواي تاي.', 'Muay Thai gym.', '{muaythai,boxing}', '{men,women}', null, null, false),
  ('street-warrior-academy', 'martial_arts', 'أكاديمية ستريت ووريور', 'Street Warrior Academy', 'أكاديمية فنون قتالية.', 'Martial arts academy.', '{mma,boxing}', '{men,kids}', null, null, false),
  ('kuwait-force-academy', 'martial_arts', 'أكاديمية كويت فورس', 'Kuwait Force Academy', 'أكاديمية فنون قتالية.', 'Martial arts academy.', '{karate,mma}', '{men,kids}', null, null, false),
  ('kajukenbo-black-belt-dojo', 'martial_arts', 'كاجوكينبو بلاك بلت دوجو', 'Kajukenbo Black Belt Dojo', 'مدرسة كاجوكينبو للدفاع عن النفس.', 'Kajukenbo self-defence school.', '{karate,mma}', '{men,kids}', null, null, false),
  ('tigers-squad-gym', 'martial_arts', 'تايغرز سكواد', 'Tigers Squad Gym', 'صالة مواي تاي.', 'Muay Thai gym.', '{muaythai,boxing}', '{men}', null, null, false),
  ('top-five-martial-arts', 'martial_arts', 'أكاديمية توب فايف للفنون القتالية', 'Top Five Martial Arts Academy', 'أكاديمية فنون قتالية وملاكمة.', 'Martial arts and boxing academy.', '{boxing,mma}', '{men,kids}', null, 'Kuwait City', false),
  ('vikings-mma', 'martial_arts', 'فايكنغز إم إم إيه', 'Vikings MMA', 'أكاديمية فنون قتالية مختلطة.', 'Mixed martial arts academy.', '{mma,jiujitsu}', '{men}', null, null, false),
  ('the-camp-martial-arts', 'martial_arts', 'أكاديمية ذا كامب للفنون القتالية', 'THE CAMP Martial Arts Academy', 'أكاديمية فنون قتالية.', 'Martial arts academy.', '{mma,jiujitsu}', '{men,kids}', null, 'Sabah Al-Salem', false),
  ('the-dojo-kuwait', 'martial_arts', 'أكاديمية دوجو للفنون القتالية واللياقة', 'The Dojo Martial Arts & Fitness Academy', 'أكاديمية فنون قتالية ولياقة.', 'Martial arts and fitness academy.', '{karate,fitness}', '{men,women,kids}', null, null, false),
  ('kajukenbo-ohana-kuwait', 'martial_arts', 'كاجوكينبو أوهانا الكويت', 'Kajukenbo Ohana Kuwait', 'مدرسة كاجوكينبو للفنون القتالية.', 'Kajukenbo martial arts school.', '{karate,mma}', '{men,kids}', null, null, false),
  ('fera-martial-arts', 'martial_arts', 'أكاديمية فيرا للفنون القتالية', 'Fera Academy for Martial Arts', 'أكاديمية فنون قتالية.', 'Martial arts academy.', '{mma,jiujitsu}', '{men,kids}', null, null, false),
  ('olympus-sports-academy', 'academy', 'أكاديمية أوليمبوس الرياضية', 'Olympus Sports Academy', 'أكاديمية جمباز.', 'Gymnastics academy.', '{gymnastics}', '{kids}', null, null, false),
  ('kick-punch-fu-academy', 'martial_arts', 'أكاديمية الكيك بانش فو للفنون القتالية', 'Kick Punch Fu Academy', 'أكاديمية فنون قتالية.', 'Martial arts academy.', '{karate,boxing}', '{men,kids}', null, 'Hawalli', false),
  ('alrabiah-dojo', 'martial_arts', 'الربيعة دوجو', 'Alrabiah Dojo', 'مدرسة فنون قتالية.', 'Martial arts school.', '{karate}', '{men,kids}', null, null, false),
  ('hardcore-athletic-club', 'martial_arts', 'هاردكور أثلتك كلوب', 'Hardcore Athletic Club', 'صالة ملاكمة.', 'Boxing gym.', '{boxing}', '{men}', null, null, false),
  ('kempo-kuwait-academy', 'martial_arts', 'أكاديمية كيمبو الكويت', 'Kempo Kuwait Academy', 'أكاديمية كيمبو للفنون القتالية.', 'Kempo martial arts academy.', '{karate}', '{men,kids}', null, null, false),
  ('q8-karate-classes', 'martial_arts', 'كيو 8 كاراتيه', 'Q8 Karate Classes', 'حصص كاراتيه.', 'Karate classes.', '{karate}', '{kids,men}', null, null, false),
  ('fit-kid-club', 'martial_arts', 'فت كيد كلوب', 'Fit Kid Club', 'تايكواندو للأطفال.', 'Taekwondo for kids.', '{taekwondo}', '{kids}', null, null, false),
  -- ── Padel academies ──
  ('el-padel-academy', 'academy', 'إل بادل أكاديمي', 'El Padel Academy', 'أكاديمية بادل.', 'Padel academy.', '{padel}', '{men,women,kids}', null, null, false),
  ('padel-in-mishref', 'academy', 'بادل إن – مشرف', 'PADEL IN – Mishref', 'نادي وأكاديمية بادل.', 'Padel club and academy.', '{padel}', '{men,women,kids}', null, 'Mishref', false),
  ('padel-yard-academy', 'academy', 'بادل يارد أكاديمي', 'Padel Yard Academy', 'أكاديمية بادل.', 'Padel academy.', '{padel}', '{men,women,kids}', null, null, false),
  ('play-padel-academy', 'academy', 'بلاي بادل أكاديمي', 'Play Padel Academy', 'ملاعب بادل وحصص تدريب.', 'Padel courts and training sessions.', '{padel}', '{men,women,kids}', null, null, false),
  ('ocean-padel-academy', 'academy', 'أوشن بادل أكاديمي', 'Ocean Padel Academy', 'أكاديمية بادل.', 'Padel academy.', '{padel}', '{men,women,kids}', null, null, false),
  ('oro-padel-academy', 'academy', 'أورو بادل أكاديمي', 'ORO Padel Academy', 'أكاديمية بادل في فندق ريجنسي.', 'Padel academy at the Regency hotel.', '{padel}', '{men,women,kids}', null, 'Bidaa', false),
  ('pano-padel-academy', 'academy', 'بانو بادل أكاديمي', 'Pano Padel Academy', 'أكاديمية بادل.', 'Padel academy.', '{padel}', '{men,women,kids}', null, null, false),
  -- ── Swimming ──
  ('poseidon-swim-club', 'academy', 'نادي بوسيدون للسباحة', 'Poseidon Swim Club', 'نادي لتعليم السباحة، وله فرع في العديلية.', 'Swimming club, with a branch in Adailiya.', '{swimming}', '{kids,family}', null, null, false),
  ('elite-swim-team', 'academy', 'إيليت سويم تيم', 'Elite Swim Team', 'تعليم سباحة، فروعه في صباح السالم ومشرف.', 'Swimming lessons, branches in Sabah Al-Salem and Mishref.', '{swimming}', '{kids,family}', null, null, false),
  ('wavehub-swim-academy', 'academy', 'أكاديمية الكابتن أحمد للسباحة (WaveHub)', 'Coach Ahmed Swim Academy (WaveHub)', 'أكاديمية لتعليم السباحة.', 'Swimming academy.', '{swimming}', '{kids,family}', null, null, false),
  ('nemo-sports-academy', 'academy', 'أكاديمية نيمو الرياضية', 'Nemo Sports Academy', 'أكاديمية لتعليم السباحة.', 'Swimming academy.', '{swimming}', '{kids}', null, 'Salmiya', false),
  ('coach-jay-swimming', 'coach', 'الكابتن جاي – مدرب سباحة', 'Coach Jay – Swimming', 'حصص تعليم سباحة مع مدرب.', 'Swimming lessons with a coach.', '{swimming}', '{kids,family}', null, 'Salmiya', false),
  ('sportstations-academy', 'academy', 'أكاديمية سبورت ستيشنز', 'SportStations Academy', 'مدرسة لتعليم السباحة.', 'Swimming school.', '{swimming}', '{kids}', null, null, false),
  ('qadsia-swimming-academy', 'academy', 'أكاديمية القادسية للسباحة', 'Qadsia Swimming Academy', 'أكاديمية سباحة في مجمع أحواض نادي القادسية.', 'Swimming academy at the Qadsia club pools.', '{swimming}', '{kids}', null, 'Hawalli', false),
  ('aqua-tots-sabah-al-salem', 'academy', 'أكوا توتس لتعليم السباحة', 'Aqua-Tots Swim School', 'مدرسة سباحة للأطفال.', 'Swim school for children.', '{swimming}', '{kids}', null, 'Sabah Al-Salem', false),
  -- ── Ladies gyms ──
  ('ras-salmiya-ladies-health-club', 'gym', 'معهد رأس السالمية الصحي للسيدات', 'Ras Al-Salmiya Ladies Health Club', 'نادي صحي للسيدات.', 'Health club for women.', '{fitness,swimming}', '{women}', 16, 'Salmiya', false),
  ('now-gym-souk-alkuwait', 'gym', 'ناو جيم – سوق الكويت', 'NOW Gym – Souk Al-Kuwait', 'صالة لياقة.', 'Fitness gym.', '{fitness}', '{women}', 16, 'Kuwait City', false),
  ('the-og-gym', 'gym', 'ذا أو جي', 'The OG', 'صالة لياقة في برج مرافي.', 'Fitness gym in Marafie Tower.', '{fitness}', '{women}', 16, 'Kuwait City', false),
  ('spark-athletic-women', 'gym', 'سبارك أثلتك – فرع السيدات', 'SPARK Athletic Center – Women', 'صالة لياقة للسيدات في برج كيبكو.', 'Women''s gym in KIPCO Tower.', '{fitness}', '{women}', 16, 'Kuwait City', false),
  ('thunders-gym', 'gym', 'ثاندرز', 'Thunders', 'صالة لياقة.', 'Fitness gym.', '{fitness}', '{women}', 16, null, false),
  ('southfit-women', 'gym', 'ساوث فت للسيدات', 'SouthFit Women', 'صالة لياقة للسيدات.', 'Women''s gym.', '{fitness}', '{women}', 16, 'Kuwait City', false),
  -- ── Big gym chains (many branches) ──
  ('oxygen-gym', 'gym', 'أوكسجين جيم', 'Oxygen Gym', 'سلسلة صالات حديد ولياقة، لها فروع كثيرة في الكويت.', 'Gym chain with many branches across Kuwait.', '{fitness}', '{men,women}', 16, null, false),
  ('platinum-health-club', 'gym', 'نادي بلاتينيوم الصحي', 'Platinum Health Club', 'سلسلة نوادي صحية وصالات حديد، لها فروع في الكويت.', 'Health club and gym chain with branches in Kuwait.', '{fitness,swimming}', '{men,women}', 16, null, false),
  ('now-gym', 'gym', 'ناو جيم', 'NOW Gym', 'سلسلة صالات لياقة، لها فروع للرجال والسيدات.', 'Gym chain with men''s and women''s branches.', '{fitness}', '{men,women}', 16, null, false),
  ('c4-health-club', 'gym', 'نادي سي فور الصحي', 'C4 Health Club', 'سلسلة صالات حديد، منها فرع النخلة مول في الصليبيخات.', 'Gym chain, including a branch at The Palm Mall, Sulaibikhat.', '{fitness}', '{men}', 16, null, false),
  ('golds-gym-kuwait', 'gym', 'جولدز جيم', 'Gold''s Gym Kuwait', 'سلسلة صالات حديد عالمية، لها فروع في الكويت.', 'International gym chain with branches in Kuwait.', '{fitness}', '{men,women}', 16, null, false)
) as v(slug, category, name_ar, name_en, d_ar, d_en, sports, aud, min_age, area_en, verified)
left join areas a on a.name_en = v.area_en
on conflict (slug) do nothing;

-- 3) The fictional samples are no longer needed: hide them (not deleted, can come back).
update listings set status = 'hidden' where is_sample and status = 'published';
