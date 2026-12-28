# Everything you walk and drive on, as true outlines.   python tools/pack_paving.py [processes]   -> data/pack/paving.tpk.gz
# The state's mapped impervious surfaces (streets, drives, car parks, sidewalks, plazas) become two clean, disjoint
# surfaces, asphalt and walk, their outlines made of straight lines and arcs (straighten.py), cut into 128 m cells so the
# ground painter only draws what its window shows, plus the kerb lines along streets and car parks, broken at driveways and
# crosswalks. The map is worked in blocks of cells, in parallel; the outlines in one piece, so they run on from block to block.
import glob, hashlib, json, os, pickle, re, sys, time
from multiprocessing import Pool
import numpy as np
import shapely
from shapely import union_all
from shapely.ops import substring
import osm, straighten
from campus import CORE, RAW
from packio import raster, tpk, write
from roadwidth import CAR, width as road_width

T = 128; U = 32; PAD = .4; BLOCK = 6; NC = 24  # cell size (m), units per metre, overlap of neighbouring cells (m), cells per block side, cells per map side
UNDER = 1.6  # how far paving runs on under a wall (m)
X0, Z0 = CORE['x0'] - 36, CORE['z0'] - 36     # 24 cells: 3072 m
WALKW = {'footway': 2.0, 'path': 1.8, 'pedestrian': 4.0, 'cycleway': 3.0, 'steps': 2.2}
M = dict(join_style='mitre', mitre_limit=2)
CAMPUS = shapely.box(-700, -1200, 700, 560)
SURVEY = MAPPED = ROADS = WALKS = BUILT = DEEP = None
MENDED = [  # what the survey could not see or has wrong, put right by hand (x, z): this goes over whatever it has there
    ('walk', [(-121.4, 361.7), (-119.2, 357.7), (-120, 355), (-131.8, 348.5), (-136.5, 348.7), (-138.5, 352.4)]),      # Chapel Street, south side: the pavement stands out into the parking lane before Claire's,
    ('walk', [(-160, 340.6), (-158, 336.9), (-162, 331.9), (-198.5, 311.9), (-204.7, 311.2), (-206.7, 314.9)]),        # and again from 1026 to 1048 (street pictures of June 2025)
    ('road', [(-229, 245.9), (-222, 249), (-226.8, 258.1), (-233.6, 254.6)]),        # High Street under the Art Gallery's bridge, and its two pavements
    ('walk', [(-232.3, 244.6), (-229, 245.9), (-233.6, 254.6), (-236.6, 252.9)]), ('walk', [(-222, 249), (-219.3, 250.6), (-223.9, 259.3), (-226.8, 258.1)]),
    ('walk', [(-51.9, 230.1), (-45.5, 232.6), (-49, 239.7), (-55.5, 237.4)]),        # Phelps Gate, from the arch to the kerb of College Street: counted as a drive
    ('walk', [(176.6, 445.2), (162.9, 468.8), (168, 471.6), (181.6, 448.1)]),             # Church Street, up to the front of the bank
    ('walk', [(-307.7, 258.6), (-319.2, 252.3), (-331.4, 274.8), (-319.9, 281.1)]),        # the sunken court beside the Center for British Art: counted as part of the car park behind it
    ('drive', [(-264.4, 447.2), (-262.1, 443), (-255.9, 446.5), (-258.1, 450.6)]),       # Louis' Lunch: its drive goes on behind the shop, and none of it has a kerb
    ('drive', [(-251.1, 451.2), (-245.2, 442.3), (-243.9, 443.1), (-248.2, 450.6), (-247.4, 451.8), (-238.6, 456.6), (-240.4, 460), (-252.3, 453.5)]),
    ('drive', [(-357.5, 371.6), (-350.6, 375.3), (-350.9, 375.9), (-357.8, 372.2)]),       # La Casa: no kerb where the car park meets the pad behind the house
    ('walk', [(-390.2, 393.9), (-330.2, 426), (-335.1, 435.3), (-343.2, 431), (-340.4, 425.6), (-392.3, 397.9)]),  # 18 High Street stands where a car park was: its pavements,
    ('walk', [(-398.5, 389.3), (-390.8, 394.2), (-395, 395.5), (-403, 410), (-407, 406)]),                         # and the light lane beside it
    ('walk', [(-338.5, 392.5), (-338, 394), (-335.6, 395.2), (-328.2, 382.8), (-330, 381.2), (-334, 386.5), (-336, 388)]),  # the Native American Cultural Center: the kerb runs further out,
    ('walk', [(-329.2, 381.2), (-328.2, 381.9), (-328, 384.6), (-329.6, 384)]),                                             # and there is no gap to the house next door
    ('walk', [(3.0, -162.2), (36.3, -143.5), (41.4, -147.4), (43.6, -152.0), (39.1, -154.6), (39.3, -152.3), (41.3, -151.0), (40.1, -148.8), (39.0, -148.4), (8.3, -165.6), (5.6, -166.8)]),  # the way from High Street to Beinecke Plaza: stone from side to side,
    ('lawn', [(9.3, -173.0), (38.5, -156.6), (37.4, -154.7), (39.1, -154.6), (39.3, -152.3), (41.3, -151.0), (40.1, -148.8), (39.0, -148.4), (8.3, -165.6), (5.8, -166.7)]),  # and beside it a bed, a garden wall and a hedge: the survey calls them a walk
    ('lawn', [(-0.4, -163.8), (3.7, -161.6), (-26.4, -107.8), (-30.5, -110.1)]),            # the bed along Rose Walk runs up to the plaza's wall
    ('lawn', [(-27.3, -110.5), (-30.4, -110.1), (-30.6, -108.5), (-30.2, -106.8), (-29.3, -105.2), (-28.1, -103.8), (-26.7, -102.9), (-25, -102.5), (-22.5, -103), (-22.7, -104.4), (-27.3, -106.9)]),  # and round its corner to the steps
    ('walk', [(-313.0, 391.1), (-304.4, 375.5), (-303.2, 376.2), (-311.8, 391.7)]),        # High Street: up to the front of number 28,
    ('lawn', [(-341.1, 432.1), (-335.3, 435.2), (-337.4, 439.1), (-339.6, 437.9), (-338.1, 435.2), (-341.6, 433.3)]),  # and the bed before 18 High up to its wall
    ('walk', [(-16.6, 11.4), (-12.2, 13.0), (-12.2, 13.9), (-14.2, 14.6), (-17.6, 12.7)]),  # Cross Campus: no tongue of lawn from the stairs of the library into the walk
    ('walk', [(256.4, -688.8), (258.2, -688.2), (259.8, -686), (260.3, -688.4), (262.2, -698.3), (260.4, -698.2), (258.5, -698.7)]),  # the sidewalk of Prospect Street goes on across the drive of Ingalls Rink,
    ('walk', [(197.9, -348.4), (198.9, -354), (199.6, -357.3), (200, -360.1), (201, -361.3), (202.8, -361.7), (205.4, -362), (207.1, -361.4), (207.2, -359.6), (214.9, -357.4), (214.9, -355.8), (205.6, -358.3), (202, -356.6), (200.3, -347.3)]),  # round the corner over the canal trail,
    ('walk', [(200.1, -347.7), (202.2, -345.3), (204.2, -345.7), (207.2, -343.2), (205.1, -332), (200.3, -332.6), (198.2, -335.2)]),  # and up to the building beside it: counted as street
    ('lawn', [(-91.5, 350.6), (-87.7, 344.9), (-84.9, 345.3), (-83, 351), (-84.2, 353.4), (-87.7, 353.8), (-90.5, 352.2)]),  # the bed at the corner of the Green
    ('lawn', [(-167.2, -227.1), (-170.2, -226.4), (-172.6, -225.2), (-175.1, -223.2), (-177.9, -219.6), (-179.1, -216.9), (-180.2, -213), (-180.7, -208.5), (-180.2, -205.5), (-178.5, -202), (-176.5, -200.2), (-174.3, -199), (-170.7, -198.1),
              (-168.4, -198.1), (-165.4, -199.3), (-163.4, -200.7), (-159.8, -204.4), (-156.9, -209.1), (-155.4, -214.5), (-155.1, -217.1), (-155.4, -219.6), (-158.2, -219.5), (-161.2, -220.2), (-164.3, -222.2), (-165.6, -223.7)]),  # the oval lawn of the Humanities Quadrangle, where a tent stood when the scan was made
    ('lawn', [(134.45, -534.45), (135.95, -534.2), (136.3, -535.4)]),                       # Prospect Walk: the corner of a lawn, square
    ('lawn', [(470.3, -558.1), (480.9, -555.4), (480.5, -553.9), (470.2, -556.7)]),         # a planting strip between two walks, of which the survey has only a scrap
    # 'foot': the survey counts every wide surface as road, but these are for walking and have no kerb: the asphalt in here becomes a walk. Cut exactly where a street passes
    ('foot', [(8.9, -205.1), (11.2, -204.6), (21, -202.4), (23.1, -202), (23.1, -198.2), (-101.1, 33.9), (-105.9, 31.2), (-111, 28.8), (-114.7, 26.6)]),  # Rose Walk, once High Street
    ('foot', [(-32.1, -111), (-39.9, -97), (-141.2, -153.3), (-139.4, -157), (-137, -162.2), (-134.9, -167)]),  # Alexander Walk, once Wall Street: to York Street,
    ('foot', [(-32.2, -111), (104, -37.4), (102.3, -34.3), (96.9, -22.3), (96, -20), (92.5, -24.5), (-39.8, -97)]), ('foot', [(24, -66), (27.5, -82), (45, -82), (38, -66)]),  # to College Street, and up to the plaza
    ('foot', [(38.7, -63.9), (27.3, -70.1), (-44.7, 62.9), (-33.3, 69.1)]),                # flagstones along Cross Campus, from Elm Street
    ('foot', [(66.6, -536.8), (71.4, -529.8), (79, -529), (100, -522), (140, -521), (150, -527.5), (222.4, -524.5), (224.3, -540), (146, -556), (143, -568), (117, -568), (115, -546), (100, -541)]),  # Prospect Walk between Franklin and Murray
    ('foot', [(-313, -158), (-306, -151.5), (-262, -182), (-246, -183), (-245, -207), (-259, -209), (-264, -199), (-276, -187.5), (-298, -176), (-311, -166)]), ('foot', [(-210, -142), (-206, -131.5), (-180, -116), (-172.5, -126), (-205, -146)]),  # between Morse and Stiles, from Broadway to York Street
    ('foot', [(170.9, 16.2), (177.2, 19.7), (174.6, 23), (158.2, 50), (152.2, 52.4), (158.4, 41), (160.2, 36.4)]), ('foot', [(-50.6, 397.8), (-46.4, 400), (-69.4, 446.2), (-76, 442)]),  # two passages between houses
    ('foot', [(30.5, -607.5), (34, -600.4), (48.5, -605.3), (62.4, -611), (65.8, -617.2), (60, -616)]),  # from the canal trail to Murray College
    ('foot', [(431.5, -84.1), (454.9, -57.4), (460, -50.6), (465, -43.6), (474.4, -29), (479, -34.7), (473.5, -44), (471, -48), (468.8, -51.7), (434.1, -93.4)]),  # the canal trail's cutting between its two tunnels, at Whitney Avenue: its floor is concrete
    ('foot', [(249, -820), (249, -814), (262, -813), (273, -806), (275, -802.5), (283.2, -804), (284.3, -809.6), (286.8, -823.2), (288.8, -833.6), (283, -832.5), (276, -827), (262, -820.5)]),  # up to Osborn Memorial Laboratories
    ('drive', [(-332.03, 386.61), (-332.83, 386.35), (-333.47, 386.51), (-333.89, 386.94), (-337.15, 392.72), (-337.25, 393.45), (-337.04, 393.92), (-318.83, 404.2), (-319.41, 405.24), (-340.49, 393.34), (-333.26, 380.54), (-329.86, 382.46)]),  # the asphalt reaches the Native American Cultural Center's own curb
    ('drive', [(-238.4, 434.4), (-234.2, 436.5), (-236.9, 442.5), (-241.7, 439.4)]),  # the kiosk in the car park behind Louis' Lunch: the survey leaves a hole in the asphalt for it
    ('lawn', [(-444.2, 109.2), (-440.9, 110.4), (-440.2, 113.3), (-442.7, 112.2), (-443.9, 111.4)]),  # beds along the north side of the Afro-American House's garden, either side of the walk to the door there
    ('lawn', [(-439.8, 110.6), (-438.1, 114.4), (-435.8, 115.4), (-435.3, 113.6), (-434.9, 112.6)]),
    ('lawn', [(-443.6, 113.7), (-423.4, 122.6), (-423.6, 123.2), (-435.3, 118.7), (-445.2, 113.9)]),  # and the walk between them and its lawn, as wide as it is
    # paved forecourts the survey counts as street (the aerial photograph of 2023)
    ('walk', [(136.9, -120.7), (144.3, -123.6), (144.7, -118.8), (144.4, -115.4), (143.5, -112.6), (142.5, -105.8), (141.1, -102.4), (139.7, -99.9), (138.1, -97.6), (136.5, -94.9), (134, -96.7), (128.3, -101.3), (130.8, -107.8), (128.6, -108.9), (132.3, -110.3), (135.1, -113.1), (136.5, -116.5)]),  # Schwarzman Center's rotunda, College and Grove Street: stone from the wall to the curb
    ('walk', [(278.2, -181), (270, -152.6), (283, -151), (285, -158.2), (287.5, -162.4), (292.2, -175.4), (288, -177.5), (285.3, -178.3)]),  # Hillhouse Avenue by St. Mary's: from the curb over the walk to the building
    ('walk', [(229.8, -703.5), (242.1, -702.6), (241.9, -696.9), (241.4, -692.2), (240.2, -688.2), (235.1, -688.9), (228.7, -689.5), (229.4, -695.5)]),  # Ingalls Rink's pad
    ('walk', [(218.6, -413.5), (238, -407.3), (237, -403.5), (233, -404.4), (230.7, -392.8), (227, -394), (227.3, -396.5), (216, -400.8)]),  # the court on Prospect Street,
    ('walk', [(214.7, -414.2), (212.2, -401.9), (214.8, -401.7), (216.8, -414)]),  # and the curb before it, straight
    ('foot', [(-404.0, 192.5), (-405.8, 199.3), (-403.6, 200.5), (-404.0, 202.1), (-394.1, 205.6), (-393.3, 202.7), (-397.6, 199.8), (-394.6, 194.5), (-399.7, 192.3)]),  # Yale Repertory Theatre's forecourt
    ('foot', [(-360.2, -303.9), (-363.5, -298.9), (-357.8, -294.1), (-333.5, -304.8), (-337.1, -316.4), (-344.1, -312.9)]),  # the corner of Payne Whitney Gymnasium
    ('foot', [(-82.0, -60.7), (-83.3, -65.1), (-83.5, -65.1), (-89.7, -52.5), (-75.9, -45.2), (-71.3, -54.6)]),  # the steps of Sterling Memorial Library
    ('foot', [(510.6, -748.5), (495.2, -720.9), (482.0, -693.8), (488.3, -691.2), (488.3, -693.6), (494.5, -704.9), (503.6, -703.4), (529.9, -694.2), (565.7, -683.0), (576.8, -681.4), (583.1, -679.4), (585.1, -684.2), (539.9, -699.5), (541.9, -704.7), (516.4, -713.9), (514.1, -709.0), (500.4, -713.9), (508.0, -725.0), (510.1, -730.9), (511.3, -735.4), (513.1, -740.0), (513.6, -745.3)]),  # Science Hill: the wide concrete way, and on along the building to Whitney Avenue
    ('foot', [(334.9, -978.8), (333.2, -971.1), (358.1, -963.7), (358.5, -961.0), (367.4, -958.6), (371.8, -970.8), (365.7, -970.5)]),  # the way with bands of brick, from Prospect Street
    ('walk', [(531, -115.6), (542.6, -114.5), (531.3, -92.5), (525.3, -96.6), (527.8, -101.8), (527.5, -104.2)]),  # the brick plaza on Audubon Street
    ('foot', [(100.2, 136.7), (97.5, 142.0), (108.0, 148.0), (110.8, 142.5)]),  # a forecourt near the Green
    ('walk', [(47.8, 388.7), (51.1, 390.4), (36.4, 418.2), (32.9, 416.5)]),  # Temple Street: the sidewalk is as wide as this
    ('foot', [(328.7, 392.4), (322.7, 403.9), (327.7, 406.7), (324.1, 413.4), (334.0, 419.5), (343.6, 400.9)]),  # two brick plazas
    ('foot', [(347.8, 356.7), (341.8, 367.7), (356.8, 376.3), (363.1, 365.2)]),  # further down
    ('foot', [(-180.7, -265.2), (-187.7, -264.2), (-195.9, -257.6), (-190.1, -250.0), (-185.2, -247.1), (-161.8, -258.2), (-173.8, -269.4)]),  # the stone court beside the Humanities Quadrangle
    # 'flush': the surfaces stay as they are, only the kerbs in here are dropped, as where cars cross a sidewalk
    ('flush', [(-347.6, 400.4), (-340.9, 404.1), (-341.6, 408.2), (-349.2, 404.0)]),  # the way out of the yard between the Asian American and the Native American Cultural Center, onto Crown Street
    # Hillhouse Avenue below Trumbull Street: the survey counts the brick and stone ways between curb and sidewalk, and those up to the doors, as street (seen on the 2023 aerial photo; the two real drives, by Dunham Laboratory and into the car park, stay)
    ('walk', [(255.0, -162.7), (260.6, -161.0), (261.5, -164.1), (255.6, -165.8)]), ('walk', [(256.7, -169.8), (262.8, -168.1), (264.1, -172.4), (258.0, -173.2)]),  # west side, from Kirtland Hall
    ('walk', [(265.3, -199.6), (271.6, -197.5), (272.8, -201.8), (266.5, -203.7)]), ('walk', [(276.8, -241.3), (283.6, -239.4), (285.3, -244.8), (278.3, -246.7)]),          # up to Leet Oliver
    ('walk', [(252.9, -157.0), (258.9, -155.3), (255.6, -145.5), (249.9, -147.4)]), ('lawn', [(252.4, -154.0), (255.6, -153.1), (254.6, -149.6), (251.4, -150.5)]),          # Kirtland Hall's, with a tree pit in it
    ('foot', [(256.2, -174.2), (240.0, -179.0), (231.0, -150.0), (240.0, -146.0), (248.4, -147.2)]), ('foot', [(264.8, -204.6), (256.0, -209.6), (252.5, -203.2), (263.4, -200.1)]),  # to the doors of Kirtland, Dunham
    ('foot', [(276.6, -247.3), (270.0, -249.0), (268.6, -243.4), (275.0, -241.6)]),                                                                                       # and Leet Oliver
    ('walk', [(288.1, -196.4), (283.3, -197.9), (285.0, -203.5), (290.1, -201.8)]), ('walk', [(293.0, -212.6), (288.2, -214.1), (289.0, -217.1), (294.0, -215.6)]),          # east side: the Collection of Musical Instruments and its neighbour,
    ('foot', [(297.0, -215.2), (302.0, -216.3), (300.0, -208.0), (295.4, -211.5)]), ('foot', [(292.6, -201.3), (298.0, -202.0), (294.9, -192.2), (290.6, -195.7)]),          # to their doors,
    ('walk', [(305.4, -272.0), (308.7, -265.8), (307.7, -262.7), (303.2, -264.5)]),                                                                                       # and the way by the bicycles before no. 17
    ('walk', [(109, -149.5), (120.5, -143.5), (124, -133), (118, -130), (107, -146)]),  # Schwarzman Center: no slivers of lawn along its wall on Grove Street
    ('walk', [(128.6, -101.4), (131.4, -107.9), (128.5, -109), (125.4, -102.6)]),  # and none in the corner of the wall south of the steps
    ('walk', [(-269, -35.6), (-301.3, -52), (-315.85, -60.5), (-314.4, -62.6), (-307.5, -59.4), (-300.3, -55.3), (-267.4, -38.7)]),  # Elm Street before the shops at 272 and 296: sidewalk from the doors to the curb
    ('walk', [(15.2, 120.2), (5.3, 137.1), (3.4, 140.4), (-2.5, 150.9), (-12.9, 169.4), (-25.3, 191.8), (-44.8, 226.9), (-47.6, 232.2), (-45.7, 232.8), (-39.43, 221.78), (-26.6, 199.07), (-8.36, 167.12), (-3.49, 158.05), (5.37, 141.81), (13.1, 128.19), (16, 121.6)]),  # College Street before Battell, Farnam, Lawrance and Phelps: paved up to the kerb, no strip of grass (aerial photograph of March 2023)
    # New Haven Green, from the 2023 aerial photo
    ('walk', [(33.6, 146), (36.6, 146), (38.2, 208), (35.2, 208)]),  # the west walk goes on north to the diagonal; the survey lost it under the trees
    ('walk', [(-62.6, 334.1), (-81, 344.1), (-79.2, 347.3), (-62.6, 337.5)]), ('walk', [(-62, 346.1), (-78.7, 348.1), (-78.7, 351), (-62, 348.7)]), ('walk', [(-88, 343.8), (-81, 344.1), (-78.7, 351), (-83.8, 355.2), (-91, 352), (-91, 349)]),  # both walks to the corner of College and Chapel (2019 photo: in 2023 a shadow lies there)
    ('walk', [(133.6, 438), (136.4, 438), (136.3, 446), (133.1, 446)]), ('walk', [(123.2, 436), (126, 436), (127.6, 447.5), (124.7, 449)]), ('walk', [(137.2, 438), (141.8, 440), (139.8, 448.3), (136, 445)]),  # the walks run on into it
    ('walk', [(120, 452), (131, 444.5), (136, 445), (139.5, 448), (144, 451), (144.5, 456), (137, 471), (132, 477), (128, 475), (120, 470)]),  # the brick corner about Bennett's fountain
    ('walk', [(-349.5, -74.6), (-362.5, -81.2), (-360.5, -84.6), (-350, -79.5)]),  # 316 Elm, from the shopfronts to the curb
    ('walk', [(-245.9, -362.4), (-244.2, -360), (-203, -386.7), (-204.7, -388.9)]),  # Payne Whitney Gym, before the seven doors of the east block: paved from wall to kerb (state aerial picture 2023, PDP Architects' picture)
    ('lawn', [(320.4, -572.9), (323.9, -585.5), (332.9, -583.1), (329.4, -570.4)]), ('lawn', [(314.8, -552.5), (319.1, -568.2), (328.1, -565.7), (323.7, -550.0)]),  # the Watson Center's upper lawn: paved while the survey took it for a building
    ('walk', [(437.9, -1299.2), (440.5, -1304), (449, -1301), (447.9, -1292), (445.2, -1291.5), (443.2, -1290.2)]),  # Greenberg Conference Center: pale paving before its steps, where the survey still has a tarred drive,
    ('lawn', [(443.2, -1290.2), (445.2, -1291.5), (447.9, -1292), (449.5, -1295.5), (451.2, -1293), (451, -1290.5), (448.6, -1289.3), (444.6, -1287)]),  # and grass before the tall hall
    ('lawn', [(431.1, -1343.8), (434.5, -1343.8), (434.5, -1336.9), (431.1, -1336.9)]),  # Betts House: lawn up to the veranda, no loose strip of walk
    ('walk', [(634.3, -566), (635.5, -568.7), (656.9, -559.9), (655.4, -555.4)]),  # Evans Hall: the walk along its north side runs on into the drive behind it (the architects' plan)
    ('road', [(482.3, -571), (491.2, -568), (491.5, -565.3), (483.8, -565.3)]),  # Sachem Street before the Peabody, after photographs of 2024: the kerb runs straight here
    ('road', [(521, -559.6), (524.1, -558.7), (523.6, -556), (520.8, -556.6)]),  # and here
    ('lawn', [(501.2, -565.3), (519.5, -560.2), (514.5, -559.6), (502.2, -563)]),  # with a strip of grass outside the walk before the corner
    ('walk', [(500.5, -573), (506, -571.9), (509.5, -566.5), (502.5, -568.5)]),  # and a wide way in west of the ramp
    ('road', [(400.8, -1495.8), (405.0, -1500.0), (410.0, -1505.8), (415.0, -1511.2), (418.3, -1518.3), (421.0, -1523.5), (424.2, -1527.7), (427.5, -1529.5), (433.8, -1531.4), (436.8, -1533.9), (439.2, -1536.4), (443.8, -1537.8), (454.2, -1539.3), (456.0, -1536.6), (461.7, -1536.2), (468.3, -1538.1), (468.8, -1534.5), (458.3, -1532.7), (455.0, -1532.5), (447.5, -1531.7), (441.5, -1529.2), (435.8, -1526.9), (430.8, -1523.2), (425.8, -1516.9), (422.1, -1509.8), (418.8, -1502.3), (415.0, -1497.8), (408.3, -1494.2), (404.2, -1492.1)]),  # the Living Village's drive round to the west, from the aerial photograph of 2025; its last 15 m to the old drive are an estimate
    ('road', [(525.8, -1531.2), (526.7, -1527.9), (522.1, -1527.9), (522.1, -1522.1), (531.7, -1520.8), (538.3, -1521.2), (543.8, -1523.1), (549.2, -1524.6), (549.2, -1532.5), (545.0, -1529.0), (541.2, -1528.8), (538.3, -1530.8), (535.0, -1527.1), (530.8, -1526.7)]),  # and on to the east road
    ('lawn', [(423.3, -1544.6), (470.0, -1538.5), (468.3, -1538.1), (461.7, -1536.2), (456.0, -1536.6), (454.2, -1539.3), (443.8, -1537.8), (439.2, -1536.4), (436.8, -1533.9), (433.8, -1531.4), (427.5, -1529.5), (424.2, -1527.7), (421.0, -1523.5), (418.3, -1518.3), (417.5, -1516.7)]),  # the old car park outside that drive is planted
    ('lawn', [(410.8, -1495.4), (415.0, -1497.8), (418.8, -1502.3), (422.1, -1509.8), (425.8, -1516.9), (430.8, -1523.2), (435.8, -1526.9), (441.5, -1529.2), (447.5, -1531.7), (455.0, -1532.5), (458.3, -1532.7), (472.5, -1520.0), (503.3, -1515.8), (504.2, -1480.0), (504.2, -1467.5), (472.5, -1472.5), (440.0, -1475.8), (410.0, -1480.0)]),  # inside it: beds, lawns and the village's own court and walks (living-village.js draws them)
    ('lawn', [(504.2, -1515.8), (522.1, -1522.1), (531.7, -1520.8), (538.3, -1521.2), (543.8, -1523.1), (549.2, -1524.6), (552.5, -1524.3), (556.7, -1522.5), (560.4, -1518.3), (563.8, -1512.5), (565.0, -1505.0), (565.0, -1496.7), (564.6, -1487.5), (564.2, -1467.5), (515.0, -1467.5), (504.2, -1467.5)]),  # and to the east
    ('walk', [(585.0, -841.2), (589.9, -842.8), (593.2, -830.0), (600.3, -827.8), (599.4, -824.7), (588.1, -826.2)]),  # Upper Science Hill, from the aerial photographs of August 2026: the pale walk from the Instrumentation Center's door to the crosswalk
    ('road', [(554.4, -858.1), (561.2, -858.1), (561.2, -847.5), (554.4, -847.5)]),  # the old car park's islands before it are gone
    ('road', [(569.1, -848.1), (580.6, -843.1), (579.4, -838.8), (568.8, -843.4)]),
    ('road', [(579.1, -828.8), (588.1, -825.9), (599.4, -824.7), (605.5, -822.2), (626.6, -812.2), (628.4, -810.9), (620.0, -810.0), (597.5, -812.5), (588.8, -818.8), (580.0, -821.9)]),  # the way in from Whitney Avenue, wider than the old one
    ('lawn', [(551.2, -861.4), (551.9, -863.4), (577, -869), (586, -895), (609, -960), (627, -959), (628, -950), (618, -888), (622, -866), (626, -865), (626.4, -857), (622.2, -849.4), (620.6, -844.7), (613.1, -840.8), (607.5, -836.9), (603.2, -832.5), (600.5, -828.0), (593.2, -830.0), (589.9, -842.8), (585.0, -841.2), (582.8, -845.0), (579.1, -847.2), (571.1, -855.1), (571, -855.7)]),  # lawn, beds and walks between the new buildings (upper-hill.js draws the walks)
    ('lawn', [(605.5, -822.3), (606.6, -825.8), (609.7, -830.3), (615.9, -835.0), (624.7, -839.7), (633.4, -844.7), (638.1, -851.9), (634.6, -860.6), (640, -861), (641.6, -850.9), (629.5, -820.0), (626.2, -812.5)]),  # and the planted slope down to Whitney Avenue
    ('road', [(600.6, -828.0), (603.2, -832.5), (607.5, -836.9), (613.1, -840.8), (620.6, -844.7), (622.2, -849.4), (626.4, -857), (626.2, -864), (634.6, -861), (638.1, -851.9), (633.4, -844.7), (624.7, -839.7), (615.9, -835.0), (609.7, -830.3), (606.6, -825.8), (605.5, -822.2)]),  # the garage's own drive between the two
    ('walk', [(388.6, -996.5), (391.7, -1007.4), (379.5, -1010.8), (374, -1002), (370, -996), (374, -992)]),  # the yard before the Chemical Safety Building's dock, as far as the photograph of 2025 shows it
    ('lawn', [(403.6, -1015.8), (400.9, -1020.9), (376.3, -1027.6), (372.4, -1012.2), (379, -1011.4), (391.7, -1007.8), (393.3, -1013.6), (402.4, -1011.2)]),  # the bed and the high wall north of it: the car park ends behind the wall
    ('walk', [(626.2, -812.6), (630, -821.8), (633.9, -821.2), (630.3, -810.2), (628.3, -811)]),  # the corner of Whitney Avenue is sidewalk
    ('walk', [(600.6, -810.9), (623.9, -803.9), (623.4, -801.8), (600.0, -808.6)]),  # the walk on the south side of the way in
    ('walk', [(171.8, 527.7), (221.5, 554.5), (224.0, 550.0), (174.2, 523.2)]), ('walk', [(149.1, 596.6), (169.2, 607.4), (171.1, 604.0), (151.0, 593.2)]),  # Chapel Street from 848 to 808, and Center Street behind 848: pavement up to the walls (street pictures of 2024 and 2025)
    # Hillhouse, Prospect and Canal Street, second round (the state's air photograph of March 2023, 7.5 cm)
    ('walk', [(-127.4, -566.35), (41.9, -522.35), (41.5, -520.3), (-127.8, -564.2)]),  # Canal Street, south side: the pavement along the cemetery wall, from Ashmun Street to the crossing by the Health Center
    ('walk', [(164.3, -384.4), (167.2, -381), (170.1, -376.2), (173.1, -372.5), (176.1, -370.6), (179.6, -369), (185.3, -368.7), (188.3, -366.5), (189.2, -363.8), (188.4, -361.2), (187.6, -358.6), (187.3, -355.1), (185.4, -355.6), (185.5, -356.7), (182.2, -359.7), (182.7, -360.5), (163.2, -382.8)]),  # and round the cemetery's corner into Prospect Street
    ('foot', [(192.9, -311), (193.8, -316), (203.8, -315.2), (203.6, -307.8), (198.5, -310)]), ('foot', [(187.8, -284.3), (189, -290.7), (194, -289.7), (192.9, -283.4)]),  # to the doors of Malone, and of the engineering building south of it
    ('foot', [(182.6, -133.4), (184.6, -136.2), (190.5, -132.8), (189.2, -129.4)]),  # the steps of Sheffield-Sterling-Strathcona Hall on Grove Street
    ('foot', [(259.6, -116.8), (267.2, -114.8), (272.7, -116.2), (270.3, -107.2), (265.6, -108.9), (263.6, -109.2), (258, -110.6)]),  # Warner House: from the kerb to the steps
    ('foot', [(8, -541.3), (9.1, -546), (6.7, -547), (7.7, -550.4), (21, -548), (19.5, -542), (17.9, -543.6), (16.7, -539.4)]), ('lawn', [(11.5, -540.9), (12.4, -540.6), (12.7, -543.2), (16.8, -542.2), (17.5, -544.5), (11.9, -545.8)]),  # the Health Center's stair to Canal Street and the pad beside it, a planted bed between and behind
    ('walk', [(-1, -623.6), (1.6, -625.9), (4, -626.4), (4, -623.3), (2.7, -622.9), (-1, -621.2)]),  # behind the Health Center: the path went missing for two metres
    ('foot', [(111, -611.5), (112.8, -620.2), (117, -620.2), (118.6, -611), (117, -608.5), (108, -609)]), ('foot', [(133, -611), (133, -620), (142, -622), (144, -611)]),  # Murray College: to its gate and its door on Sachem Street
    ('foot', [(375.6, -257.5), (389.6, -249.8), (395.5, -246.6), (377.4, -214.5), (371.5, -217.6), (361.3, -198), (346.7, -204)]),  # Temple Street: where Helen Hadley Hall stood is light bare ground as far as its fence lets one see (June 2026), not a doorstep and lawn
    ('foot', [(446.46, -283.2), (450.35, -281.6), (447.39, -274.6), (443.52, -276.09)]), ('foot', [(444.97, -286.12), (445.06, -285.22), (445.81, -283.83), (446.46, -283), (450.5, -281.4), (451.68, -282.06), (452.61, -282.61), (453.26, -283.17)]), ('lawn', [(450.6, -281.5), (451.7, -281.9), (449.1, -276), (448.55, -276.8)]),  # Berzelius: a flagged walk, and the pavement curving in to it
    ('lawn', [(407, -299.7), (410.1, -298.8), (416.9, -287), (414.8, -286.6)]),  # Trumbull Street at Whitney Avenue: a planted corner, no path across it
    ('walk', [(222.2, -554), (223.1, -558.7), (229.3, -557.5), (228.4, -552.8)]), ('walk', [(200.7, -524.9), (196.7, -525.7), (198, -531.9), (202, -531)]), ('walk', [(197.9, -441), (198.8, -444.8), (203, -443.9), (202.1, -440.1)]),  # Murray's main gate, Franklin's main gate and the gate of the Class of 1964: bluestone as wide as the gate, no grass before it (2017, 2025)
]


