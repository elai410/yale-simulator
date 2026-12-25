// Areas: every spot on the map resolves to a name, and entering an important place shows a video-game title banner.
// Tiers, most specific first (smallest area wins, see `rank`): curated places (PLACES), named buildings and grounds from
// the map data, named streets and walks (STREETS, from tools/street_names.py), neighbourhoods (flag r), then "New Haven".
// The lookup is a uniform grid over flat typed arrays: no allocation, run 4 times a second at most (see tick()).
// Coordinates are local metres (+x east, +z south). Console: yale.area.at(x, z), .announce(name), .here(), .bench().
import { REACH } from './start.js';

// Shapes: b building names (footprints + pad; hull: their convex hull), a named data.areas entries, p polygon [x,z,...],
// c circle [x,z,r], l corridor [x,z,...] with half width w. Flags: i important (banner), r region (fallback + subtitle),
// eat also hides the names in b from the building tier. A single building in b is always hidden from that tier.
const PLACES = [
  // round Cross Campus
  { n: 'Cross Campus', s: 'The campus crossroads', p: [-66, -20, -50, -52, -8, -38, 5, -36, 24, -66, 46, -55, 24, -14, 80, 14, 62, 50, 2, 16, -28, 73, -52, 60, -22, 6, -34, -6], i: 1 },
  { n: "Women's Table", s: 'Maya Lin, 1993', c: [-64, -33, 7] },
  { n: 'Sterling Memorial Library', s: 'Opened 1931', b: ['Sterling Library'], w: 8, i: 1 },
  { n: 'Sterling Memorial Library', s: 'Opened 1931', p: [-93, -24, -75, -60, -58, -51, -76, -15], i: 1 }, // the court before its doors
  { n: 'Bass Library', s: 'Under the lawn', b: ['Bass Library (North)', 'Bass Library (South)'], w: 5, eat: 1 }, // its two stair pavilions
  { n: 'Beinecke Library', s: 'Rare books, 1963', b: ['Beinecke Rare Book and Manuscript Library'], w: 10, i: 1 },
  { n: 'Beinecke Plaza', s: 'Hewitt Quadrangle', p: [-27, -107, 37, -71, 47, -89, 84, -86, 98, -108, 77, -128, 56, -127, 4, -161], w: 3, i: 1 },
  { n: 'Alumni War Memorial', s: 'Built 1927', c: [65, -127, 7] },
  { n: 'Ledyard Flagstaff', s: 'Carrère & Hastings, 1908', c: [66, -114, 6] },
  { n: 'Gallows and Lollipops', s: 'Alexander Calder, 1960', c: [-277.4, 185.5, 6] },
  { n: 'Lipstick', s: 'Claes Oldenburg, 1969', c: [-291.4, 204.4, 6] },
  { n: 'Noguchi Garden', s: 'Pyramid, sun and cube, 1963', p: [33, -120, 44, -113, 35, -97, 23, -103], w: 3 },
  { n: 'Schwarzman Center', s: 'Commons, 1901', b: ['Schwarzman Center'], w: 9, i: 1 },
  { n: 'Woolsey Hall', s: 'Concert hall, 1901', b: ['Woolsey Hall'], w: 9, i: 1 },
  { n: 'Yale Law School', s: 'Sterling Law Building, 1931', b: ['Yale Law School'], w: 7, i: 1 },
  { n: 'Humanities Quadrangle', s: 'Opened 1932', b: ['Humanities Quadrangle'], hull: 1, w: 7, i: 1 },
  { n: 'Payne Whitney Gymnasium', s: 'The cathedral of sweat, 1932', b: ['Payne Whitney Gymnasium'], w: 9, i: 1 },
  { n: 'Grove Street Cemetery', s: 'The dead shall be raised', a: 'Grove Street Cemetery', w: 3, i: 1 }, // the words over its gate
  // Old Campus
  { n: 'Old Campus', s: 'The oldest part of campus', p: [-107, 50, 15, 117, -109, 343, -231, 279], i: 1 },
  { n: 'Harkness Tower', s: '216 feet, 1921', c: [-174, 122, 24], i: 1 },
  { n: 'Phelps Gate', s: 'Built 1896', b: ['Phelps Hall'], w: 10, i: 1 },
  { n: 'Connecticut Hall', s: "Yale's oldest building, 1752", b: ['Connecticut Hall'], w: 9, i: 1 },
  { n: 'Battell Chapel', s: 'Built 1876', b: ['Battell Chapel'], w: 9, i: 1 },
  { n: 'Dwight Hall', s: 'The old library, 1846', b: ['Dwight Hall & Memorial Chapel'], w: 8 },
  { n: 'Nathan Hale', s: 'Bela Lyon Pratt, 1913', c: [-105, 249, 6] }, // the bronzes: where OSM has them (nodes 2217015342, 2217015443, 2789497823)
  { n: 'Theodore Dwight Woolsey', s: 'John Ferguson Weir, 1896', c: [-126, 190, 6] },
  { n: 'Abraham Pierson', s: 'Launt Thompson, 1874', c: [-133, 145, 6] },
  // the residential colleges (hull: their courts are inside)
  { n: 'Benjamin Franklin College', s: 'Opened 2017', b: ['Benjamin Franklin College'], hull: 1, w: 2, i: 1 },
  { n: 'Berkeley College', s: 'Opened 1934', b: ['Berkeley College (North)'], hull: 1, w: 6, i: 1 },
  { n: 'Berkeley College', s: 'Opened 1934', b: ['Berkeley College (South)'], hull: 1, w: 6, i: 1 },
  { n: 'Branford College', s: 'Opened 1933', b: ['Branford College'], hull: 1, w: 6, i: 1 },
  { n: 'Davenport College', s: 'Opened 1933', b: ['Davenport College'], hull: 1, w: 6, i: 1 },
  { n: 'Ezra Stiles College', s: 'Eero Saarinen, 1962', b: ['Ezra Stiles College'], hull: 1, w: 6, i: 1 },
  { n: 'Grace Hopper College', s: 'Opened 1933, renamed 2017', b: ['Hopper College'], hull: 1, w: 6, i: 1 },
  { n: 'Jonathan Edwards College', s: 'Opened 1933', b: ['Jonathan Edwards College'], hull: 1, w: 6, i: 1 },
  { n: 'Morse College', s: 'Eero Saarinen, 1962', b: ['Morse College'], hull: 1, w: 6, i: 1 },
  { n: 'Pauli Murray College', s: 'Opened 2017', b: ['Pauli Murray College'], hull: 1, w: 2, i: 1 },
  { n: 'Pierson College', s: 'Opened 1933', b: ['Pierson College'], hull: 1, w: 6, i: 1 },
  { n: 'Saybrook College', s: 'Opened 1933', b: ['Saybrook College'], hull: 1, w: 6, i: 1 },
  { n: 'Silliman College', s: 'Opened 1940', b: ['Silliman College'], hull: 1, w: 6, i: 1 },
  { n: 'Timothy Dwight College', s: 'Opened 1935', b: ['Timothy Dwight College'], hull: 1, w: 6, i: 1 },
  { n: 'Trumbull College', s: 'Opened 1933', b: ['Trumbull College'], hull: 1, w: 6, i: 1 },
  // the cultural centers
  { n: 'Afro-American Cultural Center', s: 'The House, since 1969', p: [-463, 99, -426, 118, -439, 144, -476, 126], i: 1 },
  { n: 'La Casa Cultural', s: 'Julia de Burgos, since 1977', p: [-365, 360, -350, 369, -364, 395, -379, 386], i: 1 },
  { n: 'Asian American Cultural Center', s: 'Founded 1981', p: [-350, 371, -335, 379, -348, 403, -363, 395], i: 1 },
  { n: 'Native American Cultural Center', s: 'Established 1993', p: [-330, 378, -308, 390, -318, 408, -340, 395], i: 1 },
  // the arts, and the tombs of the societies
  { n: 'Yale University Art Gallery', s: 'Louis Kahn, 1953', b: ['Yale University Art Gallery'], w: 9, i: 1 },
  { n: 'Yale Center for British Art', s: 'Louis Kahn, 1977', b: ['Yale Center for British Art'], w: 6, i: 1 },
  { n: 'Rudolph Hall', s: 'Paul Rudolph, 1963', b: ['Rudolph Hall'], w: 9, i: 1 },
  { n: 'Yale Repertory Theatre', s: 'In a former church', b: ['Yale Repertory Theatre'], w: 8 },
  { n: 'Skull and Bones', s: 'The tomb, 1856', b: ['Skull and Bones Tomb'], w: 7 },
  { n: 'Scroll and Key', s: 'The tomb, 1869', b: ['Scroll and Key Tomb'], w: 6 },
  { n: 'Book and Snake', s: 'The tomb, 1901', b: ['Book and Snake Tomb'], w: 6 },
  { n: "Wolf's Head", s: 'The tomb, 1924', b: ["Wolf's Head Tomb"], w: 6 },
  { n: 'Berzelius', s: 'The tomb, 1910', b: ['Berzelius Tomb'], w: 6 },
  // New Haven
  { n: 'New Haven Green', s: 'Laid out 1638', a: 'New Haven Green', i: 1 },
  { n: 'Center Church', s: 'Built over a crypt', b: ['Center Church on the Green'], w: 10 },
  { n: 'United Church', s: 'Dedicated 1815', b: ['United Church on the Green'], w: 10 },
  { n: 'Trinity Church', s: 'Consecrated 1816', b: ['Trinity Episcopal Church'], w: 10 },
  { n: 'Bennett Fountain', s: 'Built 1907', c: [132, 452, 9] },
  { n: 'Memorial Flagpole', c: [142, 357, 9] },
  { n: 'City Hall', s: 'Henry Austin, 1861', b: ['New Haven City Hall'], w: 9 },
  { n: 'Amistad Memorial', s: 'Ed Hamilton, 1992', c: [243, 338, 7] },
  { n: 'Free Public Library', s: 'Cass Gilbert, 1911', b: ['New Haven Free Public Library'], w: 8 },
  { n: 'Shubert Theatre', s: 'Opened 1914', b: ['Shubert Performing Arts Center'], w: 7 },
  { n: 'Federal Building Plaza', p: [294, 441, 267, 487, 237, 469, 259, 428, 201, 397, 205, 390] },
  { n: 'Pitkin Plaza', p: [290, 521, 304, 498, 332, 514, 300, 569, 296, 568, 308, 530] },
  { n: 'State Street Station', c: [467, 583, 26] },
  { n: 'Broadway', s: 'The Shops at Yale', p: [-228, -34, -262, -46, -292, -50, -440, -226, -414, -291, -392, -270, -248, -72], i: 1 },
  { n: 'Civil War Monument', s: 'Dedicated 1905', c: [-324, -91, 8] },
  { n: "Toad's Place", s: 'Opened 1975', c: [-187, -113, 11] },
  { n: "Louis' Lunch", s: 'Since 1895', c: [-252, 447, 9] },
  { n: 'MOTW Coffee', s: 'Opened 2024', p: [-350, 409, -340, 415, -344, 423, -355, 417] },
  { n: 'Frank Pepe', s: 'Apizza since 1925', c: [874, 837, 11] },
  { n: "Sally's Apizza", s: 'Since 1938', c: [613, 827, 11] },
  { n: 'Modern Apizza', s: 'Since 1934', c: [1219, -370, 11] },
  { n: 'Wooster Square', s: 'Cherry trees, 1973', a: 'Wooster Square', w: 5, i: 1 },
  // Science Hill and Prospect Street
  { n: 'Hillhouse Avenue', s: 'Staked out 1792', l: [244, -86, 392, -589], w: 24, i: 1 },
  { n: 'Modern Head', s: 'Roy Lichtenstein', c: [392, -608, 8] },
  { n: 'Farmington Canal', s: 'Canal, then railroad, now a trail', l: [514, 56, 479, -28, 458, -59, 129, -446, 45, -571, 2, -664, -44, -792, -190, -1235, -238, -1378], w: 7, i: 1 },
  { n: 'Kline Tower', s: 'Philip Johnson, 1966', b: ['Kline Tower'], w: 14, i: 1 },
  { n: 'Ingalls Rink', s: 'The Whale, 1958', b: ['Ingalls Ice Rink'], w: 12, i: 1 },
  { n: 'Kroon Hall', s: 'Opened 2009', b: ['Kroon Hall'], w: 9 },
  { n: 'Peabody Museum', s: 'Founded 1866', b: ['Peabody Museum of Natural History'], w: 12, i: 1 },
  { n: 'Torosaurus', s: 'Life-size bronze, 2005', c: [550, -615, 7] },
  { n: 'School of Management', s: 'Evans Hall, 2014', b: ['Yale School of Management, Edward P. Evans Hall'], w: 12, i: 1 },
  { n: 'Marsh Botanical Garden', s: 'Established 1899', p: [327, -1302, 150, -1348, 141, -1316, 134, -1205, 152, -1197, 327, -1155], i: 1 },
  { n: 'Yale Farm', p: [486, -1071, 493, -1151, 529, -1148, 522, -1068], w: 4 },
  { n: 'Divinity School', s: 'Opened 1932', p: [345, -1296, 428, -1290, 455, -1255, 510, -1290, 560, -1560, 345, -1560], w: 4 }, // behind the walls: its lawn is as near as one gets
  // medicine
  { n: 'School of Medicine', s: 'Sterling Hall of Medicine, 1925', b: ['Sterling Hall of Medicine', 'Harkness Memorial Hall', 'Boardman Building', 'Brady Memorial Laboratory', 'Lauder Hall', 'Boyer Center'], hull: 1, w: 6, i: 1 },
  { n: 'Yale New Haven Hospital', s: 'Founded 1826', p: [-672, 622, -620, 606, -604, 660, -640, 676, -640, 728, -680, 772, -700, 772, -760, 736, -790, 684, -782, 652, -745, 650, -722, 630], w: 9, i: 1 },
  { n: 'Smilow Cancer Hospital', s: 'Opened 2009', b: ['Smilow Cancer Hospital'], w: 9 },
  // regions: the neighbourhoods; where two overlap the smaller one is meant, and anything outside them is New Haven
  { n: 'Central Campus', r: 1, p: [-407, -278, -426, -367, -222, -501, -135, -570, 53, -522, 198, -370, 152, -136, 244, -86, 403, 3, 271, 250, 29, 113, -106, 357, -180, 495, -321, 423, -432, 363, -573, 283, -516, 178, -361, -92, -426, -225] },
  { n: 'Broadway', r: 1, p: [-219, -24, -361, -92, -426, -225, -492, -289, -407, -278, -389, -268, -353, -281, -215, -100, -190, -75] },
  { n: 'Hillhouse', r: 1, p: [152, -136, 198, -370, 252, -626, 546, -547, 469, -287, 403, 3, 244, -86] },
  { n: 'Science Hill', s: 'Kline Tower, 1966', r: 1, i: 1, p: [138, -630, 252, -626, 546, -547, 713, -1011, 341, -1086, 116, -1064, 121, -863] },
  { n: 'Prospect Hill', r: 1, p: [53, -522, 198, -370, 469, -287, 546, -547, 713, -1011, 850, -1395, 905, -1560, -150, -1560, -132, -1265, -127, -1222, 124, -1200, 138, -630, 78, -628, 20, -640, 45, -571] },
  { n: 'East Rock', r: 1, p: [469, -287, 690, -170, 841, -22, 1095, -30, 1218, -257, 1400, -400, 1500, -400, 1500, -1700, 905, -1560, 713, -1011, 546, -547] },
  { n: 'Downtown', r: 1, p: [-361, -92, -516, 178, -677, 467, -718, 544, -490, 670, -230, 843, -124, 918, 48, 985, 251, 1004, 300, 1010, 440, 690, 573, 442, 690, 212, 831, 85, 841, -22, 690, -170, 469, -287, 198, -370, -101, -236] },
  { n: 'Ninth Square', r: 1, p: [136, 493, 384, 630, 252, 875, -3, 740] },
  { n: 'Wooster Square', r: 1, p: [831, 85, 690, 212, 573, 442, 440, 690, 300, 1010, 500, 1050, 735, 1120, 1110, 1050, 1099, 744, 1066, 84, 1095, -30, 841, -22] },
  { n: 'Mill River', r: 1, p: [1095, -30, 1066, 84, 1099, 744, 1110, 1050, 1500, 1000, 1500, -400, 1400, -400, 1218, -257] },
  { n: 'Long Wharf', r: 1, p: [251, 1004, 300, 1010, 500, 1050, 735, 1120, 1110, 1050, 1500, 1000, 1500, 1500, 44, 1500, 44, 1406, 255, 1086] },
  { n: 'The Hill', r: 1, p: [-1500, 485, -986, 482, -852, 492, -718, 544, -490, 670, -230, 843, -124, 918, 48, 985, 251, 1004, 255, 1086, 44, 1406, 44, 1500, -1500, 1500] },
  { n: 'Medical Campus', r: 1, p: [-852, 492, -718, 544, -490, 670, -230, 843, -380, 990, -300, 1110, -320, 1215, -410, 1230, -630, 1130, -661, 1014, -798, 683] },
  { n: 'Dwight', r: 1, p: [-426, -225, -492, -289, -699, -421, -1257, -683, -1500, -790, -1500, 485, -986, 482, -852, 492, -718, 544, -516, 178, -361, -92] },
  { n: 'Dixwell', r: 1, p: [-407, -278, -492, -289, -699, -421, -1257, -683, -1161, -1117, -1093, -1461, -902, -1387, -650, -1372, -208, -1225, -127, -1222, 124, -1200, 138, -630, 78, -628, 20, -640, 45, -571, 53, -522, -135, -570, -222, -501, -426, -367] },
  { n: 'Newhallville', r: 1, p: [-127, -1222, -208, -1225, -650, -1372, -902, -1387, -1093, -1461, -1093, -1600, -150, -1600, -132, -1265] },
  { n: 'Science Park', r: 1, p: [-115, -1212, -215, -1227, -300, -1255, -330, -1600, 40, -1600, 40, -1480, -60, -1390] },
];
const FALLBACK = 'New Haven'; // the city itself (net.js: FALLBACK_PLACE must say the same)

