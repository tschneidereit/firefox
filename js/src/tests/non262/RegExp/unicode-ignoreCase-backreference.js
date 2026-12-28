// |reftest| skip-if(!this.hasOwnProperty("Intl"))
// Back references with the `u` flag to letters outside of the BMP. Each regexp runs
// often enough to be compiled to native code.

for (const [a, b] of [["\u{10428}", "\u{10400}"], ["\u{1e922}", "\u{1e900}"]]) {
  for (const flags of ["iu", "iv"]) {
    const forward = new RegExp("^(.+)\\1$", flags);
    const backward = new RegExp("(?<=^\\1(.+))$", flags);
    for (let i = 0; i < 100; i++) {
      assertEq(forward.test(a + b), true);
      assertEq(forward.test("x" + b + "Xy" + "X" + a + "xY"), true);
      assertEq(forward.test(a + "\u{1f600}"), false);
      assertEq(backward.test(a + b), true);
    }
  }
}

if (typeof reportCompare === "function") {
  reportCompare(true, true);
}
