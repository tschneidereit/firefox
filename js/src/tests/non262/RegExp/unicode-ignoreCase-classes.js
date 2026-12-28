// Case folding with the `u` and `v` flags in negated classes, back references and
// alternatives, for characters outside of ASCII.

const pairs = [
  ["\u0430", "\u0410"], // Cyrillic
  ["\u03b1", "\u0391"], // Greek
  ["\u0101", "\u0100"],
  ["k", "\u212a"], // KELVIN SIGN
  ["s", "\u017f"], // LATIN SMALL LETTER LONG S
  ["\u00df", "\u1e9e"], // sharp s
  ["\u10d0", "\u1c90"], // Georgian
];
const nonBmpPairs = [
  ["\u{10428}", "\u{10400}"], // Deseret
  ["\u{1e922}", "\u{1e900}"], // Adlam
];

for (const flags of ["iu", "iv"]) {
  for (const [a, b] of [...pairs, ...nonBmpPairs]) {
    for (const [x, y] of [[a, b], [b, a], [a, a]]) {
      assertEq(new RegExp(`^[^${x}]$`, flags).test(y), false);
      assertEq(new RegExp(`^[^${x}-${x}]$`, flags).test(y), false);
      assertEq(new RegExp(`^[${x}]$`, flags).test(y), true);
      assertEq(new RegExp(`^${x}$`, flags).test(y), true);
    }
  }
  for (const [a, b] of pairs) {
    for (const [x, y] of [[a, b], [b, a], [a, a]]) {
      assertEq(new RegExp(`^(.)\\1$`, flags).test(x + y), true);
      assertEq(new RegExp(`(?<=^\\1(.))$`, flags).test(x + y), true);
      assertEq(new RegExp(`^(.)\\1$`, flags).test(x + "z"), false);
    }
  }
  // Letters of ASCII, in a one-byte and in a two-byte string.
  for (const end of ["!", "\u4e2d"]) {
    assertEq("Hello1" + end, ("Hello1" + end).replace(new RegExp("[^a-z0-9]", flags), end));
    assertEq(new RegExp("[^a]", flags).exec("aA" + end)[0], end);
    assertEq(new RegExp("[^B-Y]", flags).exec("by" + end)[0], end);
  }
  assertEq(new RegExp("[^\u0430-\u044f\u0451]", flags).exec("\u041f\u0440\u0438\u0432\u0435\u0442, \u0401!")[0], ",");
  // The first of these alternatives that matches wins, whatever their order is.
  assertEq(new RegExp("\u017f|sx|sy|sz", flags).exec("sx")[0], "s");
  assertEq(new RegExp("\u017fa|s|sb|sc", flags).exec("sa")[0], "sa");
  assertEqArray("k\u212aK s\u017fS".match(new RegExp("\\w+", flags + "g")), ["k\u212aK", "s\u017fS"]);
  assertEq(new RegExp("\\b\u017f", flags).test("a\u017f"), false);
  assertEq(new RegExp("^\\W$", flags).test("\u017f"), false);
  // A different case pairing without the flag.
  assertEq(/^[^\u00df]$/i.test("\u1e9e"), true);
  assertEq(/^(.)\1$/i.test("\u1e9e\u00df"), false);
  assertEq(/^\w$/i.test("\u017f"), false);
}
assertEqArray(/[\q{\u0430b|x}]/iv.exec("\u0410B"), ["\u0410B"]);

if (typeof reportCompare === "function") {
  reportCompare(true, true);
}