// Building and ground names from the map that read badly as a place label: house numbers, offices, courts whose college says more.
const HIDE = new Set(['1 Church Street', '100 Ashmun', '1203 Chapel Street', '132 Davenport', '143 Elm', '149 York Street', '160 Saint Ronan', '19 Fair St', '246 Church Street', '250 Church Street', '258 Church Street / 96 Grove Street', '270 Crown Street', '272 Elm Street', '28 Edgewood Avenue', '294-296 Elm Street', '295-297 Crown Street', '301 Crown Street', '305 Crown Street', '320 Temple', '353 Crown', '36 Sachem', '405 Temple', '451 College Street', '82 Wall Street', 'Administration Building', 'Bass Center-Yale Science Building Connector', 'Hope Memorial Building-Boyer Center for Molecular Medicine connector', 'Human Resources', 'Laboratory for Surgery, Obstetrics & Gynecology', 'Mason', "Master's House", 'Office', 'Office of New Haven and State Affairs Office of Cooperative Research', 'To Go', 'U-Haul', 'Whitney Humanities Center', 'XclusiveCops', // (the Humanities Center moved out of 53 Wall Street in 2021)
  'Branford Court', 'Broadway Triangle', 'Center Church Cemetery', 'Head of College Courtyard', 'Jonathan Edwards Courtyard', 'Main Court', 'Marsh Botanical Gardens', 'Potty Court', 'Saybrook Court', 'South Court', 'Stone Court', 'Upper Court']);
