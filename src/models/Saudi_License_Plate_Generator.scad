// ============================================================================
// Saudi Arabia License Plate Keychain & Decorative Display Generator
// مولّد ميداليات وتعليقات اللوحات السعودية (للزينة والاستخدام الشخصي فقط)
// ============================================================================
// LEGAL DISCLAIMER: Strictly for personal, novelty, and decorative use only.
// NOT a legal replacement for official vehicle license plates. Any misuse or
// traffic violation is solely the responsibility of the printer/user.
// تنبيه: هذا التصميم للزينة والاستخدام الشخصي فقط (ميداليات وتعليقات)، ولا يصح
// استخدامه كبديل للوحات المركبات الرسمية، وأي مخالفة تقع على عاتق المستخدم وحده.
// ============================================================================

/* [0. Terms of Use - شروط الاستخدام وإخلاء المسؤولية] */
// TERMS: This model is strictly for personal and decorative use ONLY (keychains, hangers, display) and must NOT be used as a replacement for official vehicle license plates. Any traffic violation or misuse is solely the responsibility of the person who prints or uses it, not the designer. Do you agree to these terms? | الشروط: هذا التصميم للاستخدام الشخصي والزينة فقط (ميداليات، تعليقات، عرض) ولا يجوز استخدامه كبديل للوحات المركبات الرسمية، وأي مخالفة تقع مسؤوليتها كاملة على الطابع والمستخدم وليست على المصمم. هل توافق على هذه الشروط؟
terms_agreement = "Agree"; // [Agree:I Agree (أنا أوافق), Disagree:I Disagree (أنا أرفض)]

/* [1. Plate Setup - إعدادات اللوحة] */
// Plate Shape | شكل اللوحة
plate_layout = "Long_Euro"; // [Long_Euro:1. Long Plate - Center KSA (اللوحة الطويلة - قياسية), Standard_Short:2. Standard Short Plate (اللوحة القصيرة), Absher_Special:3. Absher Special Logo Plate (لوحة أبشر بالشعار المميز)]

// Plate Category | فئة اللوحة (اللون والرمز)
plate_category = "Private"; // [Private:Private - White (خصوصي - أبيض), Public_Transport:Public Transport - Yellow (نقل عام - أصفر), Commercial:Commercial - Blue (تجاري - أزرق), Temporary:Temporary - Grey (مؤقت - رمادي), Diplomatic:Diplomatic - Green (دبلوماسي - أخضر)]

// Absher Emblem (Only for Absher layout) | شعار أبشر (عند اختيار لوحة أبشر فقط)
absher_logo = "Vision_2030"; // [Vision_2030:1. Vision 2030 (شعار رؤية 2030), Palm_Swords_Green:2. Green Palm and Swords (النخلة والسيفين أخضر), Palm_Swords_Black:3. Black Palm and Swords (النخلة والسيفين أسود)]

/* [2. Letters and Numbers - الحروف والأرقام] */
// Letter 1 - Rightmost | الحرف الأول (يمين)
letter_1 = "U"; // [A:ا - A, B:ب - B, J:ح - J, D:د - D, R:ر - R, S:س - S, X:ص - X, T:ط - T, E:ع - E, V:ى - V, G:ق - G, K:ك - K, L:ل - L, Z:م - Z, N:ن - N, H:ه - H, U:و - U]

// Letter 2 - Center | الحرف الثاني (وسط)
letter_2 = "T"; // [A:ا - A, B:ب - B, J:ح - J, D:د - D, R:ر - R, S:س - S, X:ص - X, T:ط - T, E:ع - E, V:ى - V, G:ق - G, K:ك - K, L:ل - L, Z:م - Z, N:ن - N, H:ه - H, U:و - U]

// Letter 3 - Leftmost | الحرف الثالث (يسار)
letter_3 = "N"; // [A:ا - A, B:ب - B, J:ح - J, D:د - D, R:ر - R, S:س - S, X:ص - X, T:ط - T, E:ع - E, V:ى - V, G:ق - G, K:ك - K, L:ل - L, Z:م - Z, N:ن - N, H:ه - H, U:و - U]

// Number of Digits | عدد الأرقام (يتوسط تلقائياً)
digits_count = 4; // [1:1 Digit (رقم واحد), 2:2 Digits (رقمين), 3:3 Digits (3 أرقام), 4:4 Digits (4 أرقام)]

// Digit 1 - Leftmost | الرقم الأول (يسار)
digit_1 = 2; // [0:٠ - 0, 1:١ - 1, 2:٢ - 2, 3:٣ - 3, 4:٤ - 4, 5:٥ - 5, 6:٦ - 6, 7:٧ - 7, 8:٨ - 8, 9:٩ - 9]

// Digit 2 | الرقم الثاني
digit_2 = 0; // [0:٠ - 0, 1:١ - 1, 2:٢ - 2, 3:٣ - 3, 4:٤ - 4, 5:٥ - 5, 6:٦ - 6, 7:٧ - 7, 8:٨ - 8, 9:٩ - 9]

// Digit 3 | الرقم الثالث
digit_3 = 3; // [0:٠ - 0, 1:١ - 1, 2:٢ - 2, 3:٣ - 3, 4:٤ - 4, 5:٥ - 5, 6:٦ - 6, 7:٧ - 7, 8:٨ - 8, 9:٩ - 9]

