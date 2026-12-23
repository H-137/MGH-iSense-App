/* iSense Curator · live PHI check
 * Runs on the iPad only. No network, no model: pattern rules plus small word lists.
 * scan(text, opts) returns a list of hits: {term, kind, start, end}.
 * The same check runs on every typed field in the workflow (see FIELDS in data.js).
 */
(function (global) {
  'use strict';

  // Boston-area neighborhoods, nearby towns and common New England places.
  // Kept short and coarse on purpose; the nurse can always choose "Keep".
  var PLACES = ('Boston,Dorchester,Roxbury,Mattapan,Jamaica Plain,Roslindale,West Roxbury,Hyde Park,Brighton,Allston,Charlestown,' +
    'East Boston,South Boston,Southie,South End,North End,Back Bay,Beacon Hill,Fenway,Mission Hill,Chinatown,Seaport,Eastie,' +
    'Cambridge,Somerville,Brookline,Newton,Watertown,Waltham,Medford,Malden,Everett,Chelsea,Revere,Winthrop,Quincy,Milton,' +
    'Dedham,Needham,Wellesley,Lexington,Arlington,Belmont,Lynn,Salem,Peabody,Saugus,Melrose,Stoneham,Woburn,Burlington,' +
    'Braintree,Weymouth,Hingham,Hull,Cohasset,Scituate,Marshfield,Plymouth,Brockton,Randolph,Canton,Norwood,Framingham,' +
    'Natick,Worcester,Lowell,Lawrence,Haverhill,Methuen,Andover,Gloucester,Rockport,Marblehead,Swampscott,Beverly,Danvers,' +
    'Taunton,Fall River,New Bedford,Cape Cod,Hyannis,Falmouth,Nantucket,Martha\'s Vineyard,Springfield,Pittsfield,Chicopee,' +
    'Providence,Pawtucket,Nashua,Manchester,Portland,Maine,New Hampshire,Vermont,Rhode Island,Connecticut,Massachusetts,' +
    'Florida,New York,Brooklyn,Bronx,Queens,Puerto Rico,San Juan,Haiti,Cape Verde,Ireland,Dublin,Cork,Galway,Italy,Sicily,' +
    'Portugal,Azores,Lisbon,Brazil,Dominican Republic,Santo Domingo,Jamaica,Vietnam,Saigon,China,Guatemala,El Salvador,' +
    'Colombia,Mexico,Greece,Lebanon,Poland,Russia,Ukraine,Korea,India,Somalia,Ethiopia,Nigeria,Ghana,Trinidad,Barbados,' +
    'Mass General,MGH,Brigham,Spaulding,Hebrew SeniorLife,Lahey,Beth Israel,Tufts,Faulkner').split(',');

  // Common first names (US, older cohorts weighted). Used only when a capitalized word
  // starts a sentence, where capitals can't be trusted.
  var FIRST = ('Mary,Patricia,Linda,Barbara,Elizabeth,Jennifer,Maria,Susan,Margaret,Dorothy,Lisa,Nancy,Karen,Betty,Helen,Sandra,' +
    'Donna,Carol,Ruth,Sharon,Michelle,Laura,Sarah,Kimberly,Deborah,Jessica,Shirley,Cynthia,Angela,Melissa,Brenda,Amy,Anna,Rebecca,' +
    'Virginia,Kathleen,Pamela,Martha,Debra,Amanda,Stephanie,Carolyn,Christine,Marie,Janet,Catherine,Frances,Ann,Joyce,Diane,Alice,' +
    'Julie,Heather,Teresa,Doris,Gloria,Evelyn,Jean,Cheryl,Mildred,Katherine,Joan,Ashley,Judith,Rose,Janice,Kelly,Nicole,Judy,' +
    'Christina,Kathy,Theresa,Beverly,Denise,Tammy,Irene,Jane,Lori,Rachel,Marilyn,Andrea,Kathryn,Louise,Sara,Anne,Jacqueline,Wanda,' +
    'Bonnie,Julia,Ruby,Lois,Tina,Phyllis,Norma,Paula,Diana,Annie,Lillian,Emily,Robin,Peggy,Crystal,Gladys,Rita,Dawn,Connie,Florence,' +
    'Edna,Tiffany,Carmen,Rosa,Cindy,Grace,Wendy,Victoria,Edith,Kim,Sherry,Sylvia,Josephine,Thelma,Shannon,Sheila,Ethel,Ellen,Elaine,' +
    'Marjorie,Carrie,Charlotte,Monica,Esther,Pauline,Emma,Juanita,Anita,Rhonda,Hazel,Amber,Eva,Debbie,April,Leslie,Clara,Lucille,' +
    'James,John,Robert,Michael,William,David,Richard,Charles,Joseph,Thomas,Christopher,Daniel,Paul,Mark,Donald,George,Kenneth,Steven,' +
    'Edward,Brian,Ronald,Anthony,Kevin,Jason,Matthew,Gary,Timothy,Jose,Larry,Jeffrey,Frank,Scott,Eric,Stephen,Andrew,Raymond,Gregory,' +
    'Joshua,Jerry,Dennis,Walter,Patrick,Peter,Harold,Douglas,Henry,Carl,Arthur,Ryan,Roger,Joe,Juan,Jack,Albert,Jonathan,Justin,Terry,' +
    'Gerald,Keith,Samuel,Willie,Ralph,Lawrence,Nicholas,Roy,Benjamin,Bruce,Brandon,Adam,Harry,Fred,Wayne,Billy,Steve,Louis,Jeremy,' +
    'Aaron,Randy,Howard,Eugene,Carlos,Russell,Bobby,Victor,Martin,Ernest,Phillip,Todd,Jesse,Craig,Alan,Shawn,Clarence,Sean,Philip,' +
    'Chris,Johnny,Earl,Jimmy,Antonio,Danny,Bryan,Tony,Luis,Mike,Stanley,Leonard,Nathan,Dale,Manuel,Rodney,Curtis,Norman,Allen,Marvin,' +
    'Vincent,Glenn,Jeffery,Travis,Jeff,Chad,Jacob,Lee,Melvin,Alfred,Kyle,Francis,Bradley,Jesus,Herbert,Frederick,Ray,Joel,Edwin,Don,' +
    'Eddie,Ricky,Troy,Randall,Barry,Alexander,Bernard,Mario,Leroy,Francisco,Marcus,Micheal,Theodore,Clifford,Miguel,Oscar,Jay,Jim,' +
    'Tom,Calvin,Alex,Jon,Ronnie,Bill,Lloyd,Tommy,Leon,Derek,Warren,Darrell,Jerome,Floyd,Leo,Alvin,Tim,Wesley,Gordon,Dean,Greg,Jorge,' +
    'Dustin,Pedro,Derrick,Dan,Lewis,Zachary,Corey,Herman,Maurice,Vernon,Roberto,Clyde,Glen,Hector,Shane,Ricardo,Sam,Rick,Lester,' +
    'Brent,Ramon,Charlie,Tyler,Gilbert,Gene,Marc,Reginald,Ruben,Brett,Angel,Nathaniel,Rafael,Leslie,Edgar,Milton,Raul,Ben,Chester,' +
    'Cecil,Duane,Franklin,Andre,Elmer,Brad,Gabriel,Ron,Mitchell,Roland,Arnold,Harvey,Jared,Adrian,Karl,Cory,Claude,Erik,Darryl,' +
    'Jamie,Neil,Jessie,Christian,Javier,Fernando,Clinton,Ted,Mathew,Tyrone,Darren,Lonnie,Lance,Cody,Julio,Kelly,Kurt,Allan,Nelson,' +
    'Guy,Clayton,Hugh,Max,Dwayne,Dwight,Armando,Felix,Jimmie,Everett,Jordan,Ian,Wallace,Ken,Bob,Jaime,Casey,Alfredo,Alberto,Dave,' +
    'Ivan,Johnnie,Sidney,Byron,Julian,Isaac,Morris,Clifton,Willard,Daryl,Ross,Virgil,Andy,Marshall,Salvatore,Perry,Kirk,Sergio,' +
    'Marion,Tracy,Seth,Kent,Terrance,Rene,Eduardo,Terrence,Enrique,Freddie,Wade,Maureen,Bridget,Colleen,Eileen,Siobhan,Agnes,' +
    'Bernadette,Mae,Dot,Peg,Fran,Gerry,Kathy,Nora,Sheila,Fatima,Ana,Lucia,Rosa,Graça,Joao,Manny,Tito,Nguyen,Mei').split(',');

  // Capitalized words that are not PHI. Sense vocabulary, faith, sports, languages and app terms.
  var ALLOW = ('I,I\'m,I\'d,I\'ll,I\'ve,OK,TV,iPad,AM,PM,A,An,The,And,But,Or,So,If,When,Then,Also,Not,No,Yes,He,She,They,We,You,It,His,Her,' +
    'Their,My,Our,Your,Has,Had,Have,Likes,Loves,Prefers,Wants,Needs,Calls,Ran,Was,Is,Are,Can,Could,Would,Should,Will,Please,Ask,' +
    'Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday,Mondays,Tuesdays,Wednesdays,Thursdays,Fridays,Saturdays,Sundays,January,February,March,April,May,June,July,August,September,' +
    'October,November,December,Christmas,Easter,Thanksgiving,Hanukkah,Ramadan,Eid,Passover,Diwali,Sabbath,Mass,Rosary,' +
    'God,Lord,Jesus,Christ,Mary,Allah,Buddha,Bible,Quran,Torah,Catholic,Protestant,Baptist,Jewish,Muslim,Hindu,Buddhist,' +
    'Christian,Orthodox,Pentecostal,Methodist,Episcopal,Lutheran,Amen,English,Spanish,Portuguese,Haitian,Creole,French,Italian,' +
    'Chinese,Cantonese,Mandarin,Vietnamese,Russian,Arabic,Greek,Polish,Irish,American,Korean,Somali,Cape,Verdean,Kriolu,' +
    'Red,Sox,Patriots,Pats,Celtics,Bruins,Revolution,Yankees,Fenway,Sinatra,Elvis,Beatles,Motown,Jazz,Gospel,Country,Opera,' +
    'Glasses,Hearing,Dentures,Coffee,Tea,Radio,Music,News,Walk,Prayer,Reading,Night,Morning,Note,Sound,Smell,Touch,Taste,Sight,' +
    'Comfort,Routine,Summary,Cart,Avoid,Nurse,Nurses,Family,Friend,Dog,Cat,Doctor,Mom,Mum,Dad,Mother,Father,Grandma,Grandpa,' +
    'Nana,Papa,Wife,Husband,Son,Daughter,Sister,Brother,Aunt,Uncle,Navy,Army,Marines,Air,Force,Veteran,WWII,Korea,Vietnam').split(',');

  var MONTHS = 'Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?';
  var STREET = 'Street|St|Avenue|Ave|Road|Rd|Lane|Ln|Drive|Dr|Way|Court|Ct|Place|Pl|Boulevard|Blvd|Terrace|Ter|Circle|Cir|Square|Sq|Parkway|Pkwy|Highway|Hwy';

  var setFirst = Object.create(null), setAllow = Object.create(null);
  FIRST.forEach(function (w) { setFirst[w] = 1; });
  ALLOW.forEach(function (w) { setAllow[w] = 1; });
  var placeRe = new RegExp('\\b(' + PLACES.slice().sort(function (a, b) { return b.length - a.length; })
    .map(function (p) { return p.replace(/[.*+?^${}()|[\]\\']/g, '\\$&'); }).join('|') + ')\\b', 'g');

  var KIND_TEXT = {
    place: 'a place name', name: 'a person’s name', lastname: 'a last name', address: 'an address',
    date: 'a date', number: 'a record or ID number', contact: 'a phone number or email', age: 'an age over 89'
  };

  function overlaps(hits, s, e) {
    for (var i = 0; i < hits.length; i++) if (s < hits[i].end && e > hits[i].start) return true;
    return false;
  }
  function push(hits, m, kind, idx) {
    var s = idx == null ? m.index : idx, e = s + m[0].length;
    if (!overlaps(hits, s, e)) hits.push({ term: m[0], kind: kind, start: s, end: e });
  }
  function each(re, text, fn) { re.lastIndex = 0; var m; while ((m = re.exec(text))) { fn(m); if (!re.global) break; } }

  /**
   * opts.mode: 'name' for the preferred-name field (first name or nickname only).
   * opts.allow: words the nurse has kept, plus the patient's preferred name.
   */
  function scan(text, opts) {
    opts = opts || {};
    var hits = [];
    if (!text || !text.trim()) return hits;
    var allow = Object.create(null);
    (opts.allow || []).forEach(function (w) { if (w) allow[String(w).toLowerCase()] = 1; });
    var allowed = function (t) { return allow[t.toLowerCase()]; };

    if (opts.mode === 'name') {
      // Only one word survives. A title chip handles Mr./Mrs./Ms.
      var words = text.trim().replace(/^(Mr|Mrs|Ms|Miss|Dr)\.?\s+/i, '').split(/\s+/);
      if (words.length > 1) {
        var rest = words.slice(1).join(' ');
        var at = text.lastIndexOf(rest);
        if (!allowed(rest)) hits.push({ term: rest, kind: 'lastname', start: at, end: at + rest.length });
      }
      each(/\d+/g, text, function (m) { push(hits, m, 'number'); });
      return hits;
    }

    each(/[\w.+-]+@[\w-]+\.[\w.]+/g, text, function (m) { push(hits, m, 'contact'); });
    each(/(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g, text, function (m) { push(hits, m, 'contact'); });
    each(new RegExp('\\b\\d{1,5}\\s+(?:[A-Z][a-z]+\\s){1,3}(?:' + STREET + ')\\b\\.?', 'g'), text, function (m) { push(hits, m, 'address'); });
    each(/\b[A-Za-z]{0,3}\d{5,}\b/g, text, function (m) { push(hits, m, 'number'); });
    each(/\b\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?\b/g, text, function (m) { push(hits, m, 'date'); });
    each(new RegExp('\\b(?:' + MONTHS + ')\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?\\b', 'g'), text, function (m) { push(hits, m, 'date'); });
    each(/\b(?:born|b\.)\s+(?:in\s+)?(?:19|20)\d{2}\b/gi, text, function (m) { push(hits, m, 'date'); });
    each(/\b(?:9\d|1[01]\d)\s*(?:years?\s*old|yrs?\s*old|y\/?o)\b/gi, text, function (m) { push(hits, m, 'age'); });
    each(placeRe, text, function (m) { if (!allowed(m[0])) push(hits, m, 'place'); });
    each(/\b(?:Dr|Mr|Mrs|Ms|Miss|Father|Sister|Rev)\.?\s+[A-Z][a-z]+(?:[-'][A-Z]?[a-z]+)?/g, text, function (m) {
      if (!allowed(m[0])) push(hits, m, 'name');
    });

    // Capitalized words. Mid-sentence capitals are treated as names unless allowed;
    // at the start of a sentence only known first names count.
    each(/\b[A-Z][a-z]+(?:['’-][A-Za-z]+)?\b/g, text, function (m) {
      var w = m[0], s = m.index;
      if (setAllow[w] || allowed(w) || overlaps(hits, s, s + w.length)) return;
      var before = text.slice(0, s).replace(/[\s“"'(]+$/, '');
      var sentenceStart = before === '' || /[.!?:;—]$/.test(before);
      if (sentenceStart && !setFirst[w]) return;
      // Two capitalized words in a row (Linda Murphy) are one hit.
      var after = text.slice(s + w.length).match(/^\s+([A-Z][a-z]+)\b/);
      var term = w, end = s + w.length;
      if (after && !setAllow[after[1]]) { term = w + after[0]; end = s + term.length; }
      hits.push({ term: term, kind: 'name', start: s, end: end });
    });

    hits.sort(function (a, b) { return a.start - b.start; });
    return hits;
  }

  /** Remove flagged terms, and a leading preposition that would be left dangling. */
  function strip(text, hits) {
    var out = text;
    hits.slice().sort(function (a, b) { return b.start - a.start; }).forEach(function (h) {
      var s = h.start, e = h.end;
      var pre = out.slice(0, s).match(/\b(?:in|from|at|near|on|of|to|named|called)\s+$/i);
      if (pre && h.kind !== 'name') s -= pre[0].length;
      out = out.slice(0, s) + out.slice(e);
    });
    return out.replace(/\s{2,}/g, ' ').replace(/\s+([.,;:!?])/g, '$1').replace(/^[\s,;]+/, '').replace(/,\s*\./g, '.').trim();
  }

  function describe(hits) {
    var kinds = [];
    hits.forEach(function (h) { if (kinds.indexOf(h.kind) < 0) kinds.push(h.kind); });
    var words = kinds.map(function (k) { return KIND_TEXT[k]; });
    var phrase = words.length === 1 ? words[0] : words.slice(0, -1).join(', ') + ' and ' + words[words.length - 1];
    return 'Looks like ' + phrase + '.';
  }

  global.PHI = { scan: scan, strip: strip, describe: describe };
})(typeof window !== "undefined" ? window : globalThis);