// the map's name: what people say (it has two lines of about 18 letters)
const SAY = {
  'Durfee Building': 'Durfee Hall', '202 York Street': 'Yale Daily News', '302 Temple': 'Yale University Press', '32 Edgewood Avenue': 'School of Art Gallery', '36 Edgewood Avenue': 'Sculpture Building', 'Manuscript Tomb': 'Manuscript Society', 'Institution for Social and Policy Studies': 'Social & Policy Studies', 'International Center for Yale Students and Scholars': 'International Center', 'Sterling Hall': 'Sterling Chemistry Laboratory', 'Class of 1954 Chemistry Research Building': 'Chemistry Research Building', 'Class of 1954 Environmental Science Center': 'Environmental Science Center', 'Yale Science Building Pavilion': 'Yale Science Building', 'Wright Laboratory West': 'Wright Laboratory', 'Leitner Family Observatory and Planetarium': 'Leitner Observatory', 'Electron Accelerator Laboratory': 'Electron Accelerator Lab', 'Yale Collection of Musical Instruments': 'Steinert Collection', 'Yale University Art Gallery Sculpture Garden': 'Sculpture Garden',
  'Laboratory of Epidemiology and Public Health': 'School of Public Health', 'Laboratory for Medicine & Pediatrics': 'Medicine & Pediatrics Lab', 'Nielson and Irving Harris Building': 'Child Study Center', 'Edward S. Harkness Building A': 'Harkness Memorial Hall', 'Edward S. Harkness Building D': 'Harkness Memorial Hall', 'Hope Memorial Building-Brady Memorial Lab connecting bridge;Hope Memorial Building': 'Hope Memorial Building', 'Sterling Power Plant Cogeneration': 'Sterling Power Plant', 'Yale New Haven Psychiatric Hospital 3': 'Yale New Haven Psychiatric Hospital', 'Yale School of Medicine Business Center': 'Yale Medicine Business Center', 'Advanced Nursing & Rehabilitation Center': 'Advanced Nursing Center',
  'New Haven Colonial Historical Society Building': 'New Haven Museum', 'Connecticut Childrens Museum': "Connecticut Children's Museum", 'Knights of Columbus Supreme Council': 'Knights of Columbus', 'Blessed Michael McGivney Pilgrimage Center': 'McGivney Pilgrimage Center', 'CT State Community College Gateway': 'CT State Gateway', 'Criterion Bowtie Cinemas': 'Criterion Cinemas', 'Booker T Washington Academy': 'Booker T. Washington Academy', 'Dixwell Community House (Q House)': 'Dixwell Q House', 'Goffe Street Fire House | Dixwell Fire Station': 'Dixwell Fire Station', 'New Haven Fire Department Headquarters': 'Fire Headquarters', 'New Haven Fire Department Engine 8': 'Engine 8 Firehouse', 'Juvenile Matters at New Haven': 'Juvenile Court', 'The William H. Taft Mansion': 'Taft Mansion', 'Imperial Granum-Joseph Parker Buildings': 'Imperial Granum Building', 'Cadence  at Canal': 'Cadence at Canal', 'Audubon phase 3': 'The Audubon New Haven', 'York-Crown Apartments A': 'York-Crown Apartments', 'York-Crown Apartments B': 'York-Crown Apartments', 'Scranton Professional Building': 'Scranton Building', 'De Gale Field': 'Goffe Street Park', 'Elm Haven Public Housing Playground': 'Elm Haven Playground', 'Orchard-Gilbert Neighborhood Park': 'Orchard-Gilbert Park', 'Garden Street Park`': 'Garden Street Park', 'Pollinator garden': 'Pollinator Garden',
  'Saint Thomas More Catholic Chapel & Center at Yale University': 'St. Thomas More Chapel', 'Saint Josephs Church': "St. Joseph's Church", 'Saint Casimirs Roman Catholic Church': "St. Casimir's Church", 'Saint Pauls Union African Methodist Episcopal Church': "St. Paul's UAME Church", 'Saint Michael’s Ukrainian Catholic Church': "St. Michael's Ukrainian Church", 'St Martin De Porres': 'St. Martin de Porres', 'The Church of Jesus Christ of Latter-day Saints': 'Latter-day Saints Church', 'New Haven Seventh-Day Adventist Church': 'Seventh-Day Adventist Church', 'Dixwell Avenue Congregational Church': 'Dixwell UCC', 'Plymouth Congregational Church': 'Plymouth Church', 'Morning Star Deliverance Ministries Freewill Holiness Church': 'Morning Star Church', 'New Growth Praise Center C.O.G.I.C': 'New Growth Praise Center', 'Trinity Temple Church of God in Christ': 'Trinity Temple Church', 'United House of Prayer for all People': 'United House of Prayer',
};
// and in general: St. for Saint, and the short name of a church
const say = n => SAY[n] ?? n.replace(/\b(Saint|St) (?=[A-Z])/g, 'St. ').replace('African Methodist Episcopal', 'AME').replace(/(Roman Catholic|Episcopal|Missionary|Freewill) /g, '');