// Digit 4 - Rightmost | الرقم الرابع (يمين)
digit_4 = 0; // [0:٠ - 0, 1:١ - 1, 2:٢ - 2, 3:٣ - 3, 4:٤ - 4, 5:٥ - 5, 6:٦ - 6, 7:٧ - 7, 8:٨ - 8, 9:٩ - 9]

/* [3. Size and Hanging - المقاس والتعليقة] */
// Size Preset | المقاس
size_preset = "Keychain"; // [Keychain:1. Keychain (ميدالية مفاتيح - 8 / 5.8 سم), Hanger:2. Mirror Hanger (تعليقة مرآة - 12.5 / 9 سم), Desk_Plate:3. Desk Display Plate (لوحة عرض للمكتب - 21 / 15.5 سم), Custom:4. Custom Width (مقاس مخصص للزينة)]

// Custom Width in mm (Used only when "Custom" is selected, max 250 mm) | العرض المخصص بالملم
custom_width_mm = 125; // [40:5:250]

// Hanging / Keychain Style | نوع التعليقة
keychain_mode = "Left_Ear"; // [Left_Ear:Left Side Loop (حلقة جانبية يسار), Right_Ear:Right Side Loop (حلقة جانبية يمين), Top_Loop:Top Center Loop (حلقة علوية بالمنتصف), Top_Dual_Loops:Top Left and Right Loops (حلقتين علوية يمين ويسار), Corner_Hole:Top-Left Corner Hole (ثقب في الزاوية), None:None - Pure Display Plate (بدون تعليقة)]

// Hanging Hole Diameter (mm) | قطر ثقب التعليقة (ملم)
keychain_hole_d = 4.0; // [2.5:0.5:8.0]

/* [4. Print and Export - الطباعة والتصدير] */
// Base Thickness (mm) | سماكة القاعدة
base_thickness = 2.4; // [1.6:0.2:6.0]

// Raised Text Height (0.0 = Flush/Flat) | ارتفاع النصوص (0.0 = سطح أملس)
detail_height = 0.8; // [0.0:0.1:2.0]

// Color Inlay Depth (mm) | عمق دمج الألوان بالقاعدة
inlay_embed_depth = 0.8; // [0.4:0.2:1.6]

// Export Part (For Multi-Color Slicing) | جزء التصدير للطباعة الملونة
export_part = "All"; // [All:All Combined (المجسم كامل للـ CFS/AMS), White_Base:1. White Base Plate (القاعدة البيضاء), Black_Details:2. Black Text and Borders (النصوص والحدود السوداء), Strip_Color:3. Category Strip Color (شريط الفئة الملون), Emblem_Color:4. Absher Emblem Color (شعار أبشر الملون)]

/* [Hidden] */
$fn = 64;

// Hard stop if user disagrees with Terms of Use (blocks generation in OpenSCAD & MakerWorld)
assert(
    terms_agreement == "Agree",
    "MODEL DISABLED: You must select 'I Agree' to the Terms of Use (personal and decorative use only) to generate this model. | تم تعطيل الموديل: يجب اختيار (أنا أوافق) على شروط الاستخدام (للزينة والاستخدام الشخصي فقط) لتوليد المجسم."
);

echo("=====================================================================");
echo("TERMS OF USE: For personal & decorative use ONLY. NOT a legal car plate.");
echo("Any violation is solely the responsibility of the user, not the designer.");
echo("شروط الاستخدام: للزينة والاستخدام الشخصي فقط، وأي مخالفة تقع على عاتق المستخدم.");
echo("=====================================================================");

// Locked Authentic Plate Fonts (Classic Naskh + DIN-style Condensed Sans - MakerWorld Ready)
full_ar_font = "Amiri:style=Bold";
full_en_font = "Barlow Condensed:style=Bold";
full_strip_ar_font = "Cairo:style=Bold";

// Official Saudi License Plate Character Mapping (Arabic <-> English)
function map_letter_ar(en) =
    (en == "A") ? "ا" :
    (en == "B") ? "ب" :
    (en == "J") ? "ح" :
    (en == "D") ? "د" :
    (en == "R") ? "ر" :
    (en == "S") ? "س" :
    (en == "X") ? "ص" :
    (en == "T") ? "ط" :
    (en == "E") ? "ع" :
    (en == "V") ? "ى" :
    (en == "G") ? "ق" :
    (en == "K") ? "ك" :
    (en == "L") ? "ل" :
    (en == "Z") ? "م" :
    (en == "N") ? "ن" :
    (en == "H") ? "ه" :
    (en == "U") ? "و" : "";

ar_digit_map = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
en_digit_map = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

all_digits = [digit_1, digit_2, digit_3, digit_4];
active_digits = [for (i = [0 : digits_count - 1]) all_digits[i]];

// Visual Left-to-Right order so Arabic reads Right-to-Left (letter_1 on right)
// and each English letter sits directly beneath its Arabic counterpart
visual_letters_en = [letter_3, letter_2, letter_1];

// Base design coordinates
plate_w = (plate_layout == "Standard_Short") ? 84 :
          (plate_layout == "Long_Euro")      ? 122 : 128;
plate_h = (plate_layout == "Standard_Short") ? 44 : 27;
corner_r = (plate_layout == "Standard_Short") ? 3.5 : 2.8;

