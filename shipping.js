// Shipping estimate by destination, used only at checkout.
// Ground rates below are ESTIMATES (USPS Ground Advantage, commercial/discounted, shipped from Florida).
// Replace the numbers with what Pirate Ship or PayPal Shipping quote you. Rows are weight in lb (1 to 5).
(function () {
  const CFG = window.JULESK_CONFIG;
  // Zone groups from Palm Coast FL: A = zones 1 to 4, B = zones 5 to 6, C = zones 7 to 8, D = AK, HI, territories, military
  const RATES = {
    A: [6.5, 7.5, 8.5, 9.5, 9.7],
    B: [7.5, 9.0, 10.5, 12.0, 13.0],
    C: [8.5, 11.0, 13.0, 15.0, 18.0],
    D: [11.5, 14.0, 17.0, 20.0, 22.0]
  };
  const PER_EXTRA_LB = { A: 0.9, B: 1.4, C: 2.0, D: 2.5 };
  const GROUP = {};
  const set = (g, list) => list.split(" ").forEach((s) => (GROUP[s] = g));
  set("A", "FL GA AL SC NC TN");
  set("B", "MS LA AR MO KY WV VA MD DC DE NJ PA NY CT RI MA OH IN IL MI WI TX OK IA KS");
  set("C", "ME NH VT MN NE SD ND CO NM WY MT ID UT AZ NV CA OR WA");
  set("D", "AK HI PR GU VI AS MP AA AE AP");
  const NAMES = { AL:"Alabama",AK:"Alaska",AZ:"Arizona",AR:"Arkansas",CA:"California",CO:"Colorado",CT:"Connecticut",DE:"Delaware",DC:"District of Columbia",FL:"Florida",GA:"Georgia",HI:"Hawaii",ID:"Idaho",IL:"Illinois",IN:"Indiana",IA:"Iowa",KS:"Kansas",KY:"Kentucky",LA:"Louisiana",ME:"Maine",MD:"Maryland",MA:"Massachusetts",MI:"Michigan",MN:"Minnesota",MS:"Mississippi",MO:"Missouri",MT:"Montana",NE:"Nebraska",NV:"Nevada",NH:"New Hampshire",NJ:"New Jersey",NM:"New Mexico",NY:"New York",NC:"North Carolina",ND:"North Dakota",OH:"Ohio",OK:"Oklahoma",OR:"Oregon",PA:"Pennsylvania",RI:"Rhode Island",SC:"South Carolina",SD:"South Dakota",TN:"Tennessee",TX:"Texas",UT:"Utah",VT:"Vermont",VA:"Virginia",WA:"Washington",WV:"West Virginia",WI:"Wisconsin",WY:"Wyoming",PR:"Puerto Rico",GU:"Guam",VI:"US Virgin Islands",AS:"American Samoa",MP:"Northern Mariana Islands",AA:"Military (Americas)",AE:"Military (Europe)",AP:"Military (Pacific)" };

  function estimate(state, weightLb) {
    const g = GROUP[state];
    if (!g) return 0;
    const lb = Math.max(1, Math.ceil(weightLb + (CFG.packagingLb || 0)));
    const t = RATES[g];
    return lb <= t.length ? t[lb - 1] : t[t.length - 1] + (lb - t.length) * PER_EXTRA_LB[g];
  }
  window.JULESK_SHIP = {
    estimate,
    // What the customer pays: the estimate minus what we cover, rounded up to the next 50 cents.
    surcharge(state, weightLb) {
      const extra = estimate(state, weightLb) - CFG.shippingCovered;
      return extra > 0 ? Math.ceil(extra * 2) / 2 : 0;
    },
    options(selected) {
      return Object.keys(NAMES).sort((a, b) => NAMES[a].localeCompare(NAMES[b]))
        .map((s) => '<option value="' + s + '"' + (s === selected ? " selected" : "") + ">" + NAMES[s] + "</option>").join("");
    }
  };
})();
