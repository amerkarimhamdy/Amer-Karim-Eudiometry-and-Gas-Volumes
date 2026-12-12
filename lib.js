// Amer Karim Eudiometry and Gas Volumes - the volumes of gases that react and are produced, taken straight from the
// balanced equation and Gay-Lussac's law of combining volumes, with the contraction of the mixture (no DOM)
(function (root) {
  'use strict';

  // every entry lists the gases by their coefficient in the balanced equation, in order
  var REACTIONS = {
    'hydrogen-oxygen': {
      label: 'هيدروجين + أكسجين -> بخار ماء',
      equation: '2 H2 + O2 -> 2 H2O',
      reactants: [{ gas: 'H2', coefficient: 2 }, { gas: 'O2', coefficient: 1 }],
      products: [{ gas: 'H2O', coefficient: 2 }]
    },
    'methane-oxygen': {
      label: 'ميثان + أكسجين -> ثاني أكسيد الكربون + بخار ماء',
      equation: 'CH4 + 2 O2 -> CO2 + 2 H2O',
      reactants: [{ gas: 'CH4', coefficient: 1 }, { gas: 'O2', coefficient: 2 }],
      products: [{ gas: 'CO2', coefficient: 1 }, { gas: 'H2O', coefficient: 2 }]
    },
    'carbon-monoxide-oxygen': {
      label: 'أول أكسيد الكربون + أكسجين -> ثاني أكسيد الكربون',
      equation: '2 CO + O2 -> 2 CO2',
      reactants: [{ gas: 'CO', coefficient: 2 }, { gas: 'O2', coefficient: 1 }],
      products: [{ gas: 'CO2', coefficient: 2 }]
    },
    'nitrogen-hydrogen': {
      label: 'نيتروجين + هيدروجين -> أمونيا',
      equation: 'N2 + 3 H2 -> 2 NH3',
      reactants: [{ gas: 'N2', coefficient: 1 }, { gas: 'H2', coefficient: 3 }],
      products: [{ gas: 'NH3', coefficient: 2 }]
    },
    'hydrogen-chlorine': {
      label: 'هيدروجين + كلور -> كلوريد الهيدروجين',
      equation: 'H2 + Cl2 -> 2 HCl',
      reactants: [{ gas: 'H2', coefficient: 1 }, { gas: 'Cl2', coefficient: 1 }],
      products: [{ gas: 'HCl', coefficient: 2 }]
    }
  };

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }
  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }
  function reaction(key) {
    var r = REACTIONS[key];
    if (!r) throw new Error('التفاعل مش معروف: اختار واحد من التفاعلات المعروضة');
    return r;
  }

  // the volumes that react and the volumes produced, from one known gas and its volume
  function fromKnown(opts) {
    var o = opts || {};
    var r = reaction(String(o.reaction || '').trim());
    var gas = String(o.gas || '').trim();
    var volume = positive(o.volumeMl, 'حجم الغاز المعروف');
    var known = null;
    for (var i = 0; i < r.reactants.length; i++) {
      if (r.reactants[i].gas === gas) known = r.reactants[i];
    }
    if (!known) throw new Error('الغاز ' + gas + ' مش داخل في هذا التفاعل كمتفاعل');
    var unit = volume / known.coefficient;
    var used = r.reactants.map(function (x) {
      return { gas: x.gas, volumeMl: unit * x.coefficient };
    });
    var made = r.products.map(function (x) {
      return { gas: x.gas, volumeMl: unit * x.coefficient };
    });
    var reactantTotal = used.reduce(function (a, x) { return a + x.volumeMl; }, 0);
    var productTotal = made.reduce(function (a, x) { return a + x.volumeMl; }, 0);
    return {
      reaction: r.label,
      equation: r.equation,
      unitMl: unit,
      used: used,
      made: made,
      contractionMl: reactantTotal - productTotal,
      contractionWithWaterCondensedMl: reactantTotal - made.reduce(function (a, x) {
        return a + (x.gas === 'H2O' ? 0 : x.volumeMl);
      }, 0)
    };
  }

  // when the other gas is measured too, the smaller amount decides how far the reaction goes
  function withBoth(opts) {
    var o = opts || {};
    var r = reaction(String(o.reaction || '').trim());
    var first = String(o.gasA || '').trim();
    var second = String(o.gasB || '').trim();
    var vA = positive(o.volumeAMl, 'حجم الغاز الأول');
    var vB = positive(o.volumeBMl, 'حجم الغاز التاني');
    var a = null, b = null;
    for (var i = 0; i < r.reactants.length; i++) {
      if (r.reactants[i].gas === first) a = r.reactants[i];
      if (r.reactants[i].gas === second) b = r.reactants[i];
    }
    if (!a || !b || first === second) throw new Error('الغازين لازم يكونوا مختلفين وداخلين في التفاعل كمتفاعلين');
    var unitA = vA / a.coefficient;
    var unitB = vB / b.coefficient;
    var unit = Math.min(unitA, unitB);
    var limiting = unitA <= unitB ? first : second;
    var used = r.reactants.map(function (x) {
      return { gas: x.gas, volumeMl: unit * x.coefficient };
    });
    var made = r.products.map(function (x) {
      return { gas: x.gas, volumeMl: unit * x.coefficient };
    });
    var leftA = vA - unit * a.coefficient;
    var leftB = vB - unit * b.coefficient;
    return {
      reaction: r.label,
      equation: r.equation,
      limitingGas: limiting,
      unitMl: unit,
      used: used,
      made: made,
      leftOver: [{ gas: first, volumeMl: leftA }, { gas: second, volumeMl: leftB }],
      contractionMl: (vA + vB) - made.reduce(function (acc, x) { return acc + x.volumeMl; }, 0)
    };
  }

  function list() {
    return Object.keys(REACTIONS).map(function (k) {
      return { key: k, label: REACTIONS[k].label, equation: REACTIONS[k].equation };
    });
  }

  var api = { REACTIONS: REACTIONS, list: list, fromKnown: fromKnown, withBoth: withBoth };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Eudiometry = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);