def polys(g): return [p for p in shapely.get_parts(g if g.is_valid else shapely.make_valid(g)) if p.geom_type == 'Polygon' and p.area > .5]
def flat(gs): return [p for g in gs for p in polys(g)]
def holes(g, small): return [q for p in shapely.get_parts(g) if p.geom_type == 'Polygon' for r in p.interiors if (q := shapely.Polygon(r)).area < small]


def shape(f):  # one entry of the survey; 'm': several outlines with their holes in one list (most of the street network is one)
    rs = [np.asarray(r, float) for r in f['r'] if len(r) > 3]
    if not rs: return None
    if not f.get('m'): return shapely.make_valid(shapely.Polygon(rs[0], rs[1:]).simplify(.06, preserve_topology=False))  # (a corner every 30 cm along curves)
    turn = lambda r: (r[:, 0] * np.roll(r[:, 1], -1) - np.roll(r[:, 0], -1) * r[:, 1]).sum() > 0; join = lambda k: union_all([shapely.make_valid(shapely.Polygon(r)) for r in rs if turn(r) == k])
    return shapely.make_valid(join(True).difference(join(False)).simplify(.06, preserve_topology=False))


def walls():
    text = ''.join(open(f, encoding='utf-8').read() for f in glob.glob('src/landmarks/*.js')); named = lambda what: {i for m in re.findall(rf'(?:{what}) = \[([^\]]*)\]', text) for i in re.findall(r"'([\w-]+)'", m)}
    own, gone = named('gone|replaces'), {i.split('-')[0] for i in named('gone')}  # (built by hand, or gone; and what the scan took for a building, though none ever stood there: the unmapped faces of its model)
    def outline(b): off = union_all([shapely.Polygon(b['corners'][r[0]][:, [0, 2]]).buffer(.05, **M) for r, _, w in b['cells'] if not w]) if f"m{b['f']}" in gone else None; return [p if off is None else p.difference(off) for p in b['outline']]
    city = [(bool(own & {c[2] for c in b['cells']}), g) for b in pickle.load(open(f'{RAW}/city.pkl', 'rb')) for p in outline(b) for g in polys(p)]; built, hand = (shapely.STRtree([g for h, g in city if h == k]) for k in (False, True))
    return built, shapely.STRtree(np.array(flat(p.buffer(-.2, **M) for p in built.geometries), object)), hand