// Automatic scaling from selected Size Preset (capped at decorative sizes)
safe_custom_w = min(max(custom_width_mm, 40), 250);
target_width_mm =
    (size_preset == "Keychain")   ? ((plate_layout == "Standard_Short") ? 58  : 80)  :
    (size_preset == "Hanger")     ? ((plate_layout == "Standard_Short") ? 90  : 125) :
    (size_preset == "Desk_Plate") ? ((plate_layout == "Standard_Short") ? 155 : 210) :
                                    safe_custom_w;

active_scale = target_width_mm / plate_w;

strip_hex = (plate_category == "Public_Transport") ? "#F4C430" :
            (plate_category == "Commercial")       ? "#1E6BB8" :
            (plate_category == "Temporary")        ? "#A8A9AD" :
            (plate_category == "Diplomatic")       ? "#1B8A3D" :
                                                     "#FFFFFF";

emblem_hex = (absher_logo == "Palm_Swords_Green") ? "#006C35" :
             (absher_logo == "Vision_2030")       ? "#00857C" :
                                                    "#1A1A1A";

// ============================================================================
// 1. EXACT OFFICIAL SAUDI PALM & SWORDS EMBLEM (780 x 864 SVG)
// ============================================================================

function svg_pt(p) = [(p[0] - 390) / 780, (432 - p[1]) / 780];

function cbez(p0, p1, p2, p3, t) =
    let (u = 1 - t)
    u*u*u*p0 + 3*u*u*t*p1 + 3*u*t*t*p2 + t*t*t*p3;

function sample_seg(seg, steps = 10) =
    (len(seg) == 2)
    ? [svg_pt(seg[1])]
    : [for (k = [1 : steps]) svg_pt(cbez(seg[0], seg[1], seg[2], seg[3], k / steps))];

function build_svg_poly(segs, idx = 0) =
    (idx >= len(segs)) ? [] : concat(sample_seg(segs[idx]), build_svg_poly(segs, idx + 1));

swords_segs = [
    [[499.59,782.64], [530.64,749.68], [524.07,712.45], [499.23,712.03]],
    [[499.23,712.03], [508.11,739.39], [487.71,757.08], [479.95,766.18]],
    [[479.95,766.18], [460.39,749.36], [440.13,730.66], [419.16,711.41]],
    [[419.16,711.41], [521.47,626.78], [633.44,551.71], [779.73,549.35]],
    [[779.73,549.35], [622.22,492.78], [496.49,588.93], [390.04,684.86]],
    [[390.04,684.86], [283.58,588.93], [157.86,492.78], [  0.31,549.35]],
    [[  0.31,549.35], [146.63,551.71], [258.59,626.77], [360.92,711.41]],
    [[360.92,711.41], [339.91,730.66], [319.67,749.36], [300.08,766.18]],
    [[300.08,766.18], [292.38,757.08], [271.97,739.39], [280.80,712.03]],
    [[280.80,712.03], [255.98,712.45], [249.40,749.68], [280.48,782.64]],
    [[280.48,782.64], [268.05,792.99], [247.92,810.50], [231.90,814.70]],
    [[231.90,814.70], [219.58,817.92], [209.69,811.52], [207.46,798.17]],
    [[207.46,798.17], [202.76,769.98], [159.09,774.19], [164.43,814.01]],
    [[164.43,814.01], [169.33,850.32], [213.42,866.16], [251.20,849.34]],
    [[251.20,849.34], [266.19,842.65], [286.78,823.67], [303.68,809.88]],
    [[303.68,809.88], [311.41,818.92], [331.81,836.60], [322.95,864.00]],
    [[322.95,864.00], [347.79,863.54], [354.35,826.35], [323.30,793.34]],
    [[323.30,793.34], [345.36,774.52], [367.50,755.11], [390.04,735.91]],
    [[390.04,735.91], [412.56,755.10], [434.71,774.52], [456.79,793.34]],
    [[456.79,793.34], [425.72,826.35], [432.28,863.54], [457.13,864.00]],
    [[457.13,864.00], [448.27,836.60], [468.67,818.94], [476.38,809.88]],
    [[476.38,809.88], [493.31,823.67], [513.88,842.65], [528.89,849.34]],
    [[528.89,849.34], [566.67,866.16], [610.73,850.32], [615.63,814.01]],
    [[615.63,814.01], [620.97,774.19], [577.32,769.98], [572.58,798.17]],
    [[572.58,798.17], [570.35,811.52], [560.49,817.91], [548.15,814.70]],
    [[548.15,814.70], [532.13,810.50], [512.01,792.99], [499.59,782.64]]
];