// name=x,z,x,z,...;more polylines|...  Written by tools/street_names.py --write (named highways, simplified to 4 m, the longest first).
const STREETS = 'Chapel Street=925,749,588,728,419,651,-347,227,-1381,-80|Orange Street=132,815,193,713;179,704,1178,-1054|Elm Street=-1376,-553,-269,-50,510,384,519,384|State Street=1385,-491,741,66,693,101,655,144,620,199,252,875,240,917,251,1004|Orchard Street=-657,-1374,-790,-951,-874,-807,-984,-571,-1118,-215,-1227,150,-1251,325|George Street=-1334,122,-1126,177,-968,205,-632,387,230,871,252,875|Prospect Street=373,-1648,354,-1584,340,-1475,337,-1039,171,-250,152,-136|Dixwell Avenue=-419,-328,-434,-251,-426,-225;-649,-1464,-657,-1374;-649,-1464,-650,-1540;-649,-1464,-419,-328;-407,-278,-419,-328|Whitney Avenue=403,3,502,-423,854,-1408|MLK Jr. Boulevard=48,972,-70,858,-306,686,-527,551,-814,396,-894,381,-1213,396|Temple Street=502,-423,475,-363,387,-213,-140,756,-147,764,-183,776|Goffe Street=-629,-566,-634,-580,-661,-613,-700,-644;-514,-411,-439,-299,-424,-295;-700,-644,-1146,-1102;-700,-644,-629,-566;-514,-411,-629,-566;-424,-295,-514,-411;-407,-278,-424,-295|Sherman Avenue=-1396,-226,-1246,-709,-1088,-1042,-865,-1399|York Street=-750,807,-649,756,-571,614;-539,557,-82,-274|College Street=152,-136,155,-116,111,-34,-428,925|Crown Street=305,775,49,627,-718,205|Winchester Avenue=78,-628,-133,-1245,-21,-1699|Edwards Street=1349,-671,1064,-853,724,-1008,341,-1086|Mansfield Street=138,-630,121,-863,116,-1034,131,-1317,231,-1679|Church Street=-109,927,333,140,403,3|Ashmun Street=-82,-274,-135,-569,-219,-984,-215,-990,-130,-1008;-227,-1022,-271,-1247|Whalley Avenue=-426,-225,-465,-268,-492,-289,-699,-421,-1334,-722|South Frontage Road=-852,492,-765,518,-490,670,-386,734,-124,918,37,1004|Munson Street=-208,-1225,-650,-1372,-885,-1385;124,-1200,-200,-1226|Edgewood Avenue=-1399,-313,-686,-68,-450,61|Park Street=-333,-120,-345,-99,-373,-81,-798,683|Dwight Street=-566,-336,-966,391,-986,482|Grand Avenue=574,373,548,362,541,344;635,359,667,361,679,377;1302,211,1119,248,635,359;574,373,519,384;635,359,574,373|Humphrey Street=1398,-331,641,-813|Olive Street=655,144,724,177,597,730,561,981|Grove Street=655,144,27,-207,-101,-236|Howe Street=-852,492,-827,400,-473,-236,-457,-254|County Street=-871,-1103,-860,-1129,-878,-1137,-886,-1117,-871,-1103;-1074,-598,-941,-878,-871,-1103;-842,-1188,-783,-1381|Bishop Street=1385,-496,1000,-741,678,-914|Henry Street=-200,-1226,-577,-1150,-725,-1157,-976,-1222|Webster Street=10,-826,-64,-803,-331,-749,-494,-702,-600,-636,-622,-604;-622,-604,-661,-613;-622,-604,-629,-566|Trumbull Street=841,-22,681,-179,436,-301,198,-370|Lawrence Street=1286,-852,1119,-949,751,-1118;614,-1152,746,-1105|Bradley Street=502,-423,750,-300,796,-269,851,-217,942,-112;1009,63,1043,151,1045,180|Canal Street=198,-370,173,-379,68,-510,53,-522;-64,-803,-200,-1226|Court Street=324,449,524,552,633,595,747,623;316,453,205,390|Broadway=-278,-57,-263,-60,-260,-69;-426,-225,-278,-57;-278,-57,-269,-50;-260,-69,-407,-278;-233,-32,-260,-69|High Street=-379,528,-111,36|Wall Street=106,-26,592,251|Day Street=-1065,369,-1033,205,-1035,187,-930,-149|Hillhouse Avenue=244,-86,392,-589|St. Ronan Street=586,-1037,706,-1507|Sachem Street=546,-547,262,-625,188,-633,78,-628|Lincoln Street=527,-92,568,-160,574,-161,768,-500|Division Street=-103,-1695,354,-1584|Pearl Street=1105,-252,957,-392,850,-461,729,-519|Bristol Street=-24,-683,-90,-651,-148,-636,-459,-525|Cottage Street=786,-1217,998,-1141,1193,-1030|Howard Avenue=-707,906,-798,683,-848,543,-852,492|Foote Street=-98,-905,-520,-819|Tower Parkway=-241,-324,-275,-319,-389,-268,-465,-268;-101,-236,-149,-263,-197,-308,-241,-324;-241,-324,-246,-349|Beers Street=-1275,-48,-1211,-257,-1135,-441|Hamilton Street=1249,329,1287,-76|Kensington Street=-944,-354,-1078,11|Frances Hunter Drive=-472,-589,-367,-656,-323,-672;-323,-672,-307,-664,-300,-678;-300,-678,-316,-687,-323,-672;-300,-678,-159,-685|Greene Street=1029,541,749,529,647,513|Audubon Street=435,-139,527,-92,539,-69,564,-66,603,-42,741,66|Clark Street=1193,-329,1004,-471,888,-544|St. John Street=672,406,1036,423|Congress Avenue=-567,979,-268,864,-230,843|Hudson Street=-1017,-968,-1174,-645|Union Street=367,1009,369,899,440,803,485,685|Lyon Street=706,259,1043,151|Church Street South=-166,1089,-156,1032,-108,938,-109,927,-120,936,-162,1013,-180,1087|Lake Place=-426,-367,-222,-501,-126,-524|Livingston Street=891,-932,1035,-1241|Admiral Street=-243,-1099,-562,-1033|Dickerman Street=-652,-516,-941,-663|Fair Street=384,879,369,870,252,875;569,881,392,870|South Orange Street=132,815,53,958,33,1026,34,1098|William Street=724,177,1009,63|Eld Street=1012,-170,907,-298,849,-350,796,-383|Legion Avenue=-1155,489,-940,482,-852,492|Cedar Street=-598,753,-603,739,-628,724;-528,922,-590,772;-527,925,-494,1008|Shelton Avenue=-617,-1308,-545,-1589|Alexander Walk=106,-26,-148,-167|Rose Walk=20,-211,-111,36|Argyle Street=-297,-1470,-250,-1468,-91,-1425;-558,-1538,-621,-1553|Charles Street=-552,-987,-757,-945,-790,-951|Orchard Place=-841,-863,-805,-845,-698,-870,-692,-886,-707,-955|Jefferson Street=938,185,964,283,959,419|Washington Avenue=-425,1033,-268,864|Hillside Place=340,-1142,150,-1187,124,-1200|Water Street=472,1016,251,1004|Wooster Street=582,836,800,848|Platt Street=-1305,-280,-1222,-482|Lafayette Street=-171,1038,-200,1031,-298,875|Wooster Place=863,746,865,533|Academy Street=749,529,747,740|Sylvan Avenue=-823,611,-1031,644|University Place=-833,-306,-814,-355,-802,-357,-743,-335,-731,-329,-726,-312,-744,-266|Artizan Street=543,560,603,399,602,366|Daniels Place=-410,-831,-413,-821,-392,-743;-392,-743,-390,-752,-410,-831;-412,-841,-410,-831;-392,-743,-390,-733|Union Avenue=261,1050,259,1019,251,1004,255,1076;261,1050,274,1025,293,1008;261,1075,261,1050|Winter Street=-704,-649,-634,-719,-623,-722,-612,-719,-573,-654|Powell Drive=-305,-863,-303,-853;-303,-853,-286,-770;-286,-770,-303,-853;-286,-770,-284,-760|Ward Street=-1002,677,-1014,641,-1016,484|Tilton Street=116,-1064,-77,-1083|Vernon Street=-852,809,-920,626|Lock Street=53,-522,-135,-569|Townsend Street=-654,-1154,-675,-986,-672,-963|York Square=-259,-324,-243,-353,-150,-413,-107,-422|North Frontage Road=251,1004,166,1005,143,995,84,947|Pleasant Street=957,-392,1054,-550|St. Ronan Terrace=647,-1278,596,-1292,561,-1273,547,-1276,540,-1292,547,-1348|Garden Street=-887,-134,-833,-306|Lynwood Place=-440,-129,-523,23|Waverly Street=-1164,341,-1168,336,-1126,177|DeLauro Drive=1129,131,1139,-20,1147,-27|Woodland Street=117,-971,-44,-986|Sperry Street=-699,-421,-629,-566|Bell Street=1241,-18,1226,141|Sellers Street=1167,136,1180,-23|Prospect Walk=126,-533,67,-533;225,-530,137,-547|Regina Way=1133,52,1275,64|Center Street=216,638,92,572|DeStefano Jr. Drive=1129,131,1268,145|Gilbert Avenue=-1154,283,-1288,247|Sheila Drive=1147,-27,1282,-15|Library Walk=-183,159,-295,98|Sherman Court=-1329,-187,-1317,-193,-1312,-180,-1325,-176,-1329,-187;-1395,-208,-1329,-187|Temple Court=387,-99,380,-93,386,-86,393,-92,387,-99;356,-157,395,-134,387,-99|Jeffie Frazier Way=-305,-863,-312,-898,-320,-901,-364,-891,-359,-859|Hughes Place=806,413,799,532|Compton Street=4,-843,122,-854|Chestnut Street=981,421,976,539|Gold Street=-302,1066,-369,972|Tower Lane=-171,1038,-111,1056,-94,1069,-81,1096|Franklin Street=1139,244,1127,188,1129,131|DePalma Court=778,846,787,741|Constance Baker Motley Street=-1164,341,-1065,369|Liberty Street=-412,1018,-474,943|Percival Street=-1163,-886,-1250,-927|Sherman\'s Alley=-188,322,-233,408|Foster Street=1257,-730,1303,-809|Prince Street=-212,1013,-278,1072|Warren Street=673,927,676,841|Chestnut Road=-228,378,-270,451|Cofield Way=-899,64,-872,-8|Davenport Avenue=-750,807,-814,837|Townhouse Walk=1177,16,1237,22|Maple Street=-1339,-413,-1393,-434|Hine Place=1375,-562,1330,-590|Osborn Street=955,84,931,43|Sheffield Avenue=87,-1649,98,-1695|South Street=-776,646,-819,624|Linden Street=892,-1379,849,-1394|Pitkin Street=292,506,321,522|St. Andrews Square=960,717,960,687|Interstate 91=1115,544,1086,80,1091,9,1105,-49,1141,-132,1202,-214,1264,-269,1397,-355;1395,-392,1232,-269,1181,-221,1122,-137,1084,-49,1070,18,1066,84,1093,574|Oak Street Connector=407,1039,169,1027,100,1005,48,972;118,1037,179,1047,348,1054';