def load():
    global SURVEY, MAPPED, ROADS, WALKS, BESIDE, DECKS, BUILT, DEEP, HAND; BUILT, DEEP, HAND = walls()
    kind, geo = [], []
    for f in json.load(open(f'{RAW}/paving.json', encoding='utf-8')):
        g = shape(f)
        if g is not None: kind.append(f['c']); geo.append(g)
    SURVEY = np.array(kind), np.array(geo, object)
    span = json.load(open(f'{RAW}/bridges.json')); WALKS = [shapely.Polygon(w).buffer(0) for d in span['decks'] for w in d['walks']]  # pavements on bridges, which the survey counts as road (tools/bridges.py)
    DECKS = [shapely.Polygon(d['outline']).buffer(0) for d in span['decks'] if d['kind'] < 2]                                     # a bridge is road from edge to edge, but for its pavements
    BESIDE = [shapely.Polygon(b).buffer(0) for b in span['beside']]  # the cutting right beside a bridge: what the survey has there is the bridge's own edge
    MAPPED, ROADS = [], []  # (kind, line or area, half width); (street, half width)
    for w in osm.WAYS.values():
        t = w.get('tags', {}); hw = t.get('highway')
        if hw in CAR and hw != 'service' and t.get('tunnel') in (None, 'no') and not t.get('bridge') and len(osm.line(w)) > 1: ROADS.append((shapely.LineString(osm.line(w)), road_width(t) / 2))
        if hw not in WALKW or t.get('indoor') == 'yes' or t.get('tunnel') == 'yes' or int(t.get('layer', '0') or 0) < 0: continue
        p = osm.line(w)
        if len(p) < 2: continue
        if t.get('footway') == 'crossing' or t.get('cycleway') == 'crossing': MAPPED.append(('cross', shapely.LineString(p), 1.9))
        elif t.get('area') == 'yes': g = osm.polygon(w); g is not None and MAPPED.append(('area', g, 0))
        else: MAPPED.append(('walk', shapely.LineString(p), WALKW[hw] / 2))


