// Every hand-made landmark. A module exports:
//   name        for messages
//   replaces    OSM ids of measured buildings it draws itself: ['w114134159']
//   gone        those of them that never were buildings (a lorry the laser saw): their outlines are left out too
//   cuts        rings of world [x, z] whose measured roofs (and the walls under them) it takes the place of
//   moved       corners of the scan put right: [[x, z, to x, to z]...]
//   styles      what measured buildings near it are made of: { w139753873: ['brownstone', { wall: '#8f6a55' }] } (yale-styles.js)
//   build(k)    makes it, with the kit in ../landmark-kit.js. harkness.js is the example; tools/plan.py measures, tools/shoot.mjs shows it
//   measured    true: build() reads the surveyed outlines (k.find)
// The city's threads share them out (src/city-build.js), so none may count on another having been built before it.
import * as aacc from './aacc.js';
import * as afamHouse from './afam-house.js';
import * as artGallery from './art-gallery.js';
import * as battell from './battell.js';
import * as beinecke from './beinecke.js';
import * as berkeleyWlh from './berkeley-wlh.js';
import * as bettsGreenberg from './betts-greenberg.js';
import * as bicentennial from './bicentennial.js';
import * as bingham from './bingham.js';
import * as branfordCourts from './branford-courts.js';
import * as branfordSaybrook from './branford-saybrook.js';
import * as bridges from './bridges.js';
import * as britishArt from './british-art.js';
import * as broadway from './broadway.js';
import * as broadwayShops from './broadway-shops.js';
import * as canalTrail from './canal-trail.js';
import * as cemetery from './cemetery.js';
import * as chapelShops from './chapel-shops.js';
import * as chapelWalk from './chapel-walk.js';
import * as chapelSquare from './chapel-square.js';
import * as chapelYork from './chapel-york.js';
import * as chemistryResearch from './chemistry-research.js';
import * as christChurch from './christ-church.js';
import * as churchStreet from './church-street.js';
import * as cityHall from './city-hall.js';
import * as civic from './civic.js';
import * as collegeStreet from './college-street.js';
import * as connecticut from './connecticut.js';
import * as countyCourthouse from './county-courthouse.js';
import * as crossCampus from './cross-campus.js';
import * as davenportPierson from './davenport-pierson.js';
import * as divinity from './divinity.js';
import * as downtown from './downtown.js';
import * as durfee from './durfee.js';
import * as dwight from './dwight.js';
import * as elmStreet from './elm-street.js';
import * as elmWestShops from './elm-west-shops.js';
import * as engineering from './engineering.js';
import * as evansHall from './evans-hall.js';
import * as farnamLawrance from './farnam-lawrance.js';
import * as federalCourthouse from './federal-courthouse.js';
import * as federalPlaza from './federal-plaza.js';
import * as gardenSculptures from './garden-sculptures.js';
import * as greeley from './greeley.js';
import * as green from './green.js';
import * as greenChurches from './green-churches.js';
import * as greenFence from './green-fence.js';
import * as greenHall from './green-hall.js';
import * as hallOfRecords from './hall-of-records.js';
import * as harkness from './harkness.js';
import * as highStreetGate from './high-street-gate.js';
import * as hillhouse from './hillhouse.js';
import * as hillhouseEast from './hillhouse-east.js';
import * as healthCenter from './health-center.js';
import * as hillhouse17 from './hillhouse-17.js';
import * as hillhouseLower from './hillhouse-lower.js';
import * as lockStreet from './lock-street.js';
import * as trumbullNorth from './trumbull-north.js';
import * as whitney from './whitney.js';
import * as whitneyGrove from './whitney-grove.js';
import * as hillhouseEconomics from './hillhouse-economics.js';
import * as hospital from './hospital.js';
import * as houses from './houses.js';
import * as humanities from './humanities.js';
import * as ingalls from './ingalls.js';
import * as isps from './isps.js';
import * as jeCourtyard from './je-courtyard.js';
import * as kline from './kline.js';
import * as kroon from './kroon.js';
import * as laCasa from './la-casa.js';
import * as laboratories from './laboratories.js';
import * as lanmanWright from './lanman-wright.js';
import * as lawSchool from './law-school.js';
import * as linslyChittenden from './linsly-chittenden.js';
import * as livingVillage from './living-village.js';
import * as louisLunch from './louis-lunch.js';
import * as luceHall from './luce-hall.js';
import * as marshHall from './marsh-hall.js';
import * as medical from './medical.js';
import * as morseCourt from './morse-court.js';
import * as morseStiles from './morse-stiles.js';
import * as motw from './motw.js';
import * as murrayCourts from './murray-courts.js';
import * as murrayFranklin from './murray-franklin.js';
import * as nacc from './nacc.js';
import * as oldCampus from './old-campus.js';
import * as oldCampusStatues from './old-campus-statues.js';
import * as olmo from './olmo.js';
import * as osborn from './osborn.js';
import * as parkStreet from './park-street.js';
import * as parkStreetGable from './park-street-gable.js';
import * as broadway86 from './broadway-86.js';
import * as parkStreetWest from './park-street-west.js';
import * as payneWhitney from './payne-whitney.js';
import * as peabody from './peabody.js';
import * as phelps from './phelps.js';
import * as piersonCourts from './pierson-courts.js';
import * as powerPlant from './power-plant.js';
import * as publicLibrary from './public-library.js';
import * as rayTompkins from './ray-tompkins.js';
import * as rosenkranz from './rosenkranz.js';
import * as roseWalk from './rose-walk.js';
import * as rudolph from './rudolph.js';
import * as saybrookCourts from './saybrook-courts.js';
import * as scienceHill from './science-hill.js';
import * as sillimanCourt from './silliman-court.js';
import * as sillimanTd from './silliman-td.js';
import * as skullBones from './skull-bones.js';
import * as skyline from './skyline.js';
import * as sss from './sss.js';
import * as stMarys from './st-marys.js';
import * as stations from './stations.js';
import * as sterling from './sterling.js';
import * as stilesCourt from './stiles-court.js';
import * as streetHall from './street-hall.js';
import * as thomasMore from './thomas-more.js';
import * as tombs from './tombs.js';
import * as trinityGreen from './trinity-green.js';
import * as trumbullJeHopper from './trumbull-je-hopper.js';
import * as trustTower from './trust-tower.js';
import * as tsaiCity from './tsai-city.js';
import * as unitedChurch from './united-church.js';
import * as universityTheatre from './university-theatre.js';
import * as upperHill from './upper-hill.js';
import * as vanderbilt from './vanderbilt.js';
import * as watsonCenter from './watson-center.js';
import * as watsonHall from './watson-hall.js';
import * as weirHall from './weir-hall.js';
import * as welch from './welch.js';
import * as whitmanGate from './whitman-gate.js';
import * as whitneyNorth from './whitney-north.js';
import * as whitneyShops from './whitney-shops.js';
import * as willoughbys from './willoughbys.js';
import * as wolfsHead from './wolfs-head.js';
import * as woodbridge from './woodbridge.js';
import * as yaleBookstore from './yale-bookstore.js';
import * as yorkStreet from './york-street.js';
import * as branfordYork from './branford-york.js';
import * as edwardsYork from './edwards-york.js';
import * as saybrookYork from './saybrook-york.js';
import * as yorkCorner from './york-corner.js';
import * as yorkGarden from './york-garden.js';
import * as yorkGatehouse from './york-gatehouse.js';
import * as yorkTowers from './york-towers.js';
import * as streetChanges from './street-changes.js';
import * as churchElm from './church-elm.js';
import * as collegeWall from './college-wall.js';
import * as whitneyAvenue from './whitney-avenue.js';
import * as chapelOrange from './chapel-orange.js';
import * as orangeStreet from './orange-street.js';
import * as templeWhitney from './temple-whitney.js';
import * as whitneyRow from './whitney-row.js';
import * as orangeCourt from './orange-court.js';
import * as trumbullStreet from './trumbull-street.js';
import * as chapelState from './chapel-state.js';
import * as chapelArchive from './chapel-archive.js';
import * as collegeStreetHalls from './college-street-halls.js';
import * as audubonStreet from './audubon-street.js';

