/// <reference types="jquery" />

// Helper functions

function RandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function RandomIntFromZero(max) {
  return Math.floor(Math.random() * max)
}

function RandomFromArray(array) {
  return array[RandomIntFromZero(array.length)]
}

// counts am emoji as 1 character (default .length counts as 2)
function countChars(text) {
  return [...text].length
}

function includesIgnoreCase(text, part) {
  return text.toLowerCase().includes(part.toLowerCase())
}

function isPrime(n) {
  if (n < 2) return false
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false
  }
  return true
}

function toRoman(num) {
  const numerals = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ]
  let result = ''
  for (const [value, numeral] of numerals) {
    while (num >= value) {
      result += numeral
      num -= value
    }
  }
  return result
}

const MOON_PHASES = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘']

function getMoonPhase(date = new Date()) {
  const cycle = 29.530588853 // days
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14)
  const age = ((date.getTime() - knownNewMoon) / 86400000) % cycle
  return MOON_PHASES[Math.round(age / cycle * 8) % 8]
}

function getNepalTime() {
  return new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Kathmandu',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
}

// TODOs:
// Add sounds for typing, succeeding or failing a rule
// Change border colors to something nicer
// Animate the rule list

// The Rules
//
// {
//  argument?: string or number
//  label: function(argument) => string
//  check?: function(password, argument) => boolean
//  onUnlock?: function(argument) that fires when the rule becomes visible for the first time (if all rules before it were okay)
// }
//
// dont change the argument directly, instead use changeRuleArgument(ruleIndex, newArgument) to also update the label and recheck if the rule is valid
// onUnlock doesn't fire for the first rule
// labels are rendered as HTML

let lastTypedAt = 0