def block(at):
    bi, bj = at; x0, z0 = X0 + bi * T, Z0 + bj * T; S = BLOCK * T; near = shapely.box(x0 - 6, z0 - 6, x0 + S + 6, z0 + S + 6); kind, geo = SURVEY
    hit = shapely.intersects(geo, near); get = lambda *k: [shapely.intersection(g, near) for g in geo[hit & np.isin(kind, k)]]; join = lambda gs, r: union_all(flat(gs), grid_size=.02).buffer(r, **M)
    street = join(get('road', 'bridge'), .08); lots = join(get('parking', 'paved_sport_ground'), .08); drive = join(get('driveway'), .08)
    N = S + 12; seen = raster([g for g in (street, lots, drive) if not g.is_empty], N, x0 - 6, z0 - 6); new = []                # streets built since the survey
    for g, hw in ROADS:
        if not g.intersects(near): continue
        s = np.linspace(0, g.length, max(2, int(g.length) + 1)); i, j = (shapely.get_coordinates(shapely.line_interpolate_point(g, s)) - [x0 - 6, z0 - 6]).astype(int).T; bare = (i >= 0) & (j >= 0) & (i < N) & (j < N); bare[bare] = ~seen[j[bare], i[bare]]; e = np.flatnonzero(np.diff(np.r_[0, bare.astype(int), 0]))
        new += [substring(g, max(0, s[a] - 2), min(g.length, s[b - 1] + 2)).buffer(hw, cap_style='flat') for a, b in zip(e[::2], e[1::2]) if s[b - 1] - s[a] > 10]
    new += [d.intersection(near) for d in DECKS if d.intersects(near)]
    if new: street = union_all([street, *new], grid_size=.02)
    walks = [w for w in WALKS if w.intersects(near)]
    if walks: walks = union_all(walks).intersection(near); street = street.difference(walks.buffer(.08, **M)); lots, drive = lots.difference(walks), drive.difference(walks)
    mended = {k: union_all([g for q, r in MENDED if q == k and (g := shapely.Polygon(r)).intersects(near)] or [shapely.Polygon()]) for k in ('road', 'walk', 'drive', 'lawn', 'foot', 'flush')}
    turned = union_all([g.intersection(mended['foot']) for g in (street, lots, drive)], grid_size=.02); mended['walk'] = union_all([mended['walk'], turned], grid_size=.02)
    street, lots, drive = (g.difference(mended['walk']) for g in (union_all([street, mended['road']], grid_size=.02), lots, drive))
    if mended['drive']: street, lots, drive = street.difference(mended['drive']), lots.difference(mended['drive']), union_all([drive, mended['drive']], grid_size=.02)  # (tar without a kerb)
    asphalt = union_all([street, lots, drive], grid_size=.02).buffer(-.08, **M); asphalt = union_all([asphalt, *holes(asphalt, 2.5)], grid_size=.02)
    paved = union_all([join(get('sidewalk', 'pavement'), .3), mended['walk'].buffer(.1, **M)], grid_size=.02)  # (.3: reaches under the walls, no strip of lawn along a facade)
    if walks: paved = union_all([paved, walks], grid_size=.02)
    known = raster([asphalt, paved], N, x0 - 6, z0 - 6); extra, cross = [], []
    for what, g, hw in MAPPED:                                                        # mapped walks the survey has no surface for (new, or gravel under trees)
        if not g.intersects(near): continue
        if what == 'cross': cross.append(g.buffer(hw, cap_style='flat')); continue
        if what == 'area': extra.append(g.intersection(near)); continue
        s = np.linspace(0, g.length, max(2, int(g.length) + 1)); i, j = (shapely.get_coordinates(shapely.line_interpolate_point(g, s)) - [x0 - 6, z0 - 6]).astype(int).T; ok = (i >= 0) & (j >= 0) & (i < N) & (j < N)
        bare = ok & ~known[np.clip(j, 0, N - 1), np.clip(i, 0, N - 1)]
        if bare.sum() <= max(4, .35 * ok.sum()): continue
        e = np.flatnonzero(np.diff(np.r_[0, bare.astype(int), 0]))
        extra += [substring(g, max(0, s[a] - 1), min(g.length, s[b - 1] + 1)).buffer(hw, quad_segs=3) for a, b in zip(e[::2], e[1::2]) if s[b - 1] - s[a] > 2]
    paved = union_all(flat([paved, *extra]), grid_size=.02).difference(asphalt, grid_size=.02).buffer(-.12, **M).buffer(.12, **M).difference(asphalt, grid_size=.02)  # drops hair-thin leftovers
    solid = union_all([asphalt, paved], grid_size=.02); solid = union_all([solid.buffer(.45, **M).buffer(-.45, **M), *(h for h in holes(solid, 7) if h.area < 2 or 2 * h.area < .9 * h.length)], grid_size=.02)  # too small to be a lawn: a crack between walk and street, the thin tip of a wedge of grass, a hole of a metre or so, or a sliver (what a tree stands in stays)
    paved = union_all(flat([paved, solid.difference(asphalt, grid_size=.02)]), grid_size=.02).difference(asphalt, grid_size=.02)
    low = [b for b in BESIDE if b.intersects(near)]
    if low: low = union_all(low); asphalt, paved = (union_all(flat([g]), grid_size=.02).difference(low, grid_size=.02) for g in (asphalt, paved))
    if mended['lawn']: asphalt, paved = (union_all(flat([g]), grid_size=.02).difference(mended['lawn'], grid_size=.02) for g in (asphalt, paved))  # (wins over every other piece)
    built = BUILT.geometries.take(BUILT.query(near)); inner = (x0 - .05, z0 - .05, x0 + S + .05, z0 + S + .05)
    if len(built):  # on under the walls: an outline that moves a little never opens a strip along a facade (along a wall one under 90 cm is none: too narrow for grass; elsewhere one under half a metre). Drives only on campus
        built = union_all(built); whole = lambda *g: union_all(flat(g)); deep = built.buffer(-.3, **M); paved = whole(paved)
        def shut(g, more, reach, r): touch = whole(built.intersection(g.buffer(reach, **M))); return whole(whole(g, touch, deep.intersection(touch.buffer(UNDER, **M)), *more).buffer(r, **M).buffer(-r, **M))
        def under(g, *more): return whole(shut(g, more, .5, .25), shut(g, more, .9, .45).intersection(built.buffer(.9, **M)))
        if near.intersects(CAMPUS): asphalt = whole(under(whole(asphalt)).difference(paved, grid_size=.02))
        paved = under(paved, asphalt).difference(whole(asphalt), grid_size=.02)
    solid = union_all(flat([asphalt, paved]), grid_size=.02).buffer(.05, **M).buffer(-.05, **M)
    kerbed = union_all([street, lots]).buffer(.7, **M).difference(union_all([drive.buffer(.25, **M).difference(street.buffer(.1, **M)), *cross, turned.buffer(.6, **M), mended['flush']]))  # kerbs: the asphalt's outline where it is street or car park, not where a drive or a crosswalk meets it
    if low: kerbed = kerbed.difference(low.buffer(.5, **M))
    kerbed = kerbed.difference(union_all(HAND.geometries.take(HAND.query(near))).buffer(.35, **M))  # (nor along the wall of a landmark, whose measured outline is not among the built ones)
    return at, *(union_all(flat([shapely.clip_by_rect(g, *inner)])) for g in (asphalt, solid)), union_all(flat([shapely.clip_by_rect(kerbed, x0, z0, x0 + S, z0 + S)]))


