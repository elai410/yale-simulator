# The one place the map's origin and extents are set. Every builder imports these; src/campus.js mirrors the origin
# through data/yale.json, so the browser and the tools can never disagree.
#
# World frame: metres, +x east, +z south, y up. y = 0 is the ground at the origin (Cross Campus lawn).
# KX/KZ are the true lengths of a degree at this latitude (WGS84 series), so distances really are one to one.
import math

LAT0, LON0 = 41.31050, -72.92740  # Cross Campus lawn = world origin
_p = math.radians(LAT0)
KZ = 111132.954 - 559.822 * math.cos(2 * _p) + 1.175 * math.cos(4 * _p)
KX = 111412.84 * math.cos(_p) - 93.5 * math.cos(3 * _p) + 0.118 * math.cos(5 * _p)

# Fine ground grid (2 m) and the coarse surroundings (16 m). Sizes are whole multiples of 300 m terrain tiles.
CORE = {'x0': -1500, 'z0': -1800, 'size': 3000, 'd': 2}
OUTER = {'x0': -4352, 'z0': -4352, 'nx': 513, 'nz': 513, 'd': 16}  # reaches West Rock, East Rock and the harbour

RAW = 'data/raw'  # downloads and intermediate files (git-ignored)


def proj(lat, lon):
    """lat/lon (degrees) -> world x, z. Works on numbers and numpy arrays."""
    return (lon - LON0) * KX, -(lat - LAT0) * KZ


def unproj(x, z):
    """world x, z -> lat, lon."""
    return LAT0 - z / KZ, LON0 + x / KX
