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

function toWords(n) {
  const ones = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
  if (n < 20) return ones[n]
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? `-${ones[n % 10]}` : '')
  return `${ones[Math.floor(n / 100)]} hundred` + (n % 100 ? ` ${toWords(n % 100)}` : '')
}

function daysUntilNewYear(now = new Date()) {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  return (Date.UTC(now.getFullYear() + 1, 0, 1) - today) / 86400000
}

function countOf(text, char) {
  return [...text].filter(c => c === char).length
}

function areNeighbors(text, a, b) {
  return text.includes(a + b) || text.includes(b + a)
}

function spaced(text) {
  return text.replaceAll('-', ' ')
}

function getDigitsSum(text) {
  let sum = null
  for (const char of text) {
    const num = Number(char)
    if (!isNaN(num)) {
      if (sum === null) sum = num
      else sum += num
    }
  }
  return sum
}

function getVowels(text) {
  return text.match(/[aeiou]/gi) || []
}

const NATO = {
  A: 'al(fa|pha)', B: 'bravo', C: 'charlie', D: 'delta', E: 'echo', G: 'golf', I: 'india',
  J: 'juliett?', L: 'lima', M: 'mike', N: 'november', O: 'oscar', P: 'papa', R: 'romeo',
  S: 'sierra', T: 'tango', U: 'uniform', W: 'whiske?y', Z: 'zulu',
}

function includesNato(text, word) {
  return new RegExp([...word].map(letter => NATO[letter]).join('[ -]?'), 'i').test(text)
}

const MORSE = {
  A: '.-', C: '-.-.', D: '-..', F: '..-.', G: '--.', L: '.-..', N: '-.',
  O: '---', S: '...', T: '-', U: '..-', W: '.--', X: '-..-',
}

function includesMorse(text, word) {
  const pattern = [...word].map(letter => MORSE[letter].replaceAll('.', '\\.')).join(' ?')
  return new RegExp(pattern).test(text)
}

// TODOs:
// Add win screen
// Add sound for typing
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
      return getDigitsSum(input) === arg;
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
      const vowels = getVowels(input)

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
  { // 24
    argument: RandomInt(7, 12),
    label: (arg) => `Your password must have no more than ${arg} spaces`,
    check: (input, arg) => countOf(input, ' ') <= arg,
  },
  {
    label: () => 'Must include a currency symbol.',
    check: (input) => /\p{Sc}/u.test(input),
  },
  {
    label: () => 'Must include a Greek letter',
    check: (input) => /(?=\p{L})\p{Script=Greek}/u.test(input),
  },
  {
    label: () => 'Must include a word that uses all 5 vowels (a, e, i, o, u)',
    check: (input) => (input.toLowerCase().match(/\p{L}+/gu) ?? []).some(word => [...'aeiou'].every(v => word.includes(v))),
  },
  {
    label: () => 'Must include exactly 3 different noble gas symbols',
    check: (input) => ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'].filter(gas => input.includes(gas)).length === 3,
  },
  {
    label: () => 'Must include the number of days until New Year, in English words',
    check: (input) => includesIgnoreCase(spaced(input), spaced(toWords(daysUntilNewYear()))),
  },
  {
    label: () => `The cats are hungry. Give them exactly ${rules[13].argument} fish 🐟`,
    check: (input) => countOf(input, '🐟') === rules[13].argument,
  },
  { // 31
    argument: RandomFromArray(['CAT', 'DOG', 'SALMON', 'SUN', 'MOON', 'URANUS', 'PIZZA', 'WIZARD', 'BANANA', 'JAZZ']),
    label: (arg) => `Spell "${arg}" in the NATO phonetic alphabet`,
    check: (input, arg) => includesNato(input, arg),
  },
  {
    argument: RandomFromArray(['SOS', 'CAT', 'DOG', 'SUN', 'OWL', 'FOX']),
    label: (arg) => `Spell "${arg}" in Morse code`,
    check: (input, arg) => includesMorse(input, arg),
  },
  {
    argument: RandomFromArray([['cat', '⠉⠁⠞'], ['fish', '⠋⠊⠎⠓']]),
    label: (arg) => `The blind ${arg[0]} inspector needs "${arg[0]}" in Braille`,
    check: (input, arg) => input.includes(arg[1]),
  },
  { // 34
    label: () => 'Must include an Egyptian hieroglyph',
    check: (input) => /\p{Script=Egyptian_Hieroglyphs}/u.test(input),
  },
  {
    label: () => `Say "success" in Klingon`,
    check: (input) => input.includes("Qapla'"),
  },
  {
    label: () => 'Must include a zero-width space. It is between the brackets, if you need it: [\u200B]',
    check: (input) => input.includes('\u200B'),
  },
  {
    label: () => 'Must include the scientific name of the domestic cat',
    check: (input) => includesIgnoreCase(spaced(input), 'Felis catus'),
  },
  {
    label: () => 'Include the name for the fear of long words',
    check: (input) => includesIgnoreCase(input, 'hippopotomonstrosesquippedaliophobia'),
  },
  {
    label: () => 'Include the full 58-letter name of the famous village in Wales',
    check: (input) => includesIgnoreCase(input, 'Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch'),
  },
  {
    label: () => 'Include the English alphabet backwards (without spaces or comas)',
    check: (input) => includesIgnoreCase(input, 'zyxwvutsrqponmlkjihgfedcba'),
  },
  {
    label: () => 'You\'re almost there! Include the number of vowels (a, e, i, o, u) in your password, in English words',
    check: (input) => includesIgnoreCase(spaced(input), spaced(toWords(getVowels(input).length ?? 0))),
  },
  {
    label: () => 'Are you sure about this password? Type "yes, I am sure" in reverse',
    check: (input) => spaced(input).includes('erus ma I ,sey'),
  },
  { // 43
    label: () => `And finally, look at what you have acomplished and let your password rest: don't type for 10 seconds`,
    check: () => Date.now() - lastTypedAt >= 10000,
  },
];

