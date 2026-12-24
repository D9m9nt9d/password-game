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

// TODOs:
// Add sounds for typing, succeeding or failing a rule
// Change border colors to something nicer
// Animate the rule list

// The Rules
//
// {
//  argument?: string or number
//  label: string, use {ARG} to replace it with argument
//  check?: function(password, argument) => boolean
//  onUnlock?: function(argument) that fires when the rule becomes visible for the first time (if all rules before it were okay)
// }
//
// dont change the argument directly, instead use changeRuleArgument(ruleIndex, newArgument) to also update the label and recheck if the rule is valid
// onUnlock doesn't fire for the first rule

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
        : `Your password must include the current weather in ${arg[2]} (in celsius)`
    },
    check(input) {
      if (this.temperature === true) return true
      return this.temperature && input.includes(this.temperature)
    },
    onUnlock() {
      const arg = this.argument
      getTemperature(arg[0], arg[1]).then(result => {
        if (result === null) {
          this.temperature = true
          updateLabel(2)
        } else {
          this.temperature = result
        }
        checkRule(2, true)
      })
    }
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

// General rule functions

function updateLabel(index) {
  const rule = rules[index]
  $(`#rule-${index} > p`).text(rule.label(rule.argument));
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

function checkAllRules(text) {
  let areAllPreviousValid = true
  for (let i = 0; i < rules.length; i++) {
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
      const password = input.val();
      checkAllRules(password)
    }
  })
}

// Init

$(main);