palm_segs = [
    [[306.39,254.77], [282.66,317.50], [281.35,388.14], [315.47,465.83]],
    [[315.47,465.83], [310.03,385.15], [327.73,318.51], [360.64,268.29]],
    [[360.64,268.29], [367.59,337.47]],
    [[367.59,337.47], [359.48,337.47]],
    [[359.48,337.47], [367.59,418.46]],
    [[367.59,418.46], [359.48,418.46]],
    [[359.48,418.46], [367.59,499.43]],
    [[367.59,499.43], [359.48,499.43]],
    [[359.48,499.43], [367.58,580.30]],
    [[367.58,580.30], [344.66,603.15]],
    [[344.66,603.15], [390.04,603.15]],
    [[390.04,603.15], [435.43,603.15]],
    [[435.43,603.15], [412.49,580.30]],
    [[412.49,580.30], [420.61,499.43]],
    [[420.61,499.43], [412.49,499.43]],
    [[412.49,499.43], [420.61,418.46]],
    [[420.61,418.46], [412.49,418.46]],
    [[412.49,418.46], [420.61,337.47]],
    [[420.61,337.47], [412.49,337.47]],
    [[412.49,337.47], [419.45,268.29]],
    [[419.45,268.29], [452.35,318.51], [470.06,385.20], [464.62,465.83]],
    [[464.62,465.83], [498.71,388.14], [497.43,317.53], [473.70,254.77]],
    [[473.70,254.77], [513.99,302.28], [545.16,357.83], [559.17,427.27]],
    [[559.17,427.27], [573.71,339.19], [548.85,267.30], [503.28,211.52]],
    [[503.28,211.52], [547.40,243.34], [585.31,283.67], [611.82,338.21]],
    [[611.82,338.21], [605.64,254.76], [563.42,200.65], [505.26,161.88]],
    [[505.26,161.88], [555.52,178.31], [596.56,205.81], [633.39,254.63]],
    [[633.39,254.63], [608.76,168.04], [555.10,133.36], [488.60,113.86]],
    [[488.60,113.86], [533.95,110.55], [576.80,115.66], [619.21,142.08]],
    [[619.21,142.08], [573.18, 80.01], [511.39, 69.70], [448.73, 76.60]],
    [[448.73, 76.60], [475.08, 63.18], [504.73, 56.47], [536.58, 61.22]],
    [[536.58, 61.22], [500.68, 34.74], [452.79, 32.12], [411.80, 54.44]],
    [[411.80, 54.44], [390.04, -0.46]],
    [[390.04, -0.46], [368.25, 54.41]],
    [[368.25, 54.41], [327.25, 32.12], [279.40, 34.73], [243.50, 61.22]],
    [[243.50, 61.22], [275.33, 56.48], [304.96, 63.18], [331.32, 76.60]],
    [[331.32, 76.60], [268.68, 69.70], [206.91, 80.02], [160.85,142.08]],
    [[160.85,142.08], [203.29,115.66], [246.11,110.55], [291.48,113.86]],
    [[291.48,113.86], [225.00,133.36], [171.32,168.04], [146.71,254.63]],
    [[146.71,254.63], [183.51,205.82], [224.57,178.31], [274.84,161.88]],
    [[274.84,161.88], [216.64,200.64], [174.44,254.76], [168.25,338.21]],
    [[168.25,338.21], [194.75,283.67], [232.69,243.34], [276.79,211.52]],
    [[276.79,211.52], [231.22,267.30], [206.36,339.19], [220.90,427.27]],
    [[220.90,427.27], [234.92,357.83], [266.09,302.28], [306.39,254.77]]
];

swords_pts = build_svg_poly(swords_segs);
palm_pts   = build_svg_poly(palm_segs);

module official_saudi_emblem_2d(target_width = 10.0) {
    scale([target_width, target_width]) union() {
        polygon(swords_pts);
        polygon(palm_pts);
    }
}

// ============================================================================
// 2. EXACT OFFICIAL SAUDI VISION 2030 EMBLEM (375 x 375 SVG - 90 TILES)
// ============================================================================

function v30_pt(p) = [(p[0] - 186.65) / 375, (187.50 - p[1]) / 375];