const CELL = 40, EXT = REACH.r + 50, X0 = REACH.x - EXT, Z0 = REACH.z - EXT, GN = Math.ceil(2 * EXT / CELL); // lookup grid: 40 m cells over the reachable world
const WIDE = 500;      // shapes wider than this (m) are scanned on every lookup instead of filling grid cells
const STREET_RANK = 150000; // a street only beats big areas and regions (rank is about m²)
const BUILDING_PAD = 7, GROUND_PAD = 2; // buildings are solid, so "at Woodbridge Hall" has to include the ground around one
const MARGIN = 6;      // hysteresis: stay in a place until this far outside it
const DWELL = 500, LABEL_DWELL = 400; // ms inside a new place before it counts (passing through doesn't)
const COOLDOWN = 90000; // ms before the same place may announce again
const MIN_SHOW = 1500, BANNER_MS = 4000; // a new banner may cut in once the current one has shown this long
const TICK = 250, TELEPORT = 60; // ms between lookups; a jump this far between lookups is a teleport

function hullOf(P) {
  const q = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const half = list => { const o = []; for (const p of list) { while (o.length > 1 && side(o[o.length - 2], o[o.length - 1], p) <= 0) o.pop(); o.push(p); } o.pop(); return o; };
  return [...half(q), ...half(q.reverse())].flat();
}
const ringOf = r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(r[i] / 10, r[i + 1] / 10); return o; }; // map data is in decimetres
const turn = f => { let a = 0; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) a += f[j] * f[i + 1] - f[i] * f[j + 1]; return a / 2; }; // m², negative the other way round
const near = f => { for (let i = 0; i < f.length; i += 2) if (Math.hypot(f[i] - REACH.x, f[i + 1] - REACH.z) < EXT) return true; return false; };
const pairs = f => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; };