def tidy(ring):  # a clean outline; and what lies under a building nobody sees, so a few lines do
    c = straighten.clean(ring); at = np.full(len(c), -1); i, b = DEEP.query(shapely.points(c), predicate='intersects'); at[i] = b; cut = np.flatnonzero(np.diff(at)) + 1; keep = []
    for r, b in zip(np.split(c, cut), np.split(at, cut)): keep.append(shapely.get_coordinates(shapely.LineString(r).simplify(UNDER - .4)) if b[0] >= 0 and len(r) > 2 else r)
    c = np.concatenate(keep); return c if len(c) > 3 else np.concatenate([c, c[:1]])


def straight(g, pool, done):  # every outline of an area made of lines and arcs
    P = polys(g); rings = [shapely.get_coordinates(r) for p in P for r in (p.exterior, *p.interiors)]; I, B = DEEP.query([shapely.box(*r.min(0) - 3, *r.max(0) + 3) for r in rings]); o = np.lexsort((B, I)); near = np.split(done.deep[B[o]], np.searchsorted(I[o], np.arange(1, len(rings)))); C = done(pool, tidy, rings, [(r.tobytes(), b.tobytes()) for r, b in zip(rings, near)], [-len(r) for r in rings])  # (near: the buildings about a ring)
    out, k = [], 0
    for p in P:
        n = 1 + len(p.interiors); a, *h = (shapely.make_valid(shapely.Polygon(r)) for r in C[k:k + n]); k += n; out.append(a.difference(union_all(flat(h)), grid_size=.02) if h else a)
    return union_all(flat(out), grid_size=.02)


