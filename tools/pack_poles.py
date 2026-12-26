# Which of the scan's trees are none. From above, a mast with its wires, a traffic signal, the edge of a car park or a parked truck looks to the
# laser like a crown; but in July a crown is green, and in near infrared bright.
#   python tools/pack_poles.py   -> data/raw/poles.json, rows of trees.npy that tools/place.mjs leaves out   (seconds; after pack_trees.py and fetch_green.py)
# On the campus every one of them was looked at in the state's photo of March 2023, 7.5 cm to the dot: what stood there with branches stays a tree,
# even with no leaf in July (behind a tall building that leans over it in the picture, in its shade, cut down in between). Further out only the plain cases go.
import hashlib, json
import numpy as np
from scipy.spatial import cKDTree
from campus import CORE, RAW

D = .6; CAMPUS = (-700, -1150, 700, 560)  # metres a cell in summer.npy; x0, z0, x1, z1
TREES = [  # no leaves, and trees all the same (x, z)
    (531, -106), (-530, -911), (-201, -7), (514, -836), (-501, -977), (493, 136), (536, 95), (-547, -909), (-354, 208), (-332, 168), (-489, -972),
    (379, -99), (-264, 280), (168, -205), (338, -25), (-556, -919), (-485, -358), (-35, 202), (470, -254), (641, -17), (-536, -952), (-509, 152),
    (385, -109), (-537, -858), (-535, -855), (-275, 273), (200, 117), (-311, 133)]
POLES = [  # a little green about them, and no trees: signals and masts over a verge, lorries, the trellis round Kline Tower, sculptures, the substation, car park decks
    (-635, -563), (-427, -457), (26, -99), (60, -1065), (497, -201), (603, 520), (-589, 26), (-650, -528), (-290, -451), (37, -119), (-599, -1001),
    (-287, -898), (307, 93), (-273, -890), (412, 90), (-210, 522), (224, 404), (408, 21), (-90, -305), (527, 372), (390, -147), (-689, -61),
    (-159, -636), (315, 98), (-527, -380), (651, -9), (414, 155), (-588, -501), (-133, -321), (-519, -389), (-289, -76), (-197, 503), (108, -850),
    (427, -301), (446, -321), (550, -615), (387, 55), (555, -988), (-576, -479), (-203, 537), (568, -1037), (125, -851), (-522, -386), (-332, -568),
    (443, -758), (-648, -608), (-241, 438), (429, 346), (690, -804), (-199, 530), (173, 413), (-206, 543), (44, -744), (-191, 516), (-56, -1002),
    (15, -829), (699, -999), (448, -220), (22, -1070), (-578, -439), (439, -759), (550, 550), (343, 283), (446, -757), (-195, 523), (675, -929),
    (597, -998), (-420, 153), (-146, -640), (431, -762), (434, -761), (-573, -446), (-557, -416), (-495, -185), (-566, -428), (-542, -404),
    (-509, -1039), (175, -517), (545, -563), (-305, 398), (-635, 150), (564, 477), (610, -990), (202, -510), (-585, -435), (-576, -484), (641, -834),
    (-220, -498), (512, -428), (-625, -1146), (-679, -612), (-136, -594), (-508, 187), (-73, -795), (-68, -1040), (-45, -1077), (577, -655),
    (251, 418), (-390, 391), (-656, -524), (-603, -207), (-464, 96), (666, -164), (-681, -472), (551, 221), (594, -187), (628, -994), (-524, -1035),
    (568, -1002), (646, -981), (429, 252), (-579, 165), (-470, -283), (-376, -63), (278, 442), (670, -171), (-404, 303), (-517, -393), (643, -963),
    (-568, -1099), (-409, 381), (-165, -740), (-49, -983), (556, -597), (625, -986), (-586, -652), (610, -230), (689, -203), (-512, 314),
    (-416, -535), (-338, -563), (656, -975), (-55, -800), (591, -1032), (-574, -1142), (666, -337), (-548, -999), (-469, 337), (521, 115),
    (629, -799), (-428, -406), (597, -710), (-667, 97), (539, 88), (-294, 367), (388, 139), (697, -320), (466, 187), (678, 342), (633, -969),
    (681, -191), (-693, 555), (-264, -354), (420, 24)]


def leaves(T, S):  # the greenest half of a crown there is about each: 0 and less is stone, tar and metal, .3 a tree in leaf
    S = S.astype(np.float32); V = (S[..., 3] - S[..., 0]) / (S[..., 3] + S[..., 0] + 1); P = 14; n = V.shape[0]; yy, xx = np.mgrid[-P:P + 1, -P:P + 1]; far = np.hypot(yy, xx) * D; half = np.full(len(T), 1.); any_ = np.ones(len(T), bool)
    for i, (x, z, _, c) in enumerate(T):
        a, b = int((x - CORE['x0']) / D), int((z - CORE['z0']) / D); r = max(c, 1.2)
        if P <= a < n - P and P <= b < n - P: v = V[b - P:b + P + 1, a - P:a + P + 1][far <= r + 1.8]; k = min(len(v), max(4, int(np.pi * r * r / D / D * .5))); half[i] = np.sort(v)[-k:].mean(); any_[i] = (v > .06).any()
    return half, any_


if __name__ == '__main__':
    T = np.load(f'{RAW}/trees.npy'); half, green = leaves(T, np.load(f'{RAW}/summer.npy')); by = cKDTree(T[:, :2]); x, z, _, c = T.T; x0, z0, x1, z1 = CAMPUS
    here = (x > x0) & (x < x1) & (z > z0) & (z < z1); small = c <= 3.6; no = small & np.where(here, half < .02, (half < -.02) & ~green)
    for l, v in ((TREES, False), (POLES, True)):
        d, i = by.query(l); no[i[d < 1.5]] = v
        for p in np.array(l)[d >= 1.5]: print('the scan has nothing at', *p)
    json.dump({'of': hashlib.sha1(open(f'{RAW}/trees.npy', 'rb').read()).hexdigest(), 'rows': np.flatnonzero(no).tolist()}, open(f'{RAW}/poles.json', 'w')); print(f'{no.sum()} of {len(T)} are no trees, {(no & here).sum()} of them on the campus')