v2030_tiles = [
    [[169.26,357.27], [186.55,374.55], [203.84,357.27], [186.55,339.97]],
    [[ 48.60,241.90], [ 42.36,261.11], [ 61.57,267.34], [ 67.80,248.14]],
    [[120.94, 76.54], [104.25, 73.90], [101.60, 90.59], [118.30, 93.23]],
    [[315.05,175.48], [303.29,187.25], [315.05,199.01], [326.82,187.25]],
    [[305.20,136.45], [297.68,151.19], [312.43,158.70], [319.94,143.96]],
    [[101.61,284.52], [104.25,301.21], [120.94,298.56], [118.30,281.87]],
    [[252.71, 76.54], [255.35, 93.23], [272.04, 90.59], [269.40, 73.90]],
    [[135.72,305.92], [143.23,320.66], [157.98,313.15], [150.46,298.41]],
    [[174.75, 58.71], [186.52, 70.48], [198.29, 58.71], [186.52, 46.95]],
    [[178.93, 75.39], [167.58, 67.15], [159.33, 78.50], [170.68, 86.75]],
    [[213.90,296.18], [202.55,287.93], [194.30,299.29], [205.65,307.54]],
    [[ 91.49,127.83], [ 78.26,132.13], [ 82.55,145.36], [ 95.79,141.06]],
    [[290.66,229.31], [277.43,233.61], [281.73,246.84], [294.96,242.54]],
    [[ 74.67,195.03], [ 66.42,206.38], [ 77.77,214.63], [ 86.02,203.27]],
    [[353.63,223.55], [331.96,234.59], [343.00,256.26], [364.67,245.22]],
    [[ 72.78,314.79], [ 76.63,339.08], [100.92,335.23], [ 97.07,310.95]],
    [[272.61, 39.74], [276.46, 64.03], [300.75, 60.18], [296.90, 35.90]],
    [[ 38.67,196.54], [ 26.70,213.02], [ 43.18,224.99], [ 55.14,208.51]],
    [[157.97, 61.44], [143.23, 53.93], [135.71, 68.67], [150.46, 76.18]],
    [[ 67.94,136.45], [ 53.20,143.96], [ 60.71,158.70], [ 75.45,151.19]],
    [[174.75,315.78], [186.52,327.55], [198.29,315.78], [186.52,304.02]],
    [[281.73,127.83], [277.43,141.06], [290.66,145.36], [294.96,132.13]],
    [[100.53,259.32], [114.95,259.32], [114.95,273.74], [100.53,273.74]],
    [[ 30.30,118.49], [  8.63,129.53], [ 19.66,151.20], [ 41.34,140.16]],
    [[ 19.66,223.55], [  8.63,245.22], [ 30.30,256.26], [ 41.34,234.59]],
    [[132.41, 49.33], [113.20, 43.09], [106.96, 62.30], [126.17, 68.54]],
    [[266.62,312.74], [247.41,306.50], [241.17,325.70], [260.38,331.94]],
    [[324.98,241.90], [305.77,248.14], [312.01,267.34], [331.21,261.11]],
    [[335.16,196.54], [318.69,208.51], [330.66,224.99], [347.14,213.02]],
    [[312.01,107.69], [305.77,126.89], [324.97,133.13], [331.21,113.93]],
    [[280.99, 72.68], [301.59, 72.68], [301.59, 93.28], [280.99, 93.28]],
    [[106.96,312.74], [113.20,331.94], [132.40,325.70], [126.16,306.50]],
    [[195.82,335.89], [212.29,347.86], [224.27,331.39], [207.79,319.41]],
    [[ 60.71,215.89], [ 53.20,230.63], [ 67.94,238.14], [ 75.45,223.40]],
    [[100.53,101.25], [114.95,101.25], [114.95,115.68], [100.53,115.68]],
    [[ 77.77,160.06], [ 66.42,168.30], [ 74.67,179.66], [ 86.02,171.41]],
    [[228.59, 83.28], [232.88, 96.51], [246.12, 92.21], [241.82, 78.98]],
    [[194.30, 75.39], [202.55, 86.75], [213.90, 78.50], [205.65, 67.15]],
    [[269.63,237.76], [258.53,239.52], [260.29,250.61], [271.39,248.86]],
    [[283.81,179.26], [275.72,187.35], [283.81,195.44], [291.90,187.35]],
    [[343.00,118.49], [331.96,140.16], [353.63,151.20], [364.67,129.53]],
    [[280.99,281.72], [301.59,281.72], [301.59,302.32], [280.99,302.32]],
    [[ 61.57,107.69], [ 42.36,113.93], [ 48.60,133.13], [ 67.81,126.89]],
    [[241.17, 49.33], [247.41, 68.54], [266.62, 62.30], [260.38, 43.09]],
    [[149.57, 43.90], [166.05, 55.88], [178.02, 39.40], [161.54, 27.43]],
    [[312.42,215.89], [297.68,223.40], [305.20,238.14], [319.93,230.63]],
    [[ 57.98,175.48], [ 46.22,187.25], [ 57.98,199.01], [ 69.75,187.25]],
    [[298.56,195.03], [287.21,203.27], [295.46,214.63], [306.81,206.38]],
    [[127.10,282.46], [131.40,295.68], [144.63,291.39], [140.33,278.16]],
    [[194.71,284.54], [186.62,276.45], [178.53,284.54], [186.62,292.63]],
    [[135.63,103.76], [124.54,102.00], [122.78,113.10], [133.87,114.86]],
    [[ 91.61,209.64], [ 86.44,219.79], [ 96.59,224.96], [101.77,214.80]],
    [[ 71.95, 72.68], [ 92.55, 72.68], [ 92.55, 93.28], [ 71.95, 93.28]],
    [[195.82, 39.40], [207.79, 55.88], [224.27, 43.90], [212.29, 27.43]],
    [[237.41,305.92], [222.67,298.41], [215.16,313.15], [229.90,320.66]],
    [[ 75.82,253.44], [ 73.17,270.13], [ 89.86,272.77], [ 92.51,256.08]],
    [[283.79,102.34], [281.14,119.03], [297.84,121.67], [300.48,104.98]],
    [[258.59,259.32], [273.02,259.32], [273.02,273.74], [258.59,273.74]],
    [[295.46,160.06], [287.21,171.41], [298.56,179.66], [306.81,168.30]],
    [[159.33,296.18], [167.58,307.54], [178.93,299.29], [170.68,287.93]],
    [[164.17, 92.34], [154.01, 87.17], [148.84, 97.32], [159.00,102.49]],
    [[224.23,277.21], [214.08,272.04], [208.91,282.19], [219.06,287.36]],
    [[249.88,261.02], [238.79,259.26], [237.03,270.36], [248.13,272.11]],
    [[ 96.59,149.57], [ 86.44,154.74], [ 91.62,164.89], [101.77,159.72]],
    [[281.46,209.64], [271.31,214.80], [276.48,224.96], [286.63,219.79]],
    [[103.03,237.76], [101.27,248.86], [112.37,250.61], [114.13,239.52]],
    [[237.03,103.76], [238.79,114.86], [249.88,113.10], [248.13,102.00]],
    [[148.84,277.21], [154.01,287.36], [164.17,282.19], [159.00,272.04]],
    [[100.91, 39.74], [ 76.62, 35.90], [ 72.77, 60.18], [ 97.07, 64.03]],
    [[300.75,314.79], [276.45,310.95], [272.61,335.23], [296.90,339.08]],
    [[169.26, 17.29], [186.55, 34.58], [203.84, 17.29], [186.55,  0.00]],
    [[ 43.18,150.30], [ 26.70,162.27], [ 38.67,178.75], [ 55.14,166.77]],
    [[330.66,150.30], [318.69,166.77], [335.16,178.75], [347.14,162.27]],
    [[ 71.95,281.72], [ 92.55,281.72], [ 92.55,302.32], [ 71.95,302.32]],
    [[149.57,331.39], [161.54,347.86], [178.02,335.89], [166.05,319.41]],
    [[272.04,284.52], [255.35,281.87], [252.71,298.56], [269.40,301.21]],
    [[ 89.86,102.34], [ 73.17,104.98], [ 75.81,121.67], [ 92.50,119.03]],
    [[297.83,253.44], [281.14,256.08], [283.79,272.77], [300.48,270.13]],
    [[215.16, 61.44], [222.67, 76.18], [237.41, 68.67], [229.90, 53.93]],
    [[144.63, 83.28], [131.40, 78.98], [127.10, 92.21], [140.34, 96.51]],
    [[246.12,282.46], [232.88,278.16], [228.59,291.39], [241.82,295.68]],
    [[ 82.55,229.31], [ 78.25,242.54], [ 91.48,246.84], [ 95.78,233.61]],
    [[258.59,101.25], [273.02,101.25], [273.02,115.68], [258.59,115.68]],
    [[194.71, 90.16], [186.62, 82.07], [178.53, 90.16], [186.62, 98.25]],
    [[112.37,123.50], [101.27,125.26], [103.03,136.36], [114.13,134.60]],
    [[ 89.43,179.26], [ 81.34,187.35], [ 89.43,195.44], [ 97.52,187.35]],
    [[276.48,149.57], [271.30,159.72], [281.46,164.89], [286.63,154.74]],
    [[260.29,123.50], [258.53,134.60], [269.63,136.36], [271.39,125.26]],
    [[122.78,261.02], [124.54,272.11], [135.63,270.36], [133.87,259.26]],
    [[208.91, 92.34], [214.08,102.49], [224.24, 97.32], [219.07, 87.17]]
];

