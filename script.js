const value = (id) => document.getElementById(id).value.trim();

function wholeNumber(id) {
  const text = value(id);
  if (!/^\d{1,100}$/.test(text)) {
    throw new Error("Enter a whole number that is 0 or more, such as 153.");
  }
  return BigInt(text);
}

function fraction(text) {
  let m = text.match(/^(-?\d{1,100})\/(-?\d{1,100})$/);
  if (m) {
    if (BigInt(m[2]) === 0n)
      throw new Error("A fraction cannot have 0 at the bottom.");
    return [BigInt(m[1]), BigInt(m[2])];
  }
  m = text.match(/^(-?)(\d{1,100})(?:\.(\d{1,100}))?$/);
  if (!m) throw new Error("Enter a number such as 42, -7, 2.5 or 8/4.");
  const decimals = m[3] || "";
  return [BigInt(m[1] + m[2] + decimals), 10n ** BigInt(decimals.length)];
}

const programs = {
  add() {
    const nums = ["a", "b", "c"].map((id) =>
      value(id) === "" ? NaN : Number(value(id)),
    );
    if (!nums.every(Number.isFinite))
      throw new Error("Enter a number in all three blanks.");
    const sum = Number((nums[0] + nums[1] + nums[2]).toPrecision(15));
    return ["Sum = " + sum, nums.join(" + ")];
  },
  pal() {
    const n = wholeNumber("p").toString();
    const reversed = [...n].reverse().join("");
    return [
      n === reversed
        ? `Yes, ${n} is a palindrome.`
        : `No, ${n} is not a palindrome.`,
      "Reversed: " + reversed,
    ];
  },
  arm() {
    const n = wholeNumber("m");
    const digits = [...n.toString()];
    const power = BigInt(digits.length);
    const total = digits.reduce((sum, d) => sum + BigInt(d) ** power, 0n);
    const working =
      digits.length <= 10
        ? digits.map((d) => `${d}^${power}`).join(" + ") + " = " + total
        : `Sum of each digit raised to ${power} = ${total}`;
    return [
      total === n
        ? `Yes, ${n} is an Armstrong number.`
        : `No, ${n} is not an Armstrong number.`,
      working,
    ];
  },
  odd() {
    const text = value("e");
    const [top, bottom] = fraction(text);
    if (top % bottom !== 0n) {
      return [
        `${text} is neither even nor odd.`,
        "Only whole numbers can be even or odd.",
      ];
    }
    const n = top / bottom;
    const result = n % 2n === 0n ? "even" : "odd";
    const note = text === n.toString() ? "" : `${text} equals ${n}. `;
    return [
      `${text} is ${result}.`,
      note +
        (result === "even"
          ? "It divides by 2 with no remainder."
          : "Dividing by 2 leaves a remainder."),
    ];
  },
  hello() {
    return ["Hello"];
  },
};

document.querySelectorAll("section form").forEach((form) => {
  const output = form.querySelector("output");
  const id = form.closest("section").id;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let lines,
      failed = false;
    try {
      lines = programs[id]();
    } catch (error) {
      lines = [error.message];
      failed = true;
    }

    const main = document.createElement("strong");
    main.textContent = lines[0];
    output.className = failed ? "error" : "";
    output.replaceChildren(main, lines[1] || "");
  });

  form.addEventListener("input", () => output.replaceChildren());
});
