/// <reference types="jquery" />

const rules = [
  {
    label: 'Must have atleast 5 characters',
    check: (input) => input.length >= 5
  },
  {
    label: 'Must include a number',
    check: (input) => /\d/.test(input)
  }
]

function ruleOkay(rule, text) {
  const check = rule.check
  if (check && !check(text)) {
    return false
  }

  return true
}

function checkRules(text) {
  rules.forEach((rule, index) => {
    const isValid = ruleOkay(rule, text)
    $(`#rule-${index}`).css({
      order: isValid ? rules.length-index : -index
    })
    $(`#rule-${index} #status`).toggleClass('valid', isValid)
  })
}

function main() {
  const rulesDiv = $('#rules')

  rules.forEach((rule, index) => {
    rulesDiv.append(`
      <div id="rule-${index}" class="rule" style="order: ${rules.length-index};">
        <p>Rule ${index+1}</p>
        <div>
          <svg id="status" viewBox="0 0 24 24">
            <line class="a" x1="0" y1="0" x2="1" y2="0" />
            <line class="b" x1="0" y1="0" x2="1" y2="0" />
          </svg>
          <p>${rule.label}</p>
        </div>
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