const rules = [
  {
    argument: RandomInt(3, 6),
    label: (arg) => `Must have at least ${arg} characters`,
    check: (input, arg) => input.length >= arg,
  },
  {
    argument: RandomIntFromZero(9),
    label: (arg) => `Your password must include the exact number of atoms in the observable universe or the digit ${arg}`,
    check: (input, arg) => input.includes(arg),
  },
  {
    argument: RandomFromArray([
      ['London', 'GB', 'London, United Kingdom'],
      ['Kyiv', 'UA', 'Kyiv, Ukraine'],
      ['Tokyo', 'JP', 'Tokyo, Japan'],
      ['Toronto', 'CA', 'Toronto, Canada'],
      ['Nairobi', 'KE', 'Nairobi, Kenya'],
      ['Lima', 'PE', 'Lima, Peru'],
      ['Oslo', 'NO', 'Oslo, Norway'],
      ['Bangkok', 'TH', 'Bangkok, Thailand'],
      ['Lisbon', 'PT', 'Lisbon, Portugal'],
      ['Wellington', 'NZ', 'Wellington, New Zealand'],
    ]),
    // temperature: number, or if getting the temperature fails then true
    label(arg) {
      return this.temperature === true
        ? `The website couldn't get the information about the weather in ${arg[2]}, so this rule is free`
        : `Your password must include the current temperature in ${arg[2]} (in Celsius)`
    },
    check(input) {
      if (this.temperature === true) return true
      return this.temperature !== undefined 
        && [-1, 0, 1].some(off => input.includes(this.temperature + off))
    },
    onUnlock() {
      const arg = this.argument
      getTemperature(arg[0], arg[1]).then(result => {
        this.temperature = result === null ? true : result
        updateLabel(rules.indexOf(this))
        checkAllRules()
      })
    }
  },
  { // 4
    label: () => 'Must include an uppercase letter',
    check: (input) => /\p{Lu}/u.test(input),
  },
  {
    label: () => 'Must include a special character',
    check: (input) => /[^\p{L}\p{N}\s]/u.test(input),
  },
  {
    label: () => `Must not contain "password", "qwerty" or "1234". Have some self-respect`,
    check: (input) => !/password|qwerty|1234/i.test(input),
  },
  {
    label: () => 'Must include the current month (in English)',
    check: (input) => includesIgnoreCase(input, new Date().toLocaleString('en-US', { month: 'long' })),
  },
  { // 8
    argument: RandomInt(50, 60),
    label: (arg) => `The digits in your password must add up to exactly ${arg}`,
    check: (input, arg) => {
      const digits = input.match(/\d/g) || [];
      const sum = digits.reduce((a, b) => a + Number(b), 0);

      return sum === arg;
    },
  },
  {
    label: () => 'Must end with . ! or ?',
    check: (input) => /[.!?]$/.test(input),
  },
  {
    label: () => 'Must include the current year in Roman numerals',
    check: (input) => input.includes(toRoman(new Date().getFullYear())),
  },
  {
    label: () => 'Must include a palindrome of at least 5 letters',
    check: (input) => {
      const pattern = /(\p{L})(\p{L})\p{L}\2\1|(\p{L})(\p{L})(\p{L})\5\4\3/u;

      return pattern.test(input.toLowerCase());
    },
  },
  {
    label: () => 'Must include a 3-digit prime number',
    check: (input) => {
      const matches = [...input.matchAll(/(?=([1-9]\d\d))/g)];

      return matches.some(match => {
        const number = Number(match[1]);
        return isPrime(number);
      });
    },
  },
  {
    label: () => 'Consonants must outnumber vowels. Most likely this is already true',
    check: (input) => {
      const consonants = input.match(/[b-df-hj-np-tv-z]/gi) || [];
      const vowels = input.match(/[aeiou]/gi) || [];

      return consonants.length > vowels.length;
    },
  },
  { // 14
    argument: RandomInt(2, 5),
    label: (arg) => `Your password must have exactly ${arg} cats 🐈`,
    check: (input, arg) => [...input].filter(char => char === '🐈').length === arg,
  },
  {
    argument: RandomFromArray(['tomato', 'orchid', 'turquoise', 'chartreuse', 'salmon', 'peru', 'thistle', 'goldenrod', 'rebeccapurple', 'papayawhip']),
    label: (arg) => `Must include the CSS name of this color <span style="display: inline-block; width: 1.4rem; height: 1.4rem; vertical-align: middle; border: 0.1rem solid; background: ${arg};"></span>`,
    check: (input, arg) => includesIgnoreCase(input, arg),
  },
  {
    argument: RandomFromArray([[11, 'Na'], [26, 'Fe'], [47, 'Ag'], [50, 'Sn'], [51, 'Sb'], [79, 'Au'], [80, 'Hg'], [82, 'Pb']]),
    label: (arg) => `Must include the chemical symbol of element number ${arg[0]}`,
    check: (input, arg) => input.includes(arg[1]),
  },
  {
    argument: RandomFromArray([['Finnish', 'fi-FI'], ['Polish', 'pl-PL'], ['German', 'de-DE'], ['Turkish', 'tr-TR']]),
    label: (arg) => `Must include today's day of the week in ${arg[0]}`,
    check: (input, arg) => includesIgnoreCase(input, new Date().toLocaleDateString(arg[1], { weekday: 'long' })),
  },
  {
    label: () => `Must include the current moon phase (${MOON_PHASES.join('')}). No other moons allowed`,
    check: (input) => {
      const moons = [...input].filter(char => MOON_PHASES.includes(char))
      const current = getMoonPhase()
      return moons.length > 0 && moons.every(moon => moon === current)
    },
  },
  { // 19
    // hemisphere: 'north' or 'south', or if getting the position fails then true
    label() {
      return this.hemisphere === true
        ? `The space station isn't answering, so this rule is free`
        : 'Must say which hemisphere the International Space Station is over right now: "north" or "south"'
    },
    check(input) {
      if (this.hemisphere === true) return true
      if (!this.hemisphere) return false
      const wrong = this.hemisphere === 'north' ? 'south' : 'north'
      return includesIgnoreCase(input, this.hemisphere) && !includesIgnoreCase(input, wrong)
    },
    onUnlock() {
      const update = async () => {
        const hemisphere = await getIssHemisphere()
        if (hemisphere !== null) this.hemisphere = hemisphere
        else if (!this.hemisphere) this.hemisphere = true
        updateLabel(rules.indexOf(this))
        checkAllRules()
      }
      update()
      setInterval(update, 10000) // it moves fast
    },
  },
  {
    label: () => 'Must include the current time in Nepal (HH:MM)',
    check: (input) => input.includes(getNepalTime()),
  },
  {
    label: () => 'The first 3 characters must be the last 3 characters backwards',
    check: (input) => {
      const chars = [...input]
      return chars.length >= 6 && chars.slice(0, 3).join('') === chars.slice(-3).reverse().join('')
    },
  },
  {
    label: () => 'Your password must include its own length\n(an emoji counts as 1 character)',
    check: (input) => input.includes(countChars(input)),
  },
  {
    label: () => 'The length of your password must be a prime number',
    check: (input) => isPrime(countChars(input)),
  },
  
  {
    label: () => `Your password is exhausted. Let it rest: don't type for 10 seconds`,
    check: () => Date.now() - lastTypedAt >= 10000,
  },
];

