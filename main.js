/// <reference types="jquery" />

// Helper functions

function RandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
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
//  onUnlock?: function() that fires when the rule becomes visible for the first time (if all rules before it were okay)
// }
//
// dont change the argument directly, instead use changeRuleArgument(ruleIndex, newArgument)
// onUnlock doesn't fire for the first rule

const rules = [
  {
    argument: RandomInt(3, 6),
    label: 'Must have at least {ARG} characters',
    check: (input, arg) => input.length >= arg,
  },
  {
    argument: RandomInt(0, 9),
    label: 'Your password must include the exact number of atoms in the observable universe or the digit {ARG}',
    check: (input, arg) => input.includes(arg),
    onUnlock: () => console.log('hi2'),
  }
];

// Rule functions

function changeRuleArgument(index, newArg) {
  const rule = rules[index];
  rule.argument = newArg;
  $(`#rule-${index} p`).text(
    rule.label.replaceAll('{ARG}', newArg)
  );
  checkRule(rules[index], index, $('#password-input').val());
}

function ruleOkay(rule, text) {
  const check = rule.check
  if (check && !check(text, rule.argument)) {
    return false
  }

  return true
}

let maxRule = 0

function checkRule(rule, index, text) {
  const isValid = ruleOkay(rule, text)
  const ruleDiv = $(`#rule-${index}`)
  
  ruleDiv.toggleClass('valid', isValid)
  ruleDiv.css({
    order: isValid ? rules.length - index : -index
  })

  if (isValid) {
    const nextIndex = index + 1

    if (maxRule < nextIndex) {
      maxRule = nextIndex
      rules[nextIndex]?.onUnlock?.()
    }
  }

  ruleDiv.toggleClass('hidden', index > maxRule)
}

function checkAllRules(text) {
  rules.forEach((rule, index) => checkRule(rule, index, text))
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
        <p>${rule.label.replaceAll('{ARG}', rule.argument)}</p>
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