def finish(job):  # one block again, from the clean outlines: the two surfaces, cut into cells, and the kerbs
    (bi, bj), asphalt, solid, kerbed = job; x0, z0 = X0 + bi * T, Z0 + bj * T; S = BLOCK * T; cells, kerbs, km = {}, {}, 0
    paved = union_all(flat([solid.difference(asphalt, grid_size=.02)])).buffer(-.35, **M).buffer(.35, **M)  # (what is thinner than 70 cm is where both outlines were meant to be one: the far side of a strip of grass along a street)
    paved = union_all(flat([asphalt, paved]), grid_size=.02).buffer(.3, **M).buffer(-.3, **M).difference(asphalt, grid_size=.02)          # and what is left of such a strip where it runs out is none
    A = [p for p in flat([asphalt]) if p.area > 6]; W = [p for p in flat([paved]) if p.area > 3]
    if not A and not W: return cells, kerbs, (0, 0, 0)
    C = shapely.coverage_simplify(shapely.coverage_clean(np.array(A + W, object), gap_width=.15), .2 if CAMPUS.intersects(shapely.box(x0, z0, x0 + S, z0 + S)) else .35); A, W = flat(C[:len(A)]), flat(C[len(A):]); inner = shapely.box(x0, z0, x0 + S, z0 + S)
    rects = [(i, j, X0 + i * T, Z0 + j * T) for i in range(bi, bi + BLOCK) for j in range(bj, bj + BLOCK)]
    for cls, G in ((1, A), (0, W)):
        for p in G:
            a, b, c, d = p.bounds
            for i, j, x, z in rects:
                if a < x + T + PAD and c > x - PAD and b < z + T + PAD and d > z - PAD:
                    for q in polys(shapely.clip_by_rect(p, x - PAD, z - PAD, x + T + PAD, z + T + PAD)): cells.setdefault((i, j), []).append((cls, q))
    asp = union_all(A) if A else shapely.Polygon(); shapely.prepare(asp); edge = shapely.boundary(asp).intersection(kerbed).intersection(inner); lines = [L for L in shapely.get_parts(edge) if L.geom_type == 'LineString' and L.length > 1e-6]
    for L in shapely.get_parts(shapely.line_merge(shapely.MultiLineString(lines))) if lines else []:
        if L.length < .8: continue
        m = L.interpolate(L.length / 2); e = L.interpolate(L.length / 2 + .05); dx, dz = e.x - m.x, e.y - m.y; l = np.hypot(dx, dz) or 1; km += L.length / 1000
        if not asp.contains(shapely.Point(m.x - dz / l * .25, m.y + dx / l * .25)): L = shapely.reverse(L)       # the road on the +90 degree side
        for i, j, x, z in rects:
            for q in shapely.get_parts(shapely.clip_by_rect(L, x, z, x + T, z + T)):
                if q.geom_type == 'LineString' and q.length > .4: kerbs.setdefault((i, j), []).append(shapely.get_coordinates(q))
    area = lambda G: sum(p.intersection(inner).area for p in G) / 1e4
    return cells, kerbs, (area(A), area(W), km)