export const LANDMARKS = [
  aacc, afamHouse, artGallery, battell, beinecke, berkeleyWlh, bettsGreenberg, bicentennial, bingham, branfordCourts, branfordSaybrook, bridges, britishArt,
  broadway, broadwayShops, canalTrail, cemetery, chapelShops, chapelSquare, chapelWalk, chapelYork, chemistryResearch, christChurch, churchStreet, cityHall, civic, collegeStreet, connecticut, countyCourthouse,
  crossCampus, sillimanCourt, davenportPierson, divinity, downtown, durfee, dwight, elmStreet, elmWestShops, engineering, evansHall, farnamLawrance,
  federalCourthouse, federalPlaza, gardenSculptures, greeley, green, greenChurches, greenFence, greenHall, hallOfRecords, harkness, healthCenter, hillhouse17, hillhouseLower, lockStreet, trumbullNorth, whitney, whitneyGrove, highStreetGate, hillhouse,
  hillhouseEast, hillhouseEconomics, hospital, houses, humanities, ingalls, isps, jeCourtyard, kline, kroon, laCasa, laboratories, lanmanWright, lawSchool,
  linslyChittenden, louisLunch, luceHall, marshHall, medical, morseCourt, morseStiles, motw, murrayCourts, murrayFranklin, nacc, oldCampus, oldCampusStatues, olmo, churchElm, collegeWall, whitneyAvenue, chapelOrange, orangeStreet, templeWhitney, whitneyRow, orangeCourt, trumbullStreet, chapelState, chapelArchive, collegeStreetHalls, audubonStreet, osborn, parkStreet, parkStreetGable, broadway86, parkStreetWest,
  payneWhitney, peabody, phelps, piersonCourts, powerPlant, publicLibrary, rayTompkins, rosenkranz, roseWalk, rudolph, saybrookCourts, scienceHill, sillimanTd, skullBones, skyline, sss, stMarys,
  stations, sterling, stilesCourt, streetChanges, streetHall, thomasMore, tombs, trinityGreen, trumbullJeHopper, trustTower, tsaiCity, unitedChurch, universityTheatre, livingVillage, upperHill, vanderbilt,
  watsonCenter, watsonHall, weirHall, welch, whitmanGate, whitneyNorth, whitneyShops, willoughbys, wolfsHead, woodbridge, yaleBookstore, yorkStreet, branfordYork, edwardsYork, saybrookYork, yorkCorner, yorkGarden, yorkGatehouse, yorkTowers,
];
