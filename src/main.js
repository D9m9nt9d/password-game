/// <reference types="jquery" />

function RandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const rule0Num = RandomInt(3, 6)
const rule1Str = String(RandomInt(0, 9))

const rules = [
  {
    label: `Must have atleast ${rule0Num} characters`,
    check: (input) => input.length >= rule0Num,
  },
  {
    label: `Your password must include the exact number of atoms in the observable universe or the digit ${rule1Str}`,
    check: (input) => input.includes(rule1Str)
  },
]

function ruleOkay(rule, text) {
  const check = rule.check
  if (check && !check(text)) {
    return false
  }

  return true
}

let maxRule = 0

function checkRules(text) {
  rules.forEach((rule, index) => {
    const isValid = ruleOkay(rule, text)
    const ruleDiv = $(`#rule-${index}`)

    ruleDiv.css({
      order: isValid ? rules.length - index : -index
    })

    ruleDiv.toggleClass('valid', isValid)

    if (isValid) {
      if (maxRule < index + 1) {
        maxRule = index + 1
      }
    }

    ruleDiv.toggleClass('hidden', index > maxRule)
  })
}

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
        <p>${rule.label}</p>
      </div>
    `)
  })

  const input = $('#password-input')

  input.on({
    'input': (e) => {
      const password = input.val();
      checkRules(password)
    }
  })
}

$(main);