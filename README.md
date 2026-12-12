# Amer Karim - Eudiometry and Gas Volumes

An Arabic study tool for the gas volume calculations in the Thanawiya Amma chemistry course: the volumes of gases that react and are produced at the same temperature and pressure, the contraction of the mixture, and which gas runs out first.

**Live page:** https://amerkarimhamdy.github.io/Amer-Karim-Eudiometry-and-Gas-Volumes/

This one works only in volumes. It never converts to moles, masses or the molar volume at STP, so it does not repeat the mole and stoichiometry tools: the ratios come straight from the coefficients of the balanced equation, which is Gay-Lussac's law of combining volumes.

## What it does

- **One known gas.** Pick a reaction, say which gas you measured and how much of it, and the page gives every other volume that reacts, every volume produced, the unit of the ratio, and the contraction of the mixture both with the steam counted as a gas and with it condensed.
- **Both gases measured.** Give both volumes and the page says which gas is used up first, what is left over of each, what is produced and the contraction.

The five reactions included are hydrogen with oxygen, methane with oxygen, carbon monoxide with oxygen, nitrogen with hydrogen, and hydrogen with chlorine.

## The chemistry

At the same temperature and pressure, the volumes of gases in a reaction are in the same ratio as the coefficients of the balanced equation:

    2 H2 + O2 -> 2 H2O        10 mL of H2 takes 5 mL of O2 and gives 10 mL of steam

The contraction is the volume of the reactants minus the volume of the products, both measured as gases. Water is the trap: counted as a gas it keeps the numbers large, and condensed it takes its whole volume out of the product side, so the same experiment has two different contractions. Both are shown.

## Running it

Open `index.html` in a browser. Nothing to install, no network calls, no tracking. The ratios live in `lib.js` and run unchanged in the browser and in Node.

```bash
npm test
```

## Tests

Ten tests in `test/eudiometry.test.js` with the built-in `node:test` runner: methane with oxygen in the two ways of counting the steam, hydrogen with oxygen, carbon monoxide with oxygen, nitrogen with hydrogen, the limiting gas with oxygen short and with oxygen in excess, the reaction list carrying its equations, the refusals for an unknown reaction, a gas that is not a reactant, a zero volume, two identical gases and text, the library loaded in a bare context with no `module` object, and that the page loads the same library the tests run.

## Licence

MIT, see `LICENSE`.