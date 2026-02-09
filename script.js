const historyEl = document.getElementById("history");
const outputEl = document.getElementById("output");
const keys = document.querySelectorAll(".key");

let currentValue = "0";
let previousValue = null;
let operator = null;
let waitingForNext = false;
let isError = false;

const updateDisplay = () => {
  outputEl.textContent = isError ? "Error" : currentValue;
  outputEl.classList.toggle("calculator__output--error", isError);

  if (previousValue !== null && operator && !isError) {
    historyEl.textContent = `${previousValue} ${operator}`;
  } else {
    historyEl.textContent = "";
  }
};

const inputDigit = (digit) => {
  if (isError) {
    clearAll();
  }
  if (waitingForNext) {
    currentValue = digit;
    waitingForNext = false;
    return;
  }

  currentValue = currentValue === "0" ? digit : currentValue + digit;
};

const inputDecimal = () => {
  if (isError) {
    clearAll();
  }
  if (waitingForNext) {
    currentValue = "0.";
    waitingForNext = false;
    return;
  }

  if (!currentValue.includes(".")) {
    currentValue += ".";
  }
};

const handleOperator = (nextOperator) => {
  if (isError) {
    return;
  }
  const inputValue = parseFloat(currentValue);

  if (operator && waitingForNext) {
    operator = nextOperator;
    return;
  }

  if (previousValue === null) {
    previousValue = inputValue;
  } else if (operator) {
    const result = calculate(previousValue, inputValue, operator);
    if (result === null) {
      setError();
      return;
    }
    currentValue = `${stripTrailingZeros(result)}`;
    previousValue = result;
  }

  operator = nextOperator;
  waitingForNext = true;
};

const calculate = (first, second, operatorSymbol) => {
  switch (operatorSymbol) {
    case "+":
      return first + second;
    case "-":
      return first - second;
    case "*":
      return first * second;
    case "/":
      return second === 0 ? null : first / second;
    default:
      return second;
  }
};

const stripTrailingZeros = (value) => {
  const formatted = value.toFixed(8);
  return parseFloat(formatted).toString();
};

const clearAll = () => {
  currentValue = "0";
  previousValue = null;
  operator = null;
  waitingForNext = false;
  isError = false;
};

const toggleSign = () => {
  if (isError) {
    return;
  }
  if (currentValue === "0") {
    return;
  }
  currentValue = currentValue.startsWith("-")
    ? currentValue.slice(1)
    : `-${currentValue}`;
};

const toPercent = () => {
  if (isError) {
    return;
  }
  const value = parseFloat(currentValue);
  currentValue = `${stripTrailingZeros(value / 100)}`;
};

const handleEquals = () => {
  if (operator === null || waitingForNext || isError) {
    return;
  }

  const inputValue = parseFloat(currentValue);
  const result = calculate(previousValue, inputValue, operator);
  if (result === null) {
    setError();
    return;
  }
  currentValue = `${stripTrailingZeros(result)}`;
  previousValue = null;
  operator = null;
  waitingForNext = true;
};

const backspace = () => {
  if (isError) {
    clearAll();
    return;
  }
  if (waitingForNext) {
    return;
  }
  if (currentValue.length === 1 || currentValue === "-0") {
    currentValue = "0";
    return;
  }
  currentValue = currentValue.slice(0, -1);
  if (currentValue === "-" || currentValue === "") {
    currentValue = "0";
  }
};

const setError = () => {
  isError = true;
  currentValue = "0";
  previousValue = null;
  operator = null;
  waitingForNext = false;
};

keys.forEach((key) => {
  key.addEventListener("click", () => {
    const action = key.dataset.action;
    const value = key.dataset.value;

    switch (action) {
      case "digit":
        inputDigit(value);
        break;
      case "decimal":
        inputDecimal();
        break;
      case "operator":
        handleOperator(value);
        break;
      case "equals":
        handleEquals();
        break;
      case "clear":
        clearAll();
        break;
      case "sign":
        toggleSign();
        break;
      case "percent":
        toPercent();
        break;
      case "backspace":
        backspace();
        break;
      default:
        break;
    }

    updateDisplay();
  });
});

document.addEventListener("keydown", (event) => {
  const { key } = event;

  if (/^[0-9]$/.test(key)) {
    inputDigit(key);
  } else if (key === ".") {
    inputDecimal();
  } else if (key === "+" || key === "-" || key === "*" || key === "/") {
    handleOperator(key);
  } else if (key === "Enter" || key === "=") {
    handleEquals();
  } else if (key === "Backspace") {
    backspace();
  } else if (key === "Escape") {
    clearAll();
  } else if (key === "%") {
    toPercent();
  } else if (key.toLowerCase() === "s") {
    toggleSign();
  } else {
    return;
  }

  updateDisplay();
});

updateDisplay();