// Build every entry from the curated list and the map data, sorted most specific first.
function collect(data) {
  const out = [], taken = new Set(PLACES.map(p => p.n));
  const footprints = new Map(), grounds = new Map();
  const keep = (map, n, f) => { if (near(f)) { if (!map.has(n)) map.set(n, []); map.get(n).push(f); } };
  for (const b of data.buildings) if (b.n) for (const r of b.r) { const f = ringOf(r); if (turn(f) > 8) keep(footprints, b.n, f); } // a building may be several outlines; its courtyards run the other way round, and there are slivers
  for (const list of Object.values(data.areas)) for (const a of list) if (a.n) keep(grounds, a.n, ringOf(a.r[0]));
  const missing = [];
  const add = (e, kind, f) => out.push({ ...e, kind, f });
  for (const p of PLACES) {
    const e = { n: p.n, s: p.s ?? '', w: p.w ?? 0, i: !!p.i, r: !!p.r, tier: p.r ? 'region' : 'place' };
    if (p.p) add(e, 0, p.p);
    else if (p.c) add(e, 1, p.c);
    else if (p.l) add(e, 2, p.l);
    else if (p.a) { const g = grounds.get(p.a); if (!g) missing.push(p.a); else { for (const f of g) add(e, 0, f); taken.add(p.a); } }
    else if (p.b) {
      const fs = p.b.flatMap(n => { const f = footprints.get(n); if (!f) missing.push(n); return f ?? []; });
      if (p.b.length === 1 || p.eat) for (const n of p.b) taken.add(n);
      if (!fs.length) continue;
      if (p.hull) add(e, 0, hullOf(fs.flatMap(pairs))); else for (const f of fs) add(e, 0, f);
    }
  }
  for (const [n, fs] of footprints) if (!taken.has(n) && !HIDE.has(n)) for (const f of fs) add({ n: say(n), s: '', w: BUILDING_PAD, i: false, r: false, tier: 'building' }, 0, f);
  for (const [n, fs] of grounds) if (!taken.has(n) && !HIDE.has(n) && !footprints.has(n)) for (const f of fs) add({ n: say(n), s: '', w: GROUND_PAD, i: false, r: false, tier: 'ground' }, 0, f);
  for (const row of STREETS.split('|')) {
    const [n, lines] = row.split('='); if (taken.has(n)) continue;
    const w = /^Interstate|Connector/.test(n) ? 16 : /Walk|Alley|Trail|Lane|Place|Court$/.test(n) ? 8 : 12; // the house fronts stand 11 to 13 m from the middle of a street here, 8 to 10 on the walks
    for (const l of lines.split(';')) add({ n, s: '', w, i: false, r: false, tier: 'street' }, 2, l.split(',').map(Number));
  }
  for (const e of out) {
    const f = e.f; let a = 0;
    if (e.kind === 1) a = Math.PI * f[2] * f[2];
    else if (e.kind === 2) { for (let i = 2; i < f.length; i += 2) a += Math.hypot(f[i] - f[i - 2], f[i + 1] - f[i - 1]) * 2 * e.w; }
    else { let per = 0; const n = f.length; for (let i = 0, j = n - 2; i < n; j = i, i += 2) { a += f[j] * f[i + 1] - f[i] * f[j + 1]; per += Math.hypot(f[i] - f[j], f[i + 1] - f[j + 1]); } a = Math.abs(a) / 2 + per * e.w; }
    e.rank = e.tier === 'street' ? Math.max(a, STREET_RANK) : e.r ? STREET_RANK + a : a; // (every region is broader than a street, even the Ninth Square's few blocks)
  }
  out.sort((a, b) => a.rank - b.rank);
  if (missing.length) console.warn('areas: names not in the map data', missing);
  return out;
}