// General functions

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

// Custom rule functions

// in celsius
async function getTemperature(city, countryCode) {
  try {
    const geo = await getJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&countryCode=${countryCode}&count=1`);
    if (!geo.results) return null; // city not found

    const { latitude, longitude } = geo.results[0];
    const data = await getJson(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m`);
    return Math.round(data.current.temperature_2m);
  } catch (error) {
    console.error("Failed getting the temperature:", error);
    return null;
  }
}

// 'north' or 'south', null if it fails
async function getIssHemisphere() {
  try {
    const data = await getJson('https://api.wheretheiss.at/v1/satellites/25544');
    return data.latitude >= 0 ? 'north' : 'south';
  } catch (error) {
    console.error("Failed getting the ISS position:", error);
    return null;
  }
}

// General rule functions

function updateLabel(index) {
  const rule = rules[index]
  $(`#rule-${index} > p`).html(rule.label(rule.argument));
}

function changeRuleArgument(index, newArg) {
  rules[index].argument = newArg;
  updateLabel(index);
  checkRule(index, true);
}

function ruleOkay(rule, text) {
  text = text ?? $('#password-input').val()

  if (rule.check && !rule.check(text, rule.argument)) {
    return false
  }

  return true
}

let maxRule = 0

function checkRule(index, setMaxRule, text) {
  const rule = rules[index]
  const isValid = ruleOkay(rule, text)

  if (isValid && setMaxRule) {
    const nextIndex = index + 1

    if (maxRule < nextIndex) {
      maxRule = nextIndex
      rules[nextIndex]?.onUnlock?.()
    }
  }

  const ruleDiv = $(`#rule-${index}`)

  ruleDiv.toggleClass('hidden', index > maxRule)
  ruleDiv.toggleClass('valid', isValid)
  ruleDiv.css({
    order: isValid ? rules.length - index : -index
  })

  return isValid
}

function checkAllRules(text, startingFrom = 0) {
  text = text ?? $('#password-input').val()

  let areAllPreviousValid = true
  for (let i = startingFrom; i < rules.length; i++) {
    const isValid = checkRule(i, areAllPreviousValid, text)
    if (!isValid) areAllPreviousValid = false
  }
  return areAllPreviousValid
}

// Main function

function main() {
  const rulesDiv = $('#rules')

  rules.forEach((rule, index) => {
    rulesDiv.append(`
      <div id="rule-${index}" class="rule hidden" style="order: ${rules.length - index};">
        <div>
          <svg id="status" viewBox="0 0 24 24">
            <line class="a" x1="0" y1="0" x2="1" y2="0" />
            <line class="b" x1="0" y1="0" x2="1" y2="0" />
          </svg>
          <p>Rule ${index + 1}</p>
        </div>
        <p>${rule.label(rule.argument)}</p>
      </div>
    `)
  })

  const input = $('#password-input')

  input.on({
    'input': () => {
      lastTypedAt = Date.now()
      const password = input.val();
      checkAllRules(password)
    }
  })

  // the clock, the moon and the resting rule change without any typing
  setInterval(() => {
    if (input.val()) checkAllRules()
  }, 1000)
}

// Init

$(main);