for (let i = 0; i < rules.length - 1; i++) {
  const rule = rules[i]
  // rule.check = () => true
}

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

const successSound = new Audio('assets/success-2.mp3');
successSound.volume = 0.6;
const failSound = new Audio('assets/fail-2.mp3');
failSound.volume = 0.6;

const MAX_SOUNDS = 5
const playing = new Map()

function cloneAudio(sound) {
  const clone = sound.cloneNode()
  clone.volume = sound.volume
  clone.playbackRate = sound.playbackRate
  return clone
}

function playSound(sound) {
  const count = playing.get(sound) || 0
  if (count >= MAX_SOUNDS) return

  playing.set(sound, count + 1)

  const clone = cloneAudio(sound)
  const done = () => playing.set(sound, playing.get(sound) - 1)

  clone.addEventListener('ended', done, { once: true })
  clone.play().catch(done)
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
  const isShown = index <= maxRule
  const wasHidden = ruleDiv.hasClass('hidden')

  if (isShown) {
    if (isValid) {
      if (!rule.previousValid) playSound(successSound)
    } else {
      if (rule.previousValid) playSound(failSound)
    }
    rule.previousValid = isValid
  }

  ruleDiv.toggleClass('hidden', !isShown)
  ruleDiv.css({
    order: isValid ? rules.length - index : -index
  })

  if (isShown) {
    if (isValid && wasHidden) ruleDiv[0].offsetHeight // render invalid state first
    ruleDiv.toggleClass('valid', isValid)
  }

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

// Sidebar

const boolText = (value) => value ? 'on' : 'off'

function defaultToggle(index, func) {
  const option = options[index]
  const value = !option.value
  option.value = value

  $(`#option-${index} > span`).html(boolText(value))
  func(value)
}

const options = [
  {
    label: 'Digit sum counter', value: false,
    func: (index) => defaultToggle(index, (value) => $('#digit-count-p').toggleClass('hidden', !value)),
  },
  {
    label: 'Vowel counter', value: false,
    func: (index) => defaultToggle(index, (value) => $('#vowel-count-p').toggleClass('hidden', !value)),
  },
  {
    label: 'Password length counter', value: false,
    func: (index) => defaultToggle(index, (value) => $('#chars-count-p').toggleClass('hidden', !value)),
  },
]

const $digitCount = $('#digit-count')
const $vowelCount = $('#vowel-count')
const $charsCount = $('#chars-count')
function updateHelpingMenu(password) {
  const digits = getDigitsSum(password) 
  $digitCount.text(digits === null ? 'none' : digits)
  $vowelCount.text(getVowels(password).length)
  $charsCount.text(countChars(password))
}

// Main function

function main() {
  const sbOptionsDiv = $('#sb-options')
  options.forEach((option, index) => {
    const button = $(`<button id="option-${index}"></button>`)
    button.html(`${option.label}: <span>${boolText(option.value)}</span>`)
    button.on('click', () => option.func(index, button))
    sbOptionsDiv.append(button)
  })

  $('#sb-button').on('click', () => {
    $('#sidebar').toggleClass('shown')
  })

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
      updateHelpingMenu(password)
    }
  })

  // the clock, the moon and the resting rule change without any typing
  setInterval(() => {
    if (input.val()) checkAllRules()
  }, 1000)
}

// Init

$(main);