// The lookup tables: flat arrays indexed by entry id (ids ascend from most to least specific).
function index(list) {
  const N = list.length;
  const kind = new Uint8Array(N), important = new Uint8Array(N), region = new Uint8Array(N), nameId = new Uint16Array(N);
  const pad = new Float32Array(N), x0 = new Float32Array(N), x1 = new Float32Array(N), z0 = new Float32Array(N), z1 = new Float32Array(N);
  const vs = new Uint32Array(N + 1);
  const names = [], nameOf = new Map(), subs = [];
  let total = 0; for (const e of list) total += e.f.length;
  const V = new Float32Array(total);
  const cells = Array.from({ length: GN * GN }, () => null), wide = [];
  const put = (id, ax, az, bx, bz) => {
    const ix0 = Math.max(0, Math.floor((ax - X0) / CELL)), ix1 = Math.min(GN - 1, Math.floor((bx - X0) / CELL));
    const iz0 = Math.max(0, Math.floor((az - Z0) / CELL)), iz1 = Math.min(GN - 1, Math.floor((bz - Z0) / CELL));
    for (let z = iz0; z <= iz1; z++) for (let x = ix0; x <= ix1; x++) {
      const c = cells[z * GN + x] ??= [];
      if (c[c.length - 1] !== id) c.push(id); // ids arrive ascending, so a repeat can only be the last one
    }
  };
  let at = 0;
  list.forEach((e, id) => {
    kind[id] = e.kind; important[id] = e.i ? 1 : 0; region[id] = e.r ? 1 : 0; pad[id] = e.w;
    if (!nameOf.has(e.n)) { nameOf.set(e.n, names.length); names.push(e.n); subs.push(e.s); }
    nameId[id] = nameOf.get(e.n);
    vs[id] = at; V.set(e.f, at); at += e.f.length;
    const grow = e.w + MARGIN;
    let ax, az, bx, bz;
    if (e.kind === 1) { const r = e.f[2] + MARGIN; ax = e.f[0] - r; bx = e.f[0] + r; az = e.f[1] - r; bz = e.f[1] + r; }
    else { ax = az = Infinity; bx = bz = -Infinity; for (let i = 0; i < e.f.length; i += 2) { ax = Math.min(ax, e.f[i]); bx = Math.max(bx, e.f[i]); az = Math.min(az, e.f[i + 1]); bz = Math.max(bz, e.f[i + 1]); } ax -= grow; bx += grow; az -= grow; bz += grow; }
    x0[id] = ax; x1[id] = bx; z0[id] = az; z1[id] = bz;
    if (e.kind === 2) for (let i = 2; i < e.f.length; i += 2) // a corridor fills only the cells along it
      put(id, Math.min(e.f[i - 2], e.f[i]) - grow, Math.min(e.f[i - 1], e.f[i + 1]) - grow, Math.max(e.f[i - 2], e.f[i]) + grow, Math.max(e.f[i - 1], e.f[i + 1]) + grow);
    else if (bx - ax > WIDE || bz - az > WIDE) wide.push(id);
    else put(id, ax, az, bx, bz);
  });
  vs[N] = at;
  const off = new Uint32Array(GN * GN + 1); let items = 0;
  for (let c = 0; c < GN * GN; c++) { off[c] = items; items += cells[c]?.length ?? 0; }
  off[GN * GN] = items;
  const ids = new Uint16Array(items);
  for (let c = 0; c < GN * GN; c++) if (cells[c]) ids.set(cells[c], off[c]);
  return { N, kind, important, region, nameId, pad, x0, x1, z0, z1, vs, V, off, ids, wide: Uint16Array.from(wide), names, subs, list };
}