class Done:  # what earlier runs worked out, by what went into it: after a correction by hand only what it touches is worked out again (minutes, else)
    def __init__(self):
        here = os.path.dirname(os.path.abspath(__file__)); text = ''.join(open(f'{here}/{n}.py', encoding='utf-8').read() for n in ('pack_paving', 'straighten', 'roadwidth', 'osm', 'packio', 'campus')); self.code = re.sub(r'\nMENDED = \[.*?\n\]\n', '', text, flags=re.S).encode() + repr([(n, os.path.getsize(f'{RAW}/{n}.json'), os.path.getmtime(f'{RAW}/{n}.json')) for n in ('paving', 'bridges', 'osm-main')]).encode()
        self.file = f'{RAW}/paving-done.pkl'; self.had, self.got = {}, {}
        if os.path.exists(self.file):
            try: self.had = pickle.load(open(self.file, 'rb'))
            except Exception: print('      data/raw/paving-done.pkl cannot be read: everything anew', flush=True)
        self.deep = np.array([int.from_bytes(hashlib.blake2b(w, digest_size=8).digest(), 'little') for w in shapely.to_wkb(DEEP.geometries)], np.uint64)

    def __call__(self, pool, f, jobs, stamps, order=None):
        keys = [hashlib.blake2b(b'|'.join([self.code, f.__name__.encode(), *(w if isinstance(w, bytes) else repr(w).encode() for w in s)]), digest_size=16).digest() for s in stamps]; todo = [i for i in (np.argsort(order) if order else range(len(jobs))) if keys[i] not in self.had]
        for i, r in zip(todo, pool.imap(f, [jobs[i] for i in todo])): self.had[keys[i]] = r
        self.got |= {k: self.had[k] for k in keys}; print(f'      {f.__name__}: {len(todo)} of {len(jobs)} anew', flush=True); return [self.had[k] for k in keys]

    def save(self):  # (whole or not at all)
        with open(self.file + '.new', 'wb') as f: pickle.dump(self.got, f)
        os.replace(self.file + '.new', self.file)


