/// <reference types="jquery" />

const rules = [
  {
    label: 'Must have atleast 5 characters',
    check: (input) => input.length >= 5
  }
]

function checkRules(text) {
  rules.forEach((rule, index) => {
    const check = rule.check
    if (check && !check(text)) {
      console.log(`Broke rule ${index}: ${rule.label}`)
    }
  })
}

$(function () {
  const rulesDiv = $('#rules')

  rules.forEach((rule, index) => {
    rulesDiv.append(`
      <div>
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
});