module official_vision_2030_2d(target_width = 22.5) {
    union() {
        scale([target_width, target_width])
            for (tile = v2030_tiles)
                polygon([v30_pt(tile[0]), v30_pt(tile[1]), v30_pt(tile[2]), v30_pt(tile[3])]);
        
        translate([0, 0.0172 * target_width])
            official_saudi_emblem_2d(0.4063 * target_width);
    }
}

module absher_emblem_2d() {
    if (absher_logo == "Palm_Swords_Green" || absher_logo == "Palm_Swords_Black")
        official_saudi_emblem_2d(18.5);
    else if (absher_logo == "Vision_2030")
        official_vision_2030_2d(22.5);
}

module category_symbol_2d() {
    if (plate_category == "Private")
        circle(d = 3.6);
    else if (plate_category == "Public_Transport")
        polygon([[-2.1, -1.6], [2.1, -1.6], [0, 2.0]]);
    else if (plate_category == "Commercial")
        polygon([[-2.1, 1.6], [2.1, 1.6], [0, -2.0]]);
    else if (plate_category == "Temporary")
        polygon([[1.8, -2.0], [1.8, 2.0], [-2.0, 0]]);
}

// Fit the complete shaped country name inside the *clear* strip width,
// excluding both the 1.1 mm divider and the inset decorative frame.
// resize measures the actual glyph outline rather than assuming a font width;
// the height is unchanged and it also works without experimental textmetrics.
module strip_saudi_word_2d() {
    center_strip = plate_layout == "Long_Euro";
    short_strip = plate_layout == "Standard_Short";
    left_edge = center_strip ? -6.75 + 0.55 :
                plate_w / 2 - (short_strip ? 12.0 : 10.0) + 0.55;
    right_edge = center_strip ? 6.75 - 0.55 :
                 plate_w / 2 - 1.3 - 0.22 / active_scale;
    // Leave clearance to the frame even on the smallest custom keychain.
    margin = max(0.38, 0.18 / active_scale);
    usable_w = right_edge - left_edge - 2 * margin;
    txt_size = center_strip ? 2.15 : short_strip ? 2.05 : 1.65;
    label_y = center_strip ? 1.1 : short_strip ? 8.4 : 3.6;
    translate([(left_edge + right_edge) / 2, label_y])
        resize([usable_w, 0, 0], auto = false)
            text("السعودية", size = txt_size, font = full_strip_ar_font,
                 halign = "center", valign = "center",
                 direction = "rtl", language = "ar", script = "arab");
}

// ============================================================================
// 3. AUTO-CENTERED LINKED NUMBERS & LETTERS (OFFICIAL PLATE PROPORTIONS)
// ============================================================================

module draw_plate_numbers_2d(cx, y_ar, y_en, size_ar, size_en, pitch) {
    n = len(active_digits);
    for (i = [0 : n - 1]) {
        dx = cx + (i - (n - 1) / 2) * pitch;
        d_val = active_digits[i];
        // Tall Naskh Arabic digits
        translate([dx, y_ar]) scale([0.92, 1.08])
            text(ar_digit_map[d_val], size = size_ar, font = full_ar_font, halign = "center", valign = "center");
        // Condensed DIN-style proportions for English digits
        translate([dx, y_en]) scale([0.92, 1.06])
            text(en_digit_map[d_val], size = size_en, font = full_en_font, halign = "center", valign = "center");
    }
}