def main():
    global BUILT, DEEP, HAND
    t0 = time.time(); BUILT, DEEP, HAND = walls(); done = Done(); wkb = lambda *g: shapely.to_wkb(np.array(g, object)).tolist()
    with Pool(int(sys.argv[1]) if len(sys.argv) > 1 else 8, load) as pool:
        say = lambda *a: print(f'{time.time() - t0:4.0f} s:', *a, flush=True); blocks = [(i, j) for i in range(0, NC, BLOCK) for j in range(0, NC, BLOCK)]
        def into(b): x, z = X0 + b[0] * T, Z0 + b[1] * T; q = shapely.box(x - 6, z - 6, x + BLOCK * T + 6, z + BLOCK * T + 6); return b, [m for m in MENDED if shapely.Polygon(m[1]).intersects(q)], b''.join(wkb(*(g for t in (BUILT, HAND) for g in t.geometries.take(np.sort(t.query(q))))))
        got = {g[0]: g[1:] for g in done(pool, block, blocks, [into(b) for b in blocks])}; say('surfaces')
        asphalt, solid = (union_all(flat(g[k] for g in got.values()), grid_size=.02) for k in (0, 1)); n0 = shapely.get_num_coordinates(asphalt) + shapely.get_num_coordinates(solid); asphalt = straight(union_all([p for p in polys(asphalt) if p.area > 15]), pool, done); solid = straight(solid, pool, done); say('outlines')
        A, S = np.array(polys(asphalt), object), np.array(polys(solid), object); near = lambda G, i, j: union_all(flat([shapely.clip_by_rect(G, X0 + i * T - 6, Z0 + j * T - 6, X0 + (i + BLOCK) * T + 6, Z0 + (j + BLOCK) * T + 6)][0]))
        cells, kerbs, tot = {}, {}, np.zeros(3)
        jobs = [(b, near(A, *b), near(S, *b), got[b][2]) for b in blocks]
        for c, k, s in done(pool, finish, jobs, [(b, *wkb(*g)) for b, *g in jobs]): cells |= c; kerbs |= k; tot += s
        done.save(); say('cells')
    keys = sorted(set(cells) | set(kerbs)); ck, cn, kn, pc, pr, rl, kl, dx, dz = [], [], [], [], [], [], [], [], []
    def pts(r, i, j, closed):
        q = np.round((np.asarray(r)[:-1 if closed else None] - [X0 + i * T, Z0 + j * T]) * U).astype(int); q = q[np.r_[True, np.abs(np.diff(q, axis=0)).sum(1) > 0]]
        D = np.diff(q, axis=0, prepend=[[0, 0]]); dx.extend(D[:, 0]); dz.extend(D[:, 1]); return len(q)
    for (i, j) in keys:
        ck += [i, j]; cn.append(len(cells.get((i, j), []))); kn.append(len(kerbs.get((i, j), [])))
        for cls, p in cells.get((i, j), []):
            pc.append(cls); pr.append(1 + len(p.interiors))
            for r in (p.exterior, *p.interiors): rl.append(pts(r.coords, i, j, True))
        for r in kerbs.get((i, j), []): kl.append(pts(r, i, j, False))
    write('paving.tpk.gz', tpk({'x0': X0, 'z0': Z0, 't': T, 'u': U}, [('ck', ck, 'u8'), ('cn', cn, 'u16'), ('kn', kn, 'u16'), ('pc', pc, 'u8'), ('pr', pr, 'u16'), ('rl', rl, 'u16'), ('kl', kl, 'u16'), ('dx', dx, 'i16'), ('dz', dz, 'i16')]))
    pickle.dump({k: [(c, shapely.to_wkb(p)) for c, p in v] for k, v in cells.items()}, open(f'{RAW}/paved.pkl', 'wb'))
    print(f'{len(keys)} cells, {len(pc)} polygons, {len(kl)} kerb runs, {n0} -> {len(dx)} corners; asphalt {tot[0]:.0f} ha, walks {tot[1]:.0f} ha, kerb {tot[2]:.0f} km; {time.time() - t0:.0f} s')


if __name__ == '__main__': main()