export function areas(yale, triton) {
  const tBuild = performance.now();
  const list = collect(yale.data);
  const T = index(list);
  const buildMs = performance.now() - tBuild;
  const { kind, important, region, nameId, pad, x0, x1, z0, z1, vs, V, off, ids, wide, names, subs } = T;
  const fallbackName = names.length; names.push(FALLBACK); subs.push('');

  // Is (x, z) in entry id, grown by `extra` metres? No allocation.
  const inside = (id, x, z, extra) => {
    if (x < x0[id] - extra + MARGIN || x > x1[id] + extra - MARGIN || z < z0[id] - extra + MARGIN || z > z1[id] + extra - MARGIN) return false;
    const s = vs[id], e = vs[id + 1], k = kind[id];
    if (k === 1) { const dx = x - V[s], dz = z - V[s + 1], r = V[s + 2] + extra; return dx * dx + dz * dz <= r * r; }
    const reach = pad[id] + extra, r2 = reach * reach;
    let inPoly = false;
    for (let i = k === 2 ? s + 2 : s, j = k === 2 ? s : e - 2; i < e; j = i, i += 2) {
      const ax = V[j], az = V[j + 1], bx = V[i], bz = V[i + 1];
      if (r2 > 0) {
        const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
        let t = l2 > 0 ? ((x - ax) * dx + (z - az) * dz) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = ax + t * dx - x, qz = az + t * dz - z;
        if (qx * qx + qz * qz <= r2) return true;
      }
      if (k === 0 && (az > z) !== (bz > z) && x < ax + (z - az) / (bz - az) * (bx - ax)) inPoly = !inPoly;
    }
    return inPoly;
  };

  // Hot path: fills hit* with the most specific entry of each kind (-1: none).
  let hitAny = -1, hitImp = -1, hitReg = -1;
  const consider = id => {
    if (hitAny >= 0 && (id > hitAny) && (hitImp >= 0 && id > hitImp) && (hitReg >= 0 && id > hitReg)) return;
    if (!inside(id, cx, cz, 0)) return;
    if (hitAny < 0 || id < hitAny) hitAny = id;
    if (important[id] && (hitImp < 0 || id < hitImp)) hitImp = id;
    if (region[id] && (hitReg < 0 || id < hitReg)) hitReg = id;
  };
  let cx = 0, cz = 0;
  const scan = (x, z) => {
    hitAny = hitImp = hitReg = -1; cx = x; cz = z;
    const gx = Math.floor((x - X0) / CELL), gz = Math.floor((z - Z0) / CELL);
    if (gx >= 0 && gx < GN && gz >= 0 && gz < GN) { const c = gz * GN + gx; for (let i = off[c], e = off[c + 1]; i < e; i++) consider(ids[i]); }
    for (let i = 0; i < wide.length; i++) consider(wide[i]);
  };

  // ---- DOM
  const banner = document.createElement('div'); banner.className = 'area-banner'; banner.setAttribute('role', 'status');
  banner.innerHTML = '<div class="area-inner"><div class="area-name"></div></div>';
  const elName = banner.querySelector('.area-name');
  const here = document.createElement('div'); here.className = 'area-here'; here.innerHTML = '<b></b><span></span>';
  const hereName = here.firstChild, hereSub = here.lastChild;
  document.body.append(banner, here);

  const nameLastShown = new Float64Array(names.length).fill(-Infinity);
  let showing = false, shownAt = -Infinity, hideTimer = 0;
  banner.addEventListener('animationend', e => { if (e.animationName === 'area-show') { banner.classList.remove('show'); showing = false; } });
  const show = (name, now) => {
    clearTimeout(hideTimer); banner.classList.remove('out', 'show');
    elName.textContent = name;
    void banner.offsetWidth; // restart the CSS animation (only when a banner is announced)
    banner.classList.add('show'); showing = true; shownAt = now;
  };
  const dismiss = () => { // fade out early, when a teleport leaves the announced place behind
    if (!showing) return;
    banner.classList.add('out'); showing = false;
    hideTimer = setTimeout(() => banner.classList.remove('out', 'show'), 350);
  };

  // ---- tracking, with hysteresis
  const trackAny = { id: -1, cand: -1, since: 0 }, trackImp = { id: -1, cand: -1, since: 0 };
  const sameName = (a, b) => a === b || (a >= 0 && b >= 0 && nameId[a] === nameId[b]);
  // Returns true when the tracked place changed. A less specific candidate only takes over once we have really left.
  const settle = (tr, cand, x, z, now, dwell, instant) => {
    const cur = tr.id;
    if (sameName(cand, cur)) { tr.id = cand; tr.cand = -2; return false; }
    if (!instant && cur >= 0 && (cand < 0 || cand > cur) && inside(cur, x, z, MARGIN)) { tr.cand = -2; return false; }
    if (!instant) {
      if (!sameName(tr.cand, cand)) { tr.cand = cand; tr.since = now; return false; }
      if (now - tr.since < dwell) return false;
    }
    tr.id = cand; tr.cand = -2;
    return true;
  };
  let regionNow = -1, pendingBanner = -1;
  const label = id => id >= 0 ? names[nameId[id]] : FALLBACK;
  const writeHere = () => {
    const name = label(trackAny.id), reg = regionNow >= 0 ? names[nameId[regionNow]] : FALLBACK;
    hereName.textContent = name; hereSub.textContent = reg === name ? '' : reg;
  };

  let ready = false, lx = 0, lz = 0, lastMoved = -Infinity, lastTick = -Infinity, cost = 0, ticks = 0;
  const paused = () => !!triton.settings?.isOpen; // Settings open: hold the banner for later

  const tick = (now = performance.now()) => {
    const pos = yale.pos; if (!pos || triton.title || document.getElementById('boot')) return; // not on the title screen: the flyover parks the player under each landmark, and those are not places they went
    const t0 = performance.now();
    const x = pos.x, z = pos.z;
    const first = !ready, jump = Math.hypot(x - lx, z - lz);
    if (jump > 0.3) lastMoved = now;
    const teleported = !first && jump > TELEPORT;
    lx = x; lz = z; ready = true;
    scan(x, z);
    const instant = first || teleported;
    if (hitReg !== regionNow) { regionNow = hitReg; writeHere(); }
    if (settle(trackAny, hitAny, x, z, now, LABEL_DWELL, instant) || first) writeHere();
    if (settle(trackImp, hitImp, x, z, now, DWELL, instant)) {
      pendingBanner = -1;
      const id = trackImp.id;
      if (id >= 0 && now - nameLastShown[nameId[id]] >= COOLDOWN) pendingBanner = id;
      if (id < 0 && teleported) dismiss();
    }
    const stop = paused(now);
    banner.classList.toggle('paused', stop);
    if (pendingBanner >= 0 && !stop && (teleported || !showing || now - shownAt >= MIN_SHOW)) {
      const id = pendingBanner; pendingBanner = -1;
      if (sameName(id, trackImp.id)) { nameLastShown[nameId[id]] = now; show(names[nameId[id]], now); }
    }
    cost += performance.now() - t0; ticks++;
  };
  const loop = now => { if (now - lastTick >= TICK) { lastTick = now; tick(now); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);

  const describe = id => id < 0 ? null : { name: names[nameId[id]], sub: subs[nameId[id]], tier: list[id].tier, important: !!important[id] };
  const counts = {}; for (const e of list) { const t = e.tier + (e.i ? '+banner' : ''); counts[t] = (counts[t] ?? 0) + 1; }
  const api = yale.area = {
    // what is at this spot: the label, its region, and the important place that would announce (if any)
    at(x, z) { scan(x, z); return { name: label(hitAny), tier: hitAny < 0 ? 'fallback' : list[hitAny].tier, region: label(hitReg), important: describe(hitImp) }; },
    // force the banner (ignores cooldown): by place name, or any text
    announce(name) { show(name, performance.now()); return name; },
    here() { return { name: label(trackAny.id), important: trackImp.id >= 0 ? names[nameId[trackImp.id]] : null, region: label(regionNow) }; },
    tick, counts, names, entries: T.N, buildMs,
    grid: { cells: GN * GN, items: ids.length, wide: wide.length, maxCell: Math.max(...Array.from({ length: GN * GN }, (_, c) => off[c + 1] - off[c])) },
    get ms() { return ticks ? cost / ticks : 0; },
    banner, label: here,
    bench(n = 200000) { // ms per lookup, random points over the campus
      const pts = new Float32Array(4096); for (let i = 0; i < pts.length; i++) pts[i] = (Math.random() - 0.5) * 3000;
      const t0 = performance.now(); let s = 0;
      for (let i = 0; i < n; i++) { const j = (i * 2) & 4094; scan(pts[j], pts[j + 1]); s += hitAny; }
      return { msPerLookup: (performance.now() - t0) / n, sink: s };
    },
    coverage(step = 20, ext = 1340) { // share of the world per tier
      const c = {}; for (let z = -ext; z <= ext; z += step) for (let x = -ext; x <= ext; x += step) { if (x * x + z * z > ext * ext) continue; scan(x, z); const t = hitAny < 0 ? 'fallback' : list[hitAny].tier; c[t] = (c[t] ?? 0) + 1; }
      return c;
    },
  };
  return api;
}