module draw_plate_letters_2d(cx, y_ar, y_en, size_ar, size_en, pitch) {
    for (i = [0 : 2]) {
        dx = cx + (i - 1) * pitch;
        en_c = visual_letters_en[i];
        ar_c = map_letter_ar(en_c);
        // Classic Naskh Arabic letters
        translate([dx, y_ar])
            text(ar_c, size = size_ar, font = full_ar_font, halign = "center", valign = "center");
        // DIN-style proportions for English letters
        translate([dx, y_en]) scale([1.02, 1.0])
            text(en_c, size = size_en, font = full_en_font, halign = "center", valign = "center");
    }
}

// ============================================================================
// 4. PLATE BODY, STRIP & DETAILS
// ============================================================================

module base_rect_2d() {
    hull() {
        for (sx = [-1, 1], sy = [-1, 1])
            translate([sx * (plate_w / 2 - corner_r), sy * (plate_h / 2 - corner_r)])
                circle(r = corner_r);
    }
}

module plate_outline_with_keychain_2d() {
    // Keep hanging hole true to requested mm regardless of plate size preset
    hole_d_u = keychain_hole_d / active_scale;
    ear_r = (keychain_hole_d / 2 + 2.4) / active_scale;
    ear_overlap = ear_r * 0.42;
    dual_loop_x = plate_w / 2 - ear_r - corner_r - 2.0;
    corner_inset = max(4.8, (keychain_hole_d / 2 + 2.6) / active_scale);
    
    difference() {
        union() {
            base_rect_2d();
            if (keychain_mode == "Left_Ear")
                translate([-plate_w / 2 - ear_r + ear_overlap, 0]) circle(r = ear_r);
            else if (keychain_mode == "Right_Ear")
                translate([ plate_w / 2 + ear_r - ear_overlap, 0]) circle(r = ear_r);
            else if (keychain_mode == "Top_Loop")
                translate([0, plate_h / 2 + ear_r - ear_overlap]) circle(r = ear_r);
            else if (keychain_mode == "Top_Dual_Loops") {
                translate([-dual_loop_x, plate_h / 2 + ear_r - ear_overlap]) circle(r = ear_r);
                translate([ dual_loop_x, plate_h / 2 + ear_r - ear_overlap]) circle(r = ear_r);
            }
        }
        if (keychain_mode == "Left_Ear")
            translate([-plate_w / 2 - ear_r + ear_overlap, 0]) circle(d = hole_d_u);
        else if (keychain_mode == "Right_Ear")
            translate([ plate_w / 2 + ear_r - ear_overlap, 0]) circle(d = hole_d_u);
        else if (keychain_mode == "Top_Loop")
            translate([0, plate_h / 2 + ear_r - ear_overlap]) circle(d = hole_d_u);
        else if (keychain_mode == "Top_Dual_Loops") {
            translate([-dual_loop_x, plate_h / 2 + ear_r - ear_overlap]) circle(d = hole_d_u);
            translate([ dual_loop_x, plate_h / 2 + ear_r - ear_overlap]) circle(d = hole_d_u);
        } else if (keychain_mode == "Corner_Hole")
            translate([-plate_w / 2 + corner_inset, plate_h / 2 - corner_inset]) circle(d = hole_d_u);
    }
}

module category_strip_area_2d() {
    intersection() {
        plate_outline_with_keychain_2d();
        // Keep the coloured inlay entirely inside the inner edge of the frame.
        // The rectangular perimeter and all vertical sidewalls remain base colour.
        offset(r = -1.3 - 0.22 / active_scale) base_rect_2d();
        if (plate_layout == "Standard_Short")
            translate([plate_w / 2 - 6.0, 0]) square([12.0, plate_h + 2], center = true);
        else if (plate_layout == "Long_Euro")
            translate([0, 0]) square([13.5, plate_h + 2], center = true);
        else
            translate([plate_w / 2 - 5.0, 0]) square([10.0, plate_h + 2], center = true);
    }
}

module black_raw_details_2d() {
    union() {
        difference() {
            // The decorative frame belongs to the rectangular plate, not its
            // hanging loop. The loop is exclusively the base filament.
            offset(r = -0.22 / active_scale) base_rect_2d();
            offset(r = -1.3 - 0.22 / active_scale) base_rect_2d();
        }
        
