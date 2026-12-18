// State map data for the US States film: per-state outline + county lines (azimuthal equal-area about the state's
// centroid, fitted to 1000x1000) and city pins, plus a whole-US Albers map. Source: us-atlas@3 (Census cartographic
// boundaries, public domain). usage (from a dir with us-atlas, topojson-client, d3-geo installed):
//   node tools/usd_geo.mjs <node_modules dir> src/USD/geo.json
import fs from "fs"; import path from "path"; import { createRequire } from "module";
const NM = process.argv[2], OUT = process.argv[3];
const req = createRequire(path.join(NM, "x.js"));
const topo = req("topojson-client"); const d3 = await import(path.join(NM, "d3-geo/src/index.js"));
const us = JSON.parse(fs.readFileSync(path.join(NM, "us-atlas/counties-10m.json")));
const AB = {Alabama:"al",Alaska:"ak",Arizona:"az",Arkansas:"ar",California:"ca",Colorado:"co",Connecticut:"ct",Delaware:"de",Florida:"fl",Georgia:"ga",Hawaii:"hi",Idaho:"id",Illinois:"il",Indiana:"in",Iowa:"ia",Kansas:"ks",Kentucky:"ky",Louisiana:"la",Maine:"me",Maryland:"md",Massachusetts:"ma",Michigan:"mi",Minnesota:"mn",Mississippi:"ms",Missouri:"mo",Montana:"mt",Nebraska:"ne",Nevada:"nv","New Hampshire":"nh","New Jersey":"nj","New Mexico":"nm","New York":"ny","North Carolina":"nc","North Dakota":"nd",Ohio:"oh",Oklahoma:"ok",Oregon:"or",Pennsylvania:"pa","Rhode Island":"ri","South Carolina":"sc","South Dakota":"sd",Tennessee:"tn",Texas:"tx",Utah:"ut",Vermont:"vt",Virginia:"va",Washington:"wa","West Virginia":"wv",Wisconsin:"wi",Wyoming:"wy"};
const CITY = {
  nc:{wilmington:[-77.9447,34.2257],raleigh:[-78.6382,35.7796]}, co:{denver:[-104.9903,39.7392]}, nd:{bismarck:[-100.7837,46.8083]},
  me:{augusta:[-69.7795,44.3106]}, ri:{providence:[-71.4128,41.824]}, nh:{concord:[-71.5376,43.2081]}, nv:{reno:[-119.8138,39.5296],carson:[-119.7674,39.1638]},
  ma:{boston:[-71.0589,42.3601],salem:[-70.8967,42.5195]}, ok:{okc:[-97.5164,35.4676]}, az:{phoenix:[-112.074,33.4484]}, mt:{helena:[-112.0391,46.5891],butte:[-112.5348,46.0038]},
  ny:{nyc:[-74.006,40.7128]}, ct:{waterbury:[-73.0515,41.5582]}, nm:{santafe:[-105.9378,35.687]}, wy:{teapot:[-106.22,43.25]}, md:{annapolis:[-76.4922,38.9784]},
  il:{springfield:[-89.6501,39.7817],chicago:[-87.6298,41.8781]}, ak:{anchorage:[-149.9003,61.2181],juneau:[-134.4197,58.3019]}, wi:{appleton:[-88.4154,44.2619]},
  sc:{columbia:[-81.0348,34.0007],edgefield:[-81.9298,33.7896]}, nj:{weehawken:[-74.0204,40.7695]}, tn:{nashville:[-86.7816,36.1627]}, id:{caldwell:[-116.6874,43.6629],boise:[-116.2023,43.615]},
  ky:{frankfort:[-84.8733,38.2009]}, la:{batonrouge:[-91.1871,30.4515]}, ca:{la:[-118.2437,34.0522],sf:[-122.4194,37.7749]}, tx:{dallas:[-96.797,32.7767]}, wv:{charleston:[-81.6326,38.3498],logan:[-81.9935,37.8487]},
  ks:{lawrence:[-95.2353,38.9717]}, mo:{haunsmill:[-93.84,39.73]}, wa:{tacoma:[-122.4443,47.2529]}, in:{indianapolis:[-86.1581,39.7684]},
  mi:{detroit:[-83.0458,42.3314]}, ga:{marietta:[-84.5499,33.9526],atlanta:[-84.388,33.749]}, ne:{omaha:[-95.9345,41.2565]}, ia:{lemars:[-96.1656,42.7942]},
  mn:{mankato:[-93.9994,44.1636]}, ut:{mountainmeadows:[-113.62,37.47]}, sd:{woundedknee:[-102.364,43.144]}, or:{salem:[-123.0351,44.9429]},
  vt:{montpelier:[-72.5754,44.2601]}, ar:{littlerock:[-92.2896,34.7465]}, va:{farmville:[-78.3917,37.302]}, al:{selma:[-87.0211,32.4074],montgomery:[-86.2999,32.3668]},
  ms:{philadelphia:[-89.1167,32.7715]}, oh:{kent:[-81.3579,41.1537]}, de:{wilmington:[-75.5466,39.7447]}, pa:{philadelphia:[-75.1652,39.9526]},
  fl:{ocoee:[-81.5442,28.5692]}, hi:{honolulu:[-157.8583,21.3069]},
};
const r = (n) => Math.round(n * 10) / 10;
const pathStr = (gen, g) => (gen(g) || "").replace(/\d+\.\d+/g, (m) => String(r(+m)));
const states = topo.feature(us, us.objects.states).features;
const out = { states: {}, us: {} };
for (const st of states) {
  const ab = AB[st.properties.name]; if (!ab) continue;
  const [lon, lat] = d3.geoCentroid(st);
  const proj = d3.geoAzimuthalEqualArea().rotate([-lon, -lat]).fitSize([1000, 1000], st);
  const gen = d3.geoPath(proj);
  const fips = st.id;
  const mesh = topo.mesh(us, us.objects.counties, (a, b) => a !== b && a.id.slice(0, 2) === fips && b.id.slice(0, 2) === fips);
  const [[x0, y0], [x1, y1]] = gen.bounds(st);
  const cities = {}; for (const [k, ll] of Object.entries(CITY[ab] || {})) { const p = proj(ll); cities[k] = [r(p[0]), r(p[1])]; }
  out.states[ab] = { name: st.properties.name, d: pathStr(gen, st), c: pathStr(gen, mesh), box: [r(x0), r(y0), r(x1), r(y1)], cities };
}
const pa = d3.geoAlbersUsa().fitExtent([[60, 60], [1860, 1020]], topo.feature(us, us.objects.nation));
const ga = d3.geoPath(pa);
for (const st of states) { const ab = AB[st.properties.name]; if (!ab) continue; const c = ga.centroid(st); out.us[ab] = { d: pathStr(ga, st), c: [r(c[0]), r(c[1])] }; }
fs.writeFileSync(OUT, JSON.stringify(out));
console.log(Object.keys(out.states).length, Object.keys(out.us).length, fs.statSync(OUT).size);