        if (plate_layout == "Standard_Short") {
            strip_x = plate_w / 2 - 12.0;
            div_x = -6.0;
            translate([strip_x, 0]) square([1.1, plate_h - 1.2], center = true);
            translate([div_x, 0]) square([1.1, plate_h - 1.2], center = true);
            translate([(-plate_w / 2 + strip_x) / 2, 0]) square([strip_x + plate_w / 2, 1.1], center = true);
            
            num_cx = (-plate_w / 2 + div_x) / 2;
            draw_plate_numbers_2d(num_cx, 10.5, -10.5, 10.2, 10.0, 7.6);
            
            let_cx = (div_x + strip_x) / 2;
            draw_plate_letters_2d(let_cx, 10.5, -10.5, 9.6, 9.5, 10.2);
            
            scx = plate_w / 2 - 6.0;
            translate([scx, 15.1]) official_saudi_emblem_2d(7.8);
            strip_saudi_word_2d();
            translate([scx,  3.7]) text("K", size = 3.8, font = full_en_font, halign = "center", valign = "center");
            translate([scx, -0.9]) text("S", size = 3.8, font = full_en_font, halign = "center", valign = "center");
            translate([scx, -5.5]) text("A", size = 3.8, font = full_en_font, halign = "center", valign = "center");
            translate([scx, -15.0]) category_symbol_2d();
            
        } else if (plate_layout == "Long_Euro") {
            translate([-6.75, 0]) square([1.1, plate_h - 1.2], center = true);
            translate([ 6.75, 0]) square([1.1, plate_h - 1.2], center = true);
            translate([-33.8, 0]) square([53.5, 1.0], center = true);
            translate([ 33.8, 0]) square([53.5, 1.0], center = true);
            
            draw_plate_numbers_2d(-33.5, 6.5, -6.5, 8.4, 8.2, 10.5);
            draw_plate_letters_2d( 33.5, 6.5, -6.5, 8.2, 7.8, 13.5);
            
            translate([0,  7.2]) official_saudi_emblem_2d(7.5);
            strip_saudi_word_2d();
            translate([0, -3.2]) text("KSA", size = 3.5, font = full_en_font, halign = "center", valign = "center");
            translate([3.1, -8.8]) category_symbol_2d();
            
        } else {
            strip_x = plate_w / 2 - 10.0;
            translate([strip_x, 0]) square([1.1, plate_h - 1.2], center = true);
            
            draw_plate_numbers_2d(-38.5, 6.4, -6.4, 8.4, 8.2, 9.8);
            draw_plate_letters_2d( 33.0, 6.4, -6.4, 8.0, 7.8, 11.2);
            
            scx = plate_w / 2 - 5.0;
            translate([scx,  8.4]) official_saudi_emblem_2d(5.8);
            strip_saudi_word_2d();
            translate([scx,  0.7]) text("K", size = 2.5, font = full_en_font, halign = "center", valign = "center");
            translate([scx, -2.2]) text("S", size = 2.5, font = full_en_font, halign = "center", valign = "center");
            translate([scx, -5.1]) text("A", size = 2.5, font = full_en_font, halign = "center", valign = "center");
            translate([scx, -9.4]) circle(d = 2.8);
        }
    }
}

module black_borders_and_text_2d(){intersection(){plate_outline_with_keychain_2d();offset(r=-0.22 / active_scale)base_rect_2d();black_raw_details_2d();}}

// ============================================================================
// 5. 3D MULTI-COLOR BUILDER
// ============================================================================

z_embed = min(inlay_embed_depth, base_thickness - 0.4);
z_detail_total = z_embed + detail_height;

module white_base_3d() {
    difference() {
        linear_extrude(height = base_thickness, convexity = 10)
            scale([active_scale, active_scale])
                plate_outline_with_keychain_2d();
        
        translate([0, 0, base_thickness - z_embed])
            linear_extrude(height = z_embed + 0.1, convexity = 10)
            intersection() {
                scale([active_scale, active_scale]) offset(r=-0.12 / active_scale) base_rect_2d();
                scale([active_scale, active_scale]) union() {
                    black_borders_and_text_2d();
                    if (plate_category != "Private" && plate_layout != "Absher_Special")
                        category_strip_area_2d();
                    if (plate_layout == "Absher_Special")
                        absher_emblem_2d();
                }
            }
    }
}

module black_details_3d() {
    translate([0, 0, base_thickness - z_embed])
        linear_extrude(height = z_detail_total, convexity = 10)
            scale([active_scale, active_scale])
                black_borders_and_text_2d();
}

module category_strip_3d() {
    if (plate_category != "Private" && plate_layout != "Absher_Special") {
        translate([0, 0, base_thickness - z_embed])
            linear_extrude(height = z_embed + detail_height * 0.4, convexity = 10)
                scale([active_scale, active_scale])
                    difference() {
                        category_strip_area_2d();
                        offset(delta = 0.03) black_borders_and_text_2d();
                    }
    }
}

module absher_emblem_3d() {
    if (plate_layout == "Absher_Special") {
        translate([0, 0, base_thickness - z_embed])
            linear_extrude(height = z_detail_total, convexity = 10)
                scale([active_scale, active_scale])
                    absher_emblem_2d();
    }
}

if (terms_agreement == "Agree") {
    if (export_part == "All") {
        // A monochrome STL has no assembly interfaces: keep a solid plate
        // underneath the raised relief, avoiding coplanar pocket seams.
        union() {
            linear_extrude(height = base_thickness, convexity = 10)
                scale([active_scale, active_scale]) plate_outline_with_keychain_2d();
            black_details_3d();
            category_strip_3d();
            absher_emblem_3d();
        }
    } else if (export_part == "White_Base") {
        color("#FFFFFF") white_base_3d();
    } else if (export_part == "Black_Details") {
        color("#1A1A1A") black_details_3d();
    } else if (export_part == "Strip_Color") {
        color(strip_hex) category_strip_3d();
    } else if (export_part == "Emblem_Color") {
        color(emblem_hex) absher_emblem_3